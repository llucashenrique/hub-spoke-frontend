import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule,
    MatToolbarModule, MatSidenavModule, MatListModule, MatIconModule, MatButtonModule],
  template: `
    <mat-toolbar color="primary" class="toolbar">
      <mat-icon>hub</mat-icon>
      <span class="toolbar-title">Hub & Spoke Platform</span>
      <span class="spacer"></span>
      <span class="toolbar-subtitle">Centro de Excelência de Dados</span>
    </mat-toolbar>

    <mat-sidenav-container class="container">
      <mat-sidenav mode="side" opened class="sidenav">
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active-link">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/spokes" routerLinkActive="active-link">
            <mat-icon matListItemIcon>hub</mat-icon>
            <span matListItemTitle>Spokes</span>
          </a>
          <a mat-list-item routerLink="/members" routerLinkActive="active-link">
            <mat-icon matListItemIcon>people</mat-icon>
            <span matListItemTitle>Membros</span>
          </a>

          <mat-divider></mat-divider>
          <div class="nav-section">Maturidade</div>

          <a mat-list-item routerLink="/clusters" routerLinkActive="active-link">
            <mat-icon matListItemIcon>category</mat-icon>
            <span matListItemTitle>Clusters</span>
          </a>
          <a mat-list-item routerLink="/assessment" routerLinkActive="active-link">
            <mat-icon matListItemIcon>assessment</mat-icon>
            <span matListItemTitle>Avaliação</span>
          </a>
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content class="content">
        <router-outlet></router-outlet>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .toolbar { position: fixed; top: 0; z-index: 1000; }
    .toolbar mat-icon { margin-right: 8px; }
    .toolbar-title { font-size: 18px; font-weight: 500; }
    .toolbar-subtitle { font-size: 13px; opacity: 0.8; }
    .spacer { flex: 1; }
    .container { position: absolute; top: 64px; bottom: 0; left: 0; right: 0; }
    .sidenav { width: 220px; border-right: 1px solid #e0e0e0; }
    .content { overflow-y: auto; }
    .active-link { background: rgba(63,81,181,0.1); color: #3f51b5; }
    .active-link mat-icon { color: #3f51b5; }
    .nav-section { padding: 8px 16px 4px; font-size: 11px; font-weight: 600; color: #999; text-transform: uppercase; }
  `]
})
export class AppComponent {}
