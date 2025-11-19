import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { HireXComponent } from './pages/hire-x/hire-x';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AuthCallbackComponent } from './pages/auth-callback/auth-callback.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'hire-x', component: HireXComponent },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'auth/callback', component: AuthCallbackComponent }
];
