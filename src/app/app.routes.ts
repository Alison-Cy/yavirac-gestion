// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'admin',
    loadComponent: () => import('./features/auth/admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'coordinator',
    loadComponent: () => import('./features/auth/coordinator/coordinator-dashboard/coordinator-dashboard.component').then(m => m.CoordinatorDashboardComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'tutor',
    loadComponent: () => import('./features/auth//tutor/tutor-dashboard/tutor-dashboard.component').then(m => m.TutorDashboardComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'student',
    loadComponent: () => import('./features/auth//student/student-dashboard/student-dashboard.component').then(m => m.StudentDashboardComponent),
    canActivate: [AuthGuard]
  },
  {
    path: '**',
    redirectTo: '/login'
  }
];