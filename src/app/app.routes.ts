import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/tv/tv.component').then((m) => m.TvComponent),
  },
  {
    path: 'tv',
    redirectTo: '',
    pathMatch: 'full',
  },
  {
    path: 'entrar',
    loadComponent: () => import('./pages/mobile/mobile.component').then((m) => m.MobileComponent),
  },
  {
    path: 'jogar',
    redirectTo: 'entrar',
    pathMatch: 'full',
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin.component').then((m) => m.AdminComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
