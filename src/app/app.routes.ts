import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    title: 'Dashboard | DocFlow Enterprise'
  },
  {
    path: 'documents',
    loadComponent: () => import('./features/documents/document-list.component').then(m => m.DocumentListComponent),
    title: 'Documents | DocFlow Enterprise'
  },
  {
    path: 'documents/:id',
    loadComponent: () => import('./features/documents/document-detail.component').then(m => m.DocumentDetailComponent),
    title: 'Document Detail | DocFlow Enterprise'
  },
  {
    path: 'approvals',
    loadComponent: () => import('./features/approvals/approvals.component').then(m => m.ApprovalsComponent),
    title: 'Approvals | DocFlow Enterprise'
  },
  {
    path: 'reports',
    loadComponent: () => import('./features/reports/reports.component').then(m => m.ReportsComponent),
    title: 'Reports | DocFlow Enterprise'
  },
  {
    path: 'notifications',
    loadComponent: () => import('./features/notifications/notifications.component').then(m => m.NotificationsComponent),
    title: 'Notifications | DocFlow Enterprise'
  },
  {
    path: 'settings',
    loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent),
    title: 'Settings | DocFlow Enterprise'
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
