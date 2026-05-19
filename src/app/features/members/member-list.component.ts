import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MemberService } from '../../core/services/member.service';
import { SpokeService } from '../../core/services/spoke.service';
import { Member, MemberRequest } from '../../core/models/member.model';
import { Spoke } from '../../core/models/spoke.model';

@Component({
  selector: 'app-member-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, ReactiveFormsModule,
    MatTableModule, MatButtonModule, MatIconModule,
    MatInputModule, MatSelectModule, MatSnackBarModule,
    MatCardModule, MatTooltipModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Membros</h1>
        <button mat-raised-button color="primary" (click)="openForm()">
          <mat-icon>person_add</mat-icon> Novo Membro
        </button>
      </div>

      <!-- Formulário -->
      <mat-card *ngIf="showForm" class="form-card">
        <mat-card-header>
          <mat-card-title>{{ editing ? 'Editar' : 'Novo' }} Membro</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" class="form-grid">
            <mat-form-field>
              <mat-label>Nome</mat-label>
              <input matInput formControlName="name">
            </mat-form-field>
            <mat-form-field>
              <mat-label>E-mail</mat-label>
              <input matInput formControlName="email" type="email">
            </mat-form-field>
            <mat-form-field>
              <mat-label>Spoke</mat-label>
              <mat-select formControlName="spokeId">
                <mat-option *ngFor="let s of spokes" [value]="s.id">{{ s.name }}</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field>
              <mat-label>Papel</mat-label>
              <mat-select formControlName="role">
                <mat-option value="DATA_ENGINEER">Engenheiro de Dados</mat-option>
                <mat-option value="DATA_ANALYST">Analista de Dados</mat-option>
                <mat-option value="DATA_SCIENTIST">Cientista de Dados</mat-option>
                <mat-option value="DATA_ARCHITECT">Arquiteto de Dados</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field>
              <mat-label>Senioridade</mat-label>
              <mat-select formControlName="seniority">
                <mat-option value="JUNIOR">Junior</mat-option>
                <mat-option value="MID">Pleno</mat-option>
                <mat-option value="SENIOR">Senior</mat-option>
                <mat-option value="LEAD">Lead ⭐ (Líder do Spoke)</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field>
              <mat-label>Data de entrada</mat-label>
              <input matInput formControlName="joinedAt" type="date">
            </mat-form-field>
          </form>
        </mat-card-content>
        <mat-card-actions align="end">
          <button mat-button (click)="cancelForm()">Cancelar</button>
          <button mat-raised-button color="primary" (click)="save()" [disabled]="form.invalid">Salvar</button>
        </mat-card-actions>
      </mat-card>

      <!-- Tabela -->
      <mat-card>
        <table mat-table [dataSource]="members" class="full-width">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Nome</th>
            <td mat-cell *matCellDef="let m">
              <div class="name-cell">
                <mat-icon class="lead-star" *ngIf="m.seniority === 'LEAD'"
                  matTooltip="Líder do Spoke">star</mat-icon>
                {{ m.name }}
              </div>
            </td>
          </ng-container>
          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef>E-mail</th>
            <td mat-cell *matCellDef="let m">{{ m.email }}</td>
          </ng-container>
          <ng-container matColumnDef="spoke">
            <th mat-header-cell *matHeaderCellDef>Spoke</th>
            <td mat-cell *matCellDef="let m">{{ m.spokeName }}</td>
          </ng-container>
          <ng-container matColumnDef="role">
            <th mat-header-cell *matHeaderCellDef>Papel</th>
            <td mat-cell *matCellDef="let m">
              <span class="role-chip role-{{ m.role.toLowerCase() }}">{{ roleLabel(m.role) }}</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="seniority">
            <th mat-header-cell *matHeaderCellDef>Senioridade</th>
            <td mat-cell *matCellDef="let m">
              <span [class.lead-badge]="m.seniority === 'LEAD'">{{ m.seniority }}</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="active">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let m">
              <span [class]="m.active ? 'chip-active' : 'chip-inactive'">
                {{ m.active ? 'Ativo' : 'Inativo' }}
              </span>
            </td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let m">
              <button mat-icon-button color="primary" (click)="openForm(m)"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button color="accent" (click)="deactivate(m)" *ngIf="m.active"
                matTooltip="Desativar"><mat-icon>person_off</mat-icon></button>
              <button mat-icon-button color="warn" (click)="delete(m)"><mat-icon>delete</mat-icon></button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;"
            [class.inactive-row]="!row.active"
            [class.lead-row]="row.seniority === 'LEAD' && row.active"></tr>
        </table>
      </mat-card>
    </div>
  `,
  styles: [`
    .page { padding: 24px; max-width: 1200px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    h1 { margin: 0; font-size: 24px; font-weight: 500; color: #3f51b5; }
    .form-card { margin-bottom: 24px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
    mat-form-field { width: 100%; }
    .name-cell { display: flex; align-items: center; gap: 4px; }
    .lead-star { font-size: 16px; width: 16px; height: 16px; color: #f57c00; }
    .role-chip { padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; }
    .role-data_engineer { background: #e3f2fd; color: #1565c0; }
    .role-data_analyst { background: #e8f5e9; color: #2e7d32; }
    .role-data_scientist { background: #f3e5f5; color: #6a1b9a; }
    .role-data_architect { background: #fff3e0; color: #e65100; }
    .lead-badge { font-weight: 700; color: #f57c00; }
    .chip-active { padding: 4px 10px; border-radius: 12px; background: #e8f5e9; color: #2e7d32; font-size: 11px; font-weight: 600; }
    .chip-inactive { padding: 4px 10px; border-radius: 12px; background: #f5f5f5; color: #999; font-size: 11px; font-weight: 600; }
    .inactive-row { opacity: 0.5; }
    .lead-row { background: #fffde7; }
  `]
})
export class MemberListComponent implements OnInit {
  members: Member[] = [];
  spokes: Spoke[] = [];
  columns = ['name', 'email', 'spoke', 'role', 'seniority', 'active', 'actions'];
  showForm = false;
  editing: Member | null = null;
  form: FormGroup;

  constructor(
    private memberService: MemberService,
    private spokeService: SpokeService,
    private fb: FormBuilder,
    private snack: MatSnackBar,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      name:      ['', Validators.required],
      email:     ['', [Validators.required, Validators.email]],
      spokeId:   ['', Validators.required],
      role:      ['', Validators.required],
      seniority: ['', Validators.required],
      joinedAt:  ['']
    });
  }

  ngOnInit() {
    this.spokeService.findAll().subscribe(s => {
      this.spokes = s ?? [];
      this.cdr.markForCheck();
    });
    this.route.queryParams.subscribe(params => {
      this.memberService.findAll(params['spokeId']).subscribe(m => {
        this.members = m ?? [];
        this.cdr.markForCheck();
      });
    });
  }

  load() {
    this.memberService.findAll().subscribe(m => {
      this.members = m ?? [];
      this.cdr.markForCheck();
    });
  }

  openForm(member?: Member) {
    this.editing = member || null;
    this.showForm = true;
    member ? this.form.patchValue(member) : this.form.reset();
    this.cdr.markForCheck();
  }

  cancelForm() { this.showForm = false; this.editing = null; this.cdr.markForCheck(); }

  save() {
    if (this.form.invalid) return;
    const req = this.form.value as MemberRequest;
    const op = this.editing
      ? this.memberService.update(this.editing.id, req)
      : this.memberService.create(req);
    op.subscribe(() => {
      this.snack.open(this.editing ? 'Membro atualizado!' : 'Membro criado!', 'OK', { duration: 3000 });
      this.cancelForm();
      this.load();
    });
  }

  deactivate(member: Member) {
    if (!confirm(`Desativar "${member.name}"?`)) return;
    this.memberService.deactivate(member.id).subscribe(() => {
      this.snack.open('Membro desativado!', 'OK', { duration: 3000 });
      this.load();
    });
  }

  delete(member: Member) {
    if (!confirm(`Remover "${member.name}"?`)) return;
    this.memberService.delete(member.id).subscribe(() => {
      this.snack.open('Membro removido!', 'OK', { duration: 3000 });
      this.load();
    });
  }

  roleLabel(role: string): string {
    const labels: Record<string, string> = {
      DATA_ENGINEER: 'Engenheiro', DATA_ANALYST: 'Analista',
      DATA_SCIENTIST: 'Cientista', DATA_ARCHITECT: 'Arquiteto'
    };
    return labels[role] || role;
  }
}
