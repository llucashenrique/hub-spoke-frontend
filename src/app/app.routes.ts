import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'spokes',
    loadComponent: () => import('./features/spokes/spoke-list.component').then(m => m.SpokeListComponent)
  },
  {
    path: 'members',
    loadComponent: () => import('./features/members/member-list.component').then(m => m.MemberListComponent)
  },
  {
    path: 'clusters',
    loadComponent: () => import('./features/clusters/cluster-list.component').then(m => m.ClusterListComponent)
  },
  {
    path: 'assessment',
    loadComponent: () => import('./features/assessment/assessment.component').then(m => m.AssessmentComponent)
  },
  { path: '**', redirectTo: 'dashboard' }
];
