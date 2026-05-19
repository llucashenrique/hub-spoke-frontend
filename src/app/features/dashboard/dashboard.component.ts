import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SpokeService } from '../../core/services/spoke.service';
import { MemberService } from '../../core/services/member.service';
import { ClusterService, SpokeSummary } from '../../core/services/cluster.service';
import { Spoke } from '../../core/models/spoke.model';
import { Member } from '../../core/models/member.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatIconModule,
    MatButtonModule, MatProgressSpinnerModule, MatTooltipModule],
  template: `
    <div class="dashboard">
      <h1 class="page-title">Hub & Spoke — Centro de Excelência de Dados</h1>

      <div *ngIf="loading" class="loading">
        <mat-spinner diameter="40"></mat-spinner>
      </div>

      <ng-container *ngIf="!loading">
        <!-- Cards de resumo -->
        <div class="summary-cards">
          <mat-card class="summary-card">
            <mat-card-content>
              <mat-icon class="card-icon blue">hub</mat-icon>
              <div class="card-info">
                <span class="card-number">{{ spokes.length }}</span>
                <span class="card-label">Spokes cadastrados</span>
              </div>
            </mat-card-content>
          </mat-card>
          <mat-card class="summary-card">
            <mat-card-content>
              <mat-icon class="card-icon green">people</mat-icon>
              <div class="card-info">
                <span class="card-number">{{ members.length }}</span>
                <span class="card-label">Membros cadastrados</span>
              </div>
            </mat-card-content>
          </mat-card>
          <mat-card class="summary-card">
            <mat-card-content>
              <mat-icon class="card-icon orange">pending</mat-icon>
              <div class="card-info">
                <span class="card-number">{{ onboardingCount }}</span>
                <span class="card-label">Em onboarding</span>
              </div>
            </mat-card-content>
          </mat-card>
          <mat-card class="summary-card">
            <mat-card-content>
              <mat-icon class="card-icon purple">check_circle</mat-icon>
              <div class="card-info">
                <span class="card-number">{{ activeCount }}</span>
                <span class="card-label">Spokes ativos</span>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Cards dos spokes -->
        <h2>Spokes ({{ spokes.length }})</h2>

        <div class="spokes-grid" *ngIf="spokes.length > 0; else emptySpokes">
          <mat-card *ngFor="let spoke of spokes" class="spoke-card">
            <mat-card-header>
              <mat-card-title>{{ spoke.name }}</mat-card-title>
              <mat-card-subtitle>{{ spoke.area }}</mat-card-subtitle>
              <span class="status-chip status-{{ spoke.status.toLowerCase() }}">
                {{ spoke.status }}
              </span>
            </mat-card-header>
            <mat-card-content>
              <p class="spoke-desc">{{ spoke.description || 'Sem descrição' }}</p>

              <!-- Nota de maturidade -->
              <div class="maturity-score" *ngIf="getSummary(spoke.id) as s">
                <div class="score-row">
                  <span class="score-label">Maturidade:</span>
                  <span class="score-value" [class]="scoreClass(s.avgCurrentLevel)">
                    {{ s.avgCurrentLevel | number:'1.1-1' }} / 5
                  </span>
                  <span class="score-level">{{ scoreLabel(s.avgCurrentLevel) }}</span>
                </div>
                <div class="score-bar">
                  <div class="score-fill" [style.width.%]="(s.avgCurrentLevel / 5) * 100"
                    [class]="'fill-' + scoreClass(s.avgCurrentLevel)"></div>
                  <div class="score-target" [style.left.%]="(s.avgTargetLevel / 5) * 100"
                    matTooltip="Target: {{ s.avgTargetLevel | number:'1.1-1' }}"></div>
                </div>
                <span class="score-coverage">
                  {{ s.assessedClusters }}/{{ s.totalClusters }} clusters avaliados
                </span>
              </div>

              <div class="no-assessment" *ngIf="!getSummary(spoke.id)?.assessedClusters">
                <mat-icon>pending_actions</mat-icon>
                <span>Sem avaliação</span>
              </div>

              <!-- Líderes -->
              <div class="leaders-section" *ngIf="spoke.leaders?.length">
                <div class="leaders-label">
                  <mat-icon class="lead-icon">star</mat-icon>
                  <span>Líder{{ spoke.leaders.length > 1 ? 'es' : '' }}:</span>
                </div>
                <div class="leader-item" *ngFor="let leader of spoke.leaders"
                  [matTooltip]="leader.email">
                  <mat-icon class="person-icon">person</mat-icon>
                  <span>{{ leader.name }}</span>
                </div>
              </div>

              <div class="no-leader" *ngIf="!spoke.leaders?.length">
                <mat-icon>person_off</mat-icon>
                <span>Sem líder definido</span>
              </div>

              <div class="spoke-stats">
                <mat-icon>people</mat-icon>
                <span>{{ spoke.memberCount }} membros</span>
              </div>
            </mat-card-content>
            <mat-card-actions>
              <button mat-button color="primary" routerLink="/assessment"
                [queryParams]="{spokeId: spoke.id}">
                <mat-icon>assessment</mat-icon> AVALIAR
              </button>
              <button mat-button routerLink="/members"
                [queryParams]="{spokeId: spoke.id}">
                <mat-icon>people</mat-icon> MEMBROS
              </button>
            </mat-card-actions>
          </mat-card>
        </div>

        <ng-template #emptySpokes>
          <mat-card class="empty-card">
            <mat-card-content>
              <mat-icon>hub</mat-icon>
              <p>Nenhum spoke cadastrado ainda.</p>
              <button mat-raised-button color="primary" routerLink="/spokes">
                Cadastrar Spoke
              </button>
            </mat-card-content>
          </mat-card>
        </ng-template>
      </ng-container>
    </div>
  `,
  styles: [`
    .dashboard { padding: 24px; max-width: 1200px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 500; margin-bottom: 24px; color: #3f51b5; }
    h2 { font-size: 18px; font-weight: 500; margin: 32px 0 16px; }
    .loading { display: flex; justify-content: center; padding: 64px; }
    .summary-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 8px; }
    .summary-card mat-card-content { display: flex; align-items: center; gap: 16px; padding: 16px; }
    .card-icon { font-size: 40px; width: 40px; height: 40px; }
    .card-icon.blue { color: #3f51b5; }
    .card-icon.green { color: #4caf50; }
    .card-icon.orange { color: #ff9800; }
    .card-icon.purple { color: #9c27b0; }
    .card-number { font-size: 32px; font-weight: 700; display: block; }
    .card-label { font-size: 13px; color: #666; }
    .spokes-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
    .spoke-card { position: relative; }
    .spoke-card mat-card-header { padding-right: 90px; }
    .spoke-desc { font-size: 13px; color: #666; margin: 8px 0; min-height: 20px; }
    .status-chip { position: absolute; right: 16px; top: 16px; padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 600; }
    .status-active { background: #e8f5e9; color: #2e7d32; }
    .status-inactive { background: #ffebee; color: #c62828; }
    .status-onboarding { background: #fff3e0; color: #e65100; }
    .maturity-score { background: #f8f9fa; border-radius: 8px; padding: 10px 12px; margin: 8px 0; }
    .score-row { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
    .score-label { font-size: 12px; color: #666; }
    .score-value { font-size: 16px; font-weight: 700; }
    .score-value.low    { color: #c62828; }
    .score-value.medium { color: #e65100; }
    .score-value.good   { color: #1565c0; }
    .score-value.high   { color: #2e7d32; }
    .score-level { font-size: 11px; color: #999; }
    .score-bar { height: 6px; background: #e0e0e0; border-radius: 3px; margin-bottom: 4px; position: relative; }
    .score-fill { height: 100%; border-radius: 3px; transition: width 0.5s; }
    .fill-low    { background: #ef5350; }
    .fill-medium { background: #ff9800; }
    .fill-good   { background: #42a5f5; }
    .fill-high   { background: #66bb6a; }
    .score-target { position: absolute; top: -4px; width: 3px; height: 14px; background: #9c27b0; transform: translateX(-50%); border-radius: 2px; cursor: help; }
    .score-coverage { font-size: 11px; color: #999; }
    .no-assessment { display: flex; align-items: center; gap: 4px; font-size: 12px; color: #bbb; margin: 8px 0; }
    .no-assessment mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .leaders-section { margin: 8px 0; }
    .leaders-label { display: flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; color: #f57c00; margin-bottom: 4px; }
    .lead-icon { font-size: 14px; width: 14px; height: 14px; color: #f57c00; }
    .leader-item { display: flex; align-items: center; gap: 4px; font-size: 13px; color: #333; margin-left: 8px; margin-bottom: 2px; cursor: help; }
    .person-icon { font-size: 14px; width: 14px; height: 14px; color: #666; }
    .no-leader { display: flex; align-items: center; gap: 4px; font-size: 12px; color: #bbb; margin: 8px 0; }
    .no-leader mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .spoke-stats { display: flex; align-items: center; gap: 6px; color: #666; font-size: 13px; margin-top: 8px; }
    .spoke-stats mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .empty-card mat-card-content { text-align: center; padding: 32px; }
    .empty-card mat-icon { font-size: 48px; width: 48px; height: 48px; color: #ccc; display: block; margin: 0 auto 16px; }
  `]
})
export class DashboardComponent implements OnInit {
  spokes: Spoke[] = [];
  members: Member[] = [];
  summaries: SpokeSummary[] = [];
  loading = true;

