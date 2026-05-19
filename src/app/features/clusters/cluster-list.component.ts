import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatDividerModule } from '@angular/material/divider';
import { ClusterService } from '../../core/services/cluster.service';
import { Cluster, ClusterRequest, Discipline, LEVEL_LABELS } from '../../core/models/cluster.model';

@Component({
  selector: 'app-cluster-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, ReactiveFormsModule,
    MatTableModule, MatButtonModule, MatIconModule, MatInputModule,
    MatSelectModule, MatSnackBarModule, MatCardModule, MatTooltipModule,
    MatExpansionModule, MatDividerModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Clusters de Maturidade</h1>
          <p class="subtitle">Critérios globais definidos pelo Hub</p>
        </div>
        <button mat-raised-button color="primary" (click)="openForm()">
          <mat-icon>add</mat-icon> Novo Cluster
        </button>
      </div>

      <!-- Filtros -->
      <div class="filters">
        <button mat-stroked-button [class.active-filter]="!filterDiscipline" (click)="setFilter(null)">
          Todos ({{ clusters.length }})
        </button>
        <button mat-stroked-button *ngFor="let d of disciplines"
          [class.active-filter]="filterDiscipline === d" (click)="setFilter(d)">
          {{ disciplineLabel(d) }} ({{ countByDiscipline(d) }})
        </button>
      </div>

      <!-- Formulário -->
      <mat-card *ngIf="showForm" class="form-card">
        <mat-card-header>
          <mat-card-title>{{ editing ? 'Editar' : 'Novo' }} Cluster</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form">
            <div class="form-grid">
              <mat-form-field>
                <mat-label>Nome</mat-label>
                <input matInput formControlName="name">
              </mat-form-field>
              <mat-form-field>
                <mat-label>Disciplina</mat-label>
                <mat-select formControlName="discipline">
                  <mat-option *ngFor="let d of disciplines" [value]="d">{{ disciplineLabel(d) }}</mat-option>
                </mat-select>
              </mat-form-field>
              <mat-form-field>
                <mat-label>Dimensão</mat-label>
                <input matInput formControlName="dimension">
              </mat-form-field>
              <mat-form-field>
                <mat-label>Definição</mat-label>
                <textarea matInput formControlName="definition" rows="2"></textarea>
              </mat-form-field>
            </div>

            <mat-divider style="margin: 16px 0"></mat-divider>
            <h3 class="criteria-title">Critérios por Nível</h3>

            <div formArrayName="criteria">
              <div *ngFor="let level of levelLabels; let i = index" [formGroupName]="i" class="criteria-row">
                <span class="level-badge-inline level-bg-{{level.value}}">
                  {{ level.value }} — {{ level.label }}
                </span>
                <mat-form-field class="criteria-input">
                  <mat-label>Descrição</mat-label>
                  <textarea matInput formControlName="description" rows="2"></textarea>
                </mat-form-field>
              </div>
            </div>
          </form>
        </mat-card-content>
        <mat-card-actions align="end">
          <button mat-button (click)="cancelForm()">Cancelar</button>
          <button mat-raised-button color="primary" (click)="save()" [disabled]="form.invalid">Salvar</button>
        </mat-card-actions>
      </mat-card>

      <!-- Lista agrupada -->
      <ng-container *ngFor="let group of groupedClusters">
        <div class="discipline-header">
          <span class="discipline-badge disc-{{ group.discipline.toLowerCase() }}">
            {{ disciplineLabel(group.discipline) }}
          </span>
          <span class="cluster-count">{{ group.clusters.length }} clusters</span>
        </div>

        <mat-accordion>
          <mat-expansion-panel *ngFor="let cluster of group.clusters">
            <mat-expansion-panel-header>
              <mat-panel-title><strong>{{ cluster.name }}</strong></mat-panel-title>
              <mat-panel-description>{{ cluster.dimension }}</mat-panel-description>
            </mat-expansion-panel-header>

            <p class="definition">{{ cluster.definition }}</p>

            <div class="criteria-list" *ngIf="cluster.criteria?.length">
              <div *ngFor="let c of cluster.criteria" class="criteria-item">
                <span class="level-badge-inline level-bg-{{ c.level }}">{{ c.level }} — {{ c.label }}</span>
                <span class="criteria-desc">{{ c.description || 'Sem descrição' }}</span>
              </div>
            </div>

            <mat-action-row>
              <button mat-button color="primary" (click)="openForm(cluster)">
                <mat-icon>edit</mat-icon> Editar
              </button>
              <button mat-button color="warn" (click)="deactivate(cluster)">
                <mat-icon>delete</mat-icon> Desativar
              </button>
            </mat-action-row>
          </mat-expansion-panel>
        </mat-accordion>
      </ng-container>

      <div *ngIf="filtered.length === 0" class="empty">
        <mat-icon>category</mat-icon>
        <p>Nenhum cluster cadastrado.</p>
        <button mat-raised-button color="primary" (click)="openForm()">Cadastrar Cluster</button>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 24px; max-width: 1200px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
    h1 { margin: 0; font-size: 24px; font-weight: 500; color: #3f51b5; }
    .subtitle { margin: 4px 0 0; color: #666; font-size: 14px; }
    .filters { display: flex; gap: 8px; margin: 16px 0 24px; flex-wrap: wrap; }
    .filters button { border-radius: 20px; }
    .active-filter { background: #3f51b5 !important; color: white !important; }
    .form-card { margin-bottom: 24px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
    mat-form-field { width: 100%; }
    .criteria-title { font-size: 16px; font-weight: 500; margin: 16px 0 8px; }
    .criteria-row { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 12px; }
    .criteria-input { flex: 1; }
    .discipline-header { display: flex; align-items: center; gap: 12px; margin: 24px 0 8px; }
    .discipline-badge { padding: 6px 14px; border-radius: 16px; font-size: 13px; font-weight: 600; }
    .disc-estrategia  { background: #e3f2fd; color: #1565c0; }
    .disc-pessoas     { background: #e8f5e9; color: #2e7d32; }
    .disc-governanca  { background: #fff3e0; color: #e65100; }
    .disc-tecnologia  { background: #f3e5f5; color: #6a1b9a; }
    .disc-arquitetura { background: #fce4ec; color: #880e4f; }
    .cluster-count { font-size: 13px; color: #999; }
    .definition { font-size: 13px; color: #555; margin-bottom: 16px; }
    .criteria-list { display: flex; flex-direction: column; gap: 8px; }
    .criteria-item { display: flex; align-items: flex-start; gap: 12px; }
    .criteria-desc { font-size: 13px; color: #555; flex: 1; }
    .level-badge-inline { padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; white-space: nowrap; min-width: 150px; text-align: center; display: inline-block; }
    .level-bg-0 { background: #f5f5f5; color: #757575; }
    .level-bg-1 { background: #ffebee; color: #c62828; }
    .level-bg-2 { background: #fff3e0; color: #e65100; }
    .level-bg-3 { background: #e3f2fd; color: #1565c0; }
    .level-bg-4 { background: #e8f5e9; color: #2e7d32; }
    .level-bg-5 { background: #ede7f6; color: #4527a0; }
    .empty { text-align: center; padding: 48px; color: #999; }
    .empty mat-icon { font-size: 56px; width: 56px; height: 56px; display: block; margin: 0 auto 16px; }
  `]
})
export class ClusterListComponent implements OnInit {
  clusters: Cluster[] = [];
  filtered: Cluster[] = [];
  groupedClusters: { discipline: Discipline; clusters: Cluster[] }[] = [];
  disciplines: Discipline[] = ['ESTRATEGIA', 'PESSOAS', 'GOVERNANCA', 'TECNOLOGIA', 'ARQUITETURA'];
  levelLabels = LEVEL_LABELS;
  filterDiscipline: Discipline | null = null;
  showForm = false;
  editing: Cluster | null = null;
  form: FormGroup;

  constructor(
    private clusterService: ClusterService,
    private fb: FormBuilder,
    private snack: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      name:       ['', Validators.required],
      discipline: ['', Validators.required],
      dimension:  ['', Validators.required],
      definition: ['', Validators.required],
      criteria: this.fb.array(
        LEVEL_LABELS.map(l => this.fb.group({
          level:       [l.value],
          label:       [l.label],
          description: ['']
        }))
      )
    });
  }

  ngOnInit() { this.load(); }

  load() {
    this.clusterService.findAll().subscribe(c => {
      this.clusters = c ?? [];
      this.applyFilter();
      this.cdr.markForCheck();
    });
  }

  setFilter(d: Discipline | null) { this.filterDiscipline = d; this.applyFilter(); }

  applyFilter() {
    this.filtered = this.filterDiscipline
      ? this.clusters.filter(c => c.discipline === this.filterDiscipline)
      : [...this.clusters];
    this.groupedClusters = this.disciplines
      .map(d => ({ discipline: d, clusters: this.filtered.filter(c => c.discipline === d) }))
      .filter(g => g.clusters.length > 0);
    this.cdr.markForCheck();
  }

  countByDiscipline(d: Discipline) { return this.clusters.filter(c => c.discipline === d).length; }

  openForm(cluster?: Cluster) {
    this.editing = cluster || null;
    this.showForm = true;
    const criteriaArray = this.form.get('criteria') as FormArray;
    if (cluster) {
      this.form.patchValue({ name: cluster.name, discipline: cluster.discipline,
        dimension: cluster.dimension, definition: cluster.definition });
      LEVEL_LABELS.forEach((l, i) => {
        const existing = cluster.criteria?.find(c => c.level === l.value);
        criteriaArray.at(i).patchValue({ description: existing?.description || '' });
      });
    } else {
      this.form.patchValue({ name: '', discipline: '', dimension: '', definition: '' });
      criteriaArray.controls.forEach(c => c.patchValue({ description: '' }));
    }
    this.cdr.markForCheck();
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
  }

  cancelForm() { this.showForm = false; this.editing = null; this.cdr.markForCheck(); }

  save() {
    if (this.form.invalid) return;
    const req = this.form.value as ClusterRequest;
    const op = this.editing
      ? this.clusterService.update(this.editing.id, req)
      : this.clusterService.create(req);
    op.subscribe(() => {
      this.snack.open(this.editing ? 'Cluster atualizado!' : 'Cluster criado!', 'OK', { duration: 3000 });
      this.cancelForm();
      this.load();
    });
  }

  deactivate(c: Cluster) {
    if (!confirm(`Desativar "${c.name}"?`)) return;
    this.clusterService.deactivate(c.id).subscribe(() => {
      this.snack.open('Cluster desativado!', 'OK', { duration: 3000 });
      this.load();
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
