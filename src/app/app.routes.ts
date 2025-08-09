import { Routes } from '@angular/router';
import { CryptoDashboardComponent } from './crypto-dashboard.component';

export const routes: Routes = [
  { path: '', component: CryptoDashboardComponent },
  { path: '**', redirectTo: '' }
];
