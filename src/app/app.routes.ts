import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { HireXComponent } from './pages/hire-x/hire-x';
import { LoginComponent } from './pages/login/login.component';
import { AuthCallbackComponent } from './pages/auth-callback/auth-callback.component';
import { PricingComponent } from './pages/pricing/pricing.component';
import { CompanyComponent } from './pages/company/company.component';
import { ChatbotComponent } from './pages/chatbot/chatbot.component';
import { ProductInfoComponent } from './pages/product-info/product-info';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'vector-match', component: HireXComponent },
  { path: 'company', component: CompanyComponent },
  { path: 'login', component: LoginComponent },
  { path: 'pricing', component: PricingComponent },
  { path: 'chatbot', component: ChatbotComponent },
  { path: 'product/bring-your-own-knowledge', component: ProductInfoComponent },
  { path: 'auth/callback', component: AuthCallbackComponent }
];
