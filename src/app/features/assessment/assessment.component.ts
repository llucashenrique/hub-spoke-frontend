import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatDividerModule } from '@angular/material/divider';
import { ClusterService } from '../../core/services/cluster.service';
import { SpokeService } from '../../core/services/spoke.service';
import { Cluster, Discipline, SpokeClusterResponse, LEVEL_LABELS } from '../../core/models/cluster.model';
import { Spoke } from '../../core/models/spoke.model';

@Component({
  selector: 'app-assessment',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, ReactiveFormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatSelectModule,
    MatInputModule, MatSnackBarModule, MatExpansionModule, MatDividerModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Avaliação de Maturidade</h1>
        <p class="subtitle">Selecione um spoke e avalie cada cluster</p>
      </div>

      <mat-card class="selector-card">
        <mat-card-content>
          <div class="selector-row">
            <mat-form-field>
              <mat-label>Selecione o Spoke</mat-label>
              <mat-select [(ngModel)]="selectedSpokeId" (selectionChange)="onSpokeChange()">
                <mat-option *ngFor="let s of spokes" [value]="s.id">
                  {{ s.name }} — {{ s.area }}
                </mat-option>
              </mat-select>
            </mat-form-field>
            <div class="spoke-info" *ngIf="selectedSpoke">
              <span class="status-chip status-{{ selectedSpoke.status.toLowerCase() }}">
                {{ selectedSpoke.status }}
              </span>
              <span class="member-count">{{ selectedSpoke.memberCount }} membros</span>
              <span class="avg-score" *ngIf="assessments.length">
                Média: <strong>{{ globalAvg | number:'1.1-1' }}</strong>
              </span>
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      <div *ngIf="selectedSpokeId">
        <mat-accordion multi>
          <mat-expansion-panel *ngFor="let group of groupedClusters" [expanded]="true">
            <mat-expansion-panel-header>
              <mat-panel-title>
                <span class="discipline-badge disc-{{ group.discipline.toLowerCase() }}">
                  {{ disciplineLabel(group.discipline) }}
                </span>
              </mat-panel-title>
              <mat-panel-description>
                {{ group.clusters.length }} clusters — Média: {{ group.avg | number:'1.1-1' }}
              </mat-panel-description>
            </mat-expansion-panel-header>

            <div class="clusters-grid">
              <mat-card *ngFor="let cluster of group.clusters" class="cluster-card">
                <mat-card-header>
                  <mat-card-title>{{ cluster.name }}</mat-card-title>
                  <mat-card-subtitle>{{ cluster.dimension }}</mat-card-subtitle>
                </mat-card-header>
                <mat-card-content>
                  <p class="definition">{{ cluster.definition }}</p>

                  <div class="current-state" *ngIf="assessmentMap[cluster.id] as a">
                    <div class="state-row">
                      <span class="state-label">Atual:</span>
                      <span class="level-badge level-{{ a.currentLevel }}">
                        {{ a.currentLevel }} — {{ a.currentLevelLabel }}
                      </span>
                    </div>
                    <div class="state-row">
                      <span class="state-label">Target:</span>
                      <span class="level-badge level-5">
                        {{ a.targetLevel }} — {{ a.targetLevelLabel }}
                      </span>
                    </div>
                    <div class="progress-bar">
                      <div class="progress-fill" [style.width.%]="(a.currentLevel / 5) * 100"></div>
                      <div class="progress-target" [style.left.%]="(a.targetLevel / 5) * 100"></div>
                    </div>
                    <p class="assessed-info">
                      Por {{ a.assessedBy }} em {{ a.assessedAt | date:'dd/MM/yyyy' }}
                    </p>
                  </div>

                  <button mat-stroked-button color="primary" class="assess-btn"
                    (click)="openAssessForm(cluster)">
                    <mat-icon>{{ assessmentMap[cluster.id] ? 'refresh' : 'rate_review' }}</mat-icon>
                    {{ assessmentMap[cluster.id] ? 'Reavaliar' : 'Avaliar' }}
                  </button>
                </mat-card-content>
              </mat-card>
            </div>
          </mat-expansion-panel>
        </mat-accordion>
      </div>

      <div *ngIf="!selectedSpokeId" class="empty">
        <mat-icon>assessment</mat-icon>
        <p>Selecione um spoke para iniciar a avaliação.</p>
      </div>

      <!-- Modal -->
      <div class="overlay" *ngIf="assessForm" (click)="cancelAssess()">
        <mat-card class="assess-modal" (click)="$event.stopPropagation()">
          <mat-card-header>
            <mat-card-title>Avaliar: {{ assessingCluster?.name }}</mat-card-title>
            <mat-card-subtitle>{{ assessingCluster?.dimension }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="criteria-selector" *ngIf="assessingCluster?.criteria?.length">
              <h4>Selecione o nível atual:</h4>
              <div *ngFor="let c of assessingCluster!.criteria" class="criteria-option"
                [class.selected]="form.get('currentLevel')?.value === c.level"
                (click)="form.get('currentLevel')?.setValue(c.level)">
                <span class="level-badge level-{{ c.level }}">{{ c.level }} — {{ c.label }}</span>
                <span class="criteria-desc">{{ c.description || 'Sem descrição' }}</span>
              </div>
            </div>
            <mat-divider style="margin: 16px 0"></mat-divider>
            <form [formGroup]="form" class="form-grid">
              <mat-form-field>
                <mat-label>Nível Atual</mat-label>
                <mat-select formControlName="currentLevel">
                  <mat-option *ngFor="let l of levelLabels" [value]="l.value">
                    {{ l.value }} — {{ l.label }}
                  </mat-option>
                </mat-select>
              </mat-form-field>
              <mat-form-field>
                <mat-label>Nível Target</mat-label>
                <mat-select formControlName="targetLevel">
                  <mat-option *ngFor="let l of levelLabels" [value]="l.value">
                    {{ l.value }} — {{ l.label }}
                  </mat-option>
                </mat-select>
              </mat-form-field>
              <mat-form-field>
                <mat-label>Avaliado por</mat-label>
                <input matInput formControlName="assessedBy">
              </mat-form-field>
              <mat-form-field>
                <mat-label>Data</mat-label>
                <input matInput formControlName="assessedAt" type="date">
              </mat-form-field>
              <mat-form-field class="full-width">
                <mat-label>Observações</mat-label>
                <textarea matInput formControlName="observations" rows="2"></textarea>
              </mat-form-field>
            </form>
          </mat-card-content>
          <mat-card-actions align="end">
            <button mat-button (click)="cancelAssess()">Cancelar</button>
            <button mat-raised-button color="primary" (click)="saveAssess()" [disabled]="form.invalid">
              Salvar
            </button>
          </mat-card-actions>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 24px; max-width: 1200px; margin: 0 auto; }
    .page-header { margin-bottom: 24px; }
    h1 { margin: 0; font-size: 24px; font-weight: 500; color: #3f51b5; }
    .subtitle { margin: 4px 0 0; color: #666; font-size: 14px; }
    .selector-card { margin-bottom: 24px; }
    .selector-row { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
    .selector-row mat-form-field { width: 320px; }
    .spoke-info { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .status-chip { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; }
    .status-active { background: #e8f5e9; color: #2e7d32; }
    .status-onboarding { background: #fff3e0; color: #e65100; }
    .status-inactive { background: #ffebee; color: #c62828; }
    .member-count { font-size: 13px; color: #666; }
    .avg-score { font-size: 13px; color: #666; }
    .avg-score strong { color: #3f51b5; }
    .discipline-badge { padding: 4px 12px; border-radius: 12px; font-size: 13px; font-weight: 600; }
    .disc-estrategia  { background: #e3f2fd; color: #1565c0; }
    .disc-pessoas     { background: #e8f5e9; color: #2e7d32; }
    .disc-governanca  { background: #fff3e0; color: #e65100; }
    .disc-tecnologia  { background: #f3e5f5; color: #6a1b9a; }
    .disc-arquitetura { background: #fce4ec; color: #880e4f; }
    .clusters-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; padding: 16px 0; }
    .cluster-card { display: flex; flex-direction: column; }
    .definition { font-size: 13px; color: #666; margin: 8px 0 12px; line-height: 1.5; }
    .current-state { background: #f8f9fa; border-radius: 8px; padding: 10px 12px; margin-bottom: 12px; }
    .state-row { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
    .state-label { font-size: 12px; color: #666; width: 45px; }
    .level-badge { font-size: 12px; font-weight: 600; padding: 3px 8px; border-radius: 4px; }
    .level-0 { background: #f5f5f5; color: #757575; }
    .level-1 { background: #ffebee; color: #c62828; }
    .level-2 { background: #fff3e0; color: #e65100; }
    .level-3 { background: #e3f2fd; color: #1565c0; }
    .level-4 { background: #e8f5e9; color: #2e7d32; }
    .level-5 { background: #ede7f6; color: #4527a0; }
    .progress-bar { height: 6px; background: #e0e0e0; border-radius: 3px; margin: 8px 0 4px; position: relative; }
    .progress-fill { height: 100%; background: #3f51b5; border-radius: 3px; }
    .progress-target { position: absolute; top: -4px; width: 3px; height: 14px; background: #9c27b0; transform: translateX(-50%); border-radius: 2px; }
    .assessed-info { font-size: 11px; color: #999; margin: 4px 0 0; }
    .assess-btn { width: 100%; margin-top: 4px; }
    .overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 16px; }
    .assess-modal { width: 600px; max-height: 90vh; overflow-y: auto; }
    .criteria-selector h4 { margin: 0 0 12px; font-size: 14px; }
    .criteria-option { display: flex; align-items: flex-start; gap: 12px; padding: 10px; border-radius: 8px; cursor: pointer; margin-bottom: 6px; border: 2px solid transparent; transition: all 0.2s; }
    .criteria-option:hover { background: #f5f5f5; }
    .criteria-option.selected { border-color: #3f51b5; background: #e8eaf6; }
    .criteria-desc { font-size: 13px; color: #555; flex: 1; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
    .full-width { grid-column: 1 / -1; width: 100%; }
    mat-form-field { width: 100%; }
    .empty { text-align: center; padding: 64px; color: #999; }
    .empty mat-icon { font-size: 64px; width: 64px; height: 64px; display: block; margin: 0 auto 16px; }
  `]
})
export class AssessmentComponent implements OnInit {
  spokes: Spoke[] = [];
  clusters: Cluster[] = [];
  assessments: SpokeClusterResponse[] = [];
  assessmentMap: Record<string, SpokeClusterResponse> = {};
  groupedClusters: { discipline: Discipline; clusters: Cluster[]; avg: number }[] = [];
  selectedSpokeId: string | null = null;
  assessForm = false;
  assessingCluster: Cluster | null = null;
  levelLabels = LEVEL_LABELS;
  form: FormGroup;

  disciplines: Discipline[] = ['ESTRATEGIA', 'PESSOAS', 'GOVERNANCA', 'TECNOLOGIA', 'ARQUITETURA'];

  get selectedSpoke() { return this.spokes.find(s => s.id === this.selectedSpokeId); }
  get globalAvg() {
    if (!this.assessments.length) return 0;
    return this.assessments.reduce((s, a) => s + a.currentLevel, 0) / this.assessments.length;
  }

  constructor(
    private spokeService: SpokeService,
    private clusterService: ClusterService,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private snack: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      currentLevel: [0, Validators.required],
      targetLevel:  [0, Validators.required],
      assessedBy:   ['', Validators.required],
      assessedAt:   [new Date().toISOString().split('T')[0], Validators.required],
      observations: ['']
    });
  }

  ngOnInit() {
    this.spokeService.findAll().subscribe(s => {
      this.spokes = s ?? [];
      this.cdr.markForCheck();
    });
    this.clusterService.findAll().subscribe(c => {
      this.clusters = c ?? [];
      this.buildGrouped();
      this.cdr.markForCheck();
    });
    this.route.queryParams.subscribe(params => {
      if (params['spokeId']) {
        this.selectedSpokeId = params['spokeId'];
        this.onSpokeChange();
      }
    });
  }

  buildGrouped() {
    this.groupedClusters = this.disciplines
      .map(d => {
        const clusters = this.clusters.filter(c => c.discipline === d);
        const ids = clusters.map(c => c.id);
        const assessed = this.assessments.filter(a => ids.includes(a.clusterId));
        const avg = assessed.length
          ? assessed.reduce((s, a) => s + a.currentLevel, 0) / assessed.length : 0;
        return { discipline: d, clusters, avg };
      })
      .filter(g => g.clusters.length > 0);
  }

  onSpokeChange() {
    if (!this.selectedSpokeId) return;
    this.clusterService.findBySpokeId(this.selectedSpokeId).subscribe(a => {
      this.assessments = a ?? [];
      this.assessmentMap = {};
      this.assessments.forEach(a => this.assessmentMap[a.clusterId] = a);
      this.buildGrouped();
      this.cdr.markForCheck();
    });
  }

  openAssessForm(cluster: Cluster) {
    this.assessingCluster = cluster;
    this.assessForm = true;
    const existing = this.assessmentMap[cluster.id];
    this.form.patchValue({
      currentLevel: existing?.currentLevel ?? 0,
      targetLevel:  existing?.targetLevel ?? 0,
      assessedBy:   existing?.assessedBy ?? '',
      assessedAt:   existing?.assessedAt ?? new Date().toISOString().split('T')[0],
      observations: existing?.observations ?? ''
    });
    this.cdr.markForCheck();
  }

  cancelAssess() {
    this.assessForm = false;
    this.assessingCluster = null;
    this.cdr.markForCheck();
  }

  saveAssess() {
    if (this.form.invalid || !this.selectedSpokeId || !this.assessingCluster) return;
    this.clusterService.assess({
      spokeId:      this.selectedSpokeId,
      clusterId:    this.assessingCluster.id,
      currentLevel: this.form.value.currentLevel,
      targetLevel:  this.form.value.targetLevel,
      assessedAt:   this.form.value.assessedAt,
      assessedBy:   this.form.value.assessedBy,
      observations: this.form.value.observations
    }).subscribe(() => {
      this.snack.open('Avaliação salva!', 'OK', { duration: 3000 });
      this.cancelAssess();
      this.onSpokeChange();
    });
  }

  disciplineLabel(d: Discipline): string {
    const labels: Record<Discipline, string> = {
      ESTRATEGIA: 'Estratégia', PESSOAS: 'Pessoas',
      GOVERNANCA: 'Governança', TECNOLOGIA: 'Tecnologia', ARQUITETURA: 'Arquitetura'
    };
    return labels[d];
  }
}
