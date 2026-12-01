import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tablero' },
  {
    path: 'tablero',
    title: 'Tablero',
    loadComponent: () => import('./features/dashboard/dashboard.page').then((m) => m.DashboardPage),
  },
  {
    path: 'usuarios',
    title: 'Usuarios',
    loadComponent: () => import('./features/users/users.page').then((m) => m.UsersPage),
  },
  {
    path: 'edificios',
    title: 'Edificios',
    loadComponent: () => import('./features/buildings/building-list.page').then((m) => m.BuildingListPage),
  },
  {
    path: 'edificios/nuevo',
    title: 'Nuevo edificio',
    loadComponent: () => import('./features/buildings/building-create.page').then((m) => m.BuildingCreatePage),
  },
  {
    path: 'edificios/:id',
    title: 'Edificio',
    loadComponent: () => import('./features/buildings/building-detail.page').then((m) => m.BuildingDetailPage),
  },
  {
    path: 'edificios/:id/unidades/nueva',
    title: 'Nueva unidad',
    loadComponent: () => import('./features/units/unit-create.page').then((m) => m.UnitCreatePage),
  },
  {
    path: 'unidades',
    title: 'Unidades',
    loadComponent: () => import('./features/units/unit-list.page').then((m) => m.UnitListPage),
  },
  {
    path: 'unidades/:id',
    title: 'Unidad',
    loadComponent: () => import('./features/units/unit-detail.page').then((m) => m.UnitDetailPage),
  },
  {
    path: 'contratos',
    title: 'Contratos',
    loadComponent: () => import('./features/leases/lease-list.page').then((m) => m.LeaseListPage),
  },
  {
    path: 'contratos/nuevo',
    title: 'Nuevo contrato',
    loadComponent: () => import('./features/leases/lease-create.page').then((m) => m.LeaseCreatePage),
  },
  {
    path: 'contratos/:id',
    title: 'Contrato',
    loadComponent: () => import('./features/leases/lease-detail.page').then((m) => m.LeaseDetailPage),
  },
  {
    path: 'tasas',
    title: 'Tasas',
    loadComponent: () => import('./features/rates/rates.page').then((m) => m.RatesPage),
  },
  {
    path: 'cuentas',
    title: 'Cuentas de cobro',
    loadComponent: () => import('./features/invoices/invoice-list.page').then((m) => m.InvoiceListPage),
  },
  {
    path: 'cuentas/:id',
    title: 'Cuenta de cobro',
    loadComponent: () => import('./features/invoices/invoice-detail.page').then((m) => m.InvoiceDetailPage),
  },
  {
    path: 'mantenimiento',
    title: 'Mantenimiento',
    loadComponent: () => import('./features/maintenance/request-list.page').then((m) => m.RequestListPage),
  },
  {
    path: 'mantenimiento/:id',
    title: 'Solicitud de mantenimiento',
    loadComponent: () => import('./features/maintenance/request-detail.page').then((m) => m.RequestDetailPage),
  },
  {
    path: '**',
    title: 'Página no encontrada',
    loadComponent: () => import('./features/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
];