  get onboardingCount() { return this.spokes.filter(s => s.status === 'ONBOARDING').length; }
  get activeCount() { return this.spokes.filter(s => s.status === 'ACTIVE').length; }

  constructor(
    private spokeService: SpokeService,
    private memberService: MemberService,
    private clusterService: ClusterService
  ) {}

  ngOnInit() {
    this.spokeService.findAll().subscribe({
      next: s => { this.spokes = s ?? []; this.checkLoading(); },
      error: () => { this.spokes = []; this.checkLoading(); }
    });
    this.memberService.findAll().subscribe({
      next: m => { this.members = m ?? []; this.checkLoading(); },
      error: () => { this.members = []; this.checkLoading(); }
    });
    this.clusterService.getSummary().subscribe({
      next: s => { this.summaries = s ?? []; },
      error: () => { this.summaries = []; }
    });
  }

  getSummary(spokeId: string): SpokeSummary | undefined {
    return this.summaries.find(s => s.spokeId === spokeId);
  }

  scoreClass(avg: number): string {
    if (avg < 1.5) return 'low';
    if (avg < 2.5) return 'medium';
    if (avg < 4)   return 'good';
    return 'high';
  }

  scoreLabel(avg: number): string {
    if (avg < 1.5) return 'Limitado';
    if (avg < 2.5) return 'Em desenvolvimento';
    if (avg < 3.5) return 'Definido';
    if (avg < 4.5) return 'Avançado';
    return 'Liderança';
  }

  private checkLoading() {
    if (this.spokes !== undefined && this.members !== undefined) this.loading = false;
  }
}
