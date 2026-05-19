import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { SpokeService } from '../../core/services/spoke.service';
import { Spoke, SpokeRequest } from '../../core/models/spoke.model';

@Component({
  selector: 'app-spoke-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule,
    MatTableModule, MatButtonModule, MatIconModule, MatDialogModule,
    MatInputModule, MatSelectModule, MatSnackBarModule, MatCardModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Spokes</h1>
        <button mat-raised-button color="primary" (click)="openForm()">
          <mat-icon>add</mat-icon> Novo Spoke
        </button>
      </div>

      <!-- Formulário inline -->
      <mat-card *ngIf="showForm" class="form-card">
        <mat-card-header>
          <mat-card-title>{{ editing ? 'Editar' : 'Novo' }} Spoke</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" class="form-grid">
            <mat-form-field>
              <mat-label>Nome</mat-label>
              <input matInput formControlName="name">
            </mat-form-field>
            <mat-form-field>
              <mat-label>Área</mat-label>
              <input matInput formControlName="area">
            </mat-form-field>
            <mat-form-field class="full-width">
              <mat-label>Descrição</mat-label>
              <textarea matInput formControlName="description" rows="2"></textarea>
            </mat-form-field>
            <mat-form-field>
              <mat-label>Status</mat-label>
              <mat-select formControlName="status">
                <mat-option value="ONBOARDING">Onboarding</mat-option>
                <mat-option value="ACTIVE">Ativo</mat-option>
                <mat-option value="INACTIVE">Inativo</mat-option>
              </mat-select>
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
        <table mat-table [dataSource]="spokes" class="full-width">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Nome</th>
            <td mat-cell *matCellDef="let s">{{ s.name }}</td>
          </ng-container>
          <ng-container matColumnDef="area">
            <th mat-header-cell *matHeaderCellDef>Área</th>
            <td mat-cell *matCellDef="let s">{{ s.area }}</td>
          </ng-container>
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let s">
              <span class="status-chip" [class]="'status-' + s.status.toLowerCase()">{{ s.status }}</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="members">
            <th mat-header-cell *matHeaderCellDef>Membros</th>
            <td mat-cell *matCellDef="let s">{{ s.memberCount }}</td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let s">
              <button mat-icon-button color="primary" (click)="openForm(s)"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button color="warn" (click)="delete(s)"><mat-icon>delete</mat-icon></button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;"></tr>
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
    .full-width { grid-column: 1 / -1; }
    .full-width { width: 100%; }
    mat-form-field { width: 100%; }
    .status-chip { padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 600; }
    .status-active { background: #e8f5e9; color: #2e7d32; }
    .status-inactive { background: #ffebee; color: #c62828; }
    .status-onboarding { background: #fff3e0; color: #e65100; }
  `]
})
export class SpokeListComponent implements OnInit {
  spokes: Spoke[] = [];
  columns = ['name', 'area', 'status', 'members', 'actions'];
  showForm = false;
  editing: Spoke | null = null;
  form: FormGroup;

  constructor(
    private spokeService: SpokeService,
    private fb: FormBuilder,
    private snack: MatSnackBar
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      area: ['', Validators.required],
      description: [''],
      status: ['ONBOARDING', Validators.required]
    });
  }

  ngOnInit() { this.load(); }

  load() { this.spokeService.findAll().subscribe(s => this.spokes = s); }

  openForm(spoke?: Spoke) {
    this.editing = spoke || null;
    this.showForm = true;
    if (spoke) {
      this.form.patchValue(spoke);
    } else {
      this.form.reset({ status: 'ONBOARDING' });
    }
  }

  cancelForm() { this.showForm = false; this.editing = null; }

  save() {
    if (this.form.invalid) return;
    const req = this.form.value as SpokeRequest;
    const op = this.editing
      ? this.spokeService.update(this.editing.id, req)
      : this.spokeService.create(req);
    op.subscribe(() => {
      this.snack.open(this.editing ? 'Spoke atualizado!' : 'Spoke criado!', 'OK', { duration: 3000 });
      this.cancelForm();
      this.load();
    });
  }

  delete(spoke: Spoke) {
    if (!confirm(`Remover "${spoke.name}"?`)) return;
    this.spokeService.delete(spoke.id).subscribe(() => {
      this.snack.open('Spoke removido!', 'OK', { duration: 3000 });
      this.load();
    });
  }
}
