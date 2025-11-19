import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { HireXComponent } from './pages/hire-x/hire-x';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'hire-x', component: HireXComponent }
];
