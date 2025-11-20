import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-auth-callback',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="callback-container">
      <div class="callback-card">
        <div class="spinner" *ngIf="!error"></div>
        <h2 *ngIf="!error">Completing sign in...</h2>
        <div *ngIf="error" class="error-state">
          <h2>Sign in failed</h2>
          <p>{{ error }}</p>
          <a routerLink="/login" class="retry-btn">Try Again</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .callback-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0a0a12;
      background-image: 
        linear-gradient(135deg, 
          #0a0a12 0%, 
          #1a0f1f 25%,
          #0f0f1a 50%,
          #1a0f1f 75%,
          #0a0a12 100%
        ),
        linear-gradient(90deg, 
          rgba(107, 127, 215, 0.15) 0%, 
          rgba(139, 158, 255, 0.12) 25%,
          rgba(200, 168, 233, 0.1) 50%,
          rgba(139, 158, 255, 0.12) 75%,
          rgba(107, 127, 215, 0.15) 100%
        );
      background-attachment: fixed;
    }
    .callback-card {
      background: rgba(26, 26, 26, 0.95);
      border: 1px solid rgba(107, 127, 215, 0.3);
      padding: 3rem;
      border-radius: 12px;
      text-align: center;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
      h2 {
        color: #ffffff;
        margin-top: 1rem;
        font-family: 'Inter', sans-serif;
        font-weight: 500;
      }
    }
    .spinner {
      border: 4px solid #f3f3f3;
      border-top: 4px solid #6b7fd7;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    .error-state {
      h2 {
        color: #ff6b6b;
        margin-bottom: 1rem;
        font-family: 'Inter', sans-serif;
        font-weight: 600;
      }
      p {
        color: #e0e0e0;
        margin-bottom: 1.5rem;
        font-family: 'Inter', sans-serif;
      }
    }
    .retry-btn {
      display: inline-block;
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, #6b7fd7 0%, #8b9eff 100%);
      color: white;
      text-decoration: none;
      border-radius: 6px;
      font-family: 'JetBrains Mono', monospace;
      transition: transform 0.2s;
      &:hover {
        transform: translateY(-2px);
      }
    }
  `]
})
export class AuthCallbackComponent implements OnInit {
  error: string | null = null;
  private isBrowser: boolean;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit() {
    this.route.queryParams.subscribe(async (params) => {
      const token = params['token'];
      const error = params['error'];
      
      if (error) {
        this.error = `Authentication failed: ${error}`;
        setTimeout(() => this.router.navigate(['/login']), 3000);
        return;
      }
      
      if (token) {
        if (!this.isBrowser) {
          // SSR: Just redirect, client will handle token
          return;
        }

        console.log('✅ Token received:', token.substring(0, 20) + '...');
        
        // Store token using the auth service's token key
        if (this.isBrowser && window.localStorage) {
          localStorage.setItem('vector_match_token', token);
          console.log('✅ Token stored in localStorage');
          
          // Verify it was stored
          const stored = localStorage.getItem('vector_match_token');
          if (!stored || stored !== token) {
            console.error('❌ Token storage verification failed');
            this.error = 'Failed to store authentication token';
            setTimeout(() => {
              if (this.isBrowser) {
                window.location.href = '/login';
              }
            }, 2000);
            return;
          }
          console.log('✅ Token storage verified');
        }
        
        // Wait a moment for localStorage to be fully written
        await new Promise(resolve => setTimeout(resolve, 200));
        
        // Load user info and redirect
        console.log('🔄 Loading user info from backend...');
        try {
          const user = await this.authService.loadUser();
          console.log('✅ User loaded successfully:', user?.email || 'No email');
          
          if (!user) {
            throw new Error('No user data returned');
          }
          
          // Verify authentication
          const isAuth = this.authService.isAuthenticated();
          const storedUser = this.authService.getStoredUser();
          
          console.log('🔍 Auth check - isAuthenticated:', isAuth);
          console.log('🔍 Auth check - storedUser:', storedUser?.email || 'None');
          
          if (!isAuth) {
            console.error('❌ Authentication check failed - not authenticated');
            this.error = 'Authentication verification failed. Please try again.';
            setTimeout(() => {
              if (this.isBrowser) {
                window.location.href = '/login';
              }
            }, 3000);
            return;
          }
          
          console.log('✅ All checks passed, redirecting to chatbot creation...');
          
          // Use window.location for a hard redirect to ensure clean state
          // Add a small delay to ensure everything is saved
          setTimeout(() => {
            if (this.isBrowser) {
              window.location.href = '/chatbot';
            }
          }, 300);
        } catch (err: any) {
          console.error('❌ Error loading user:', err);
          console.error('   Error details:', JSON.stringify(err, null, 2));
          this.error = `Failed to complete sign in: ${err?.error?.detail || err?.message || 'Unknown error'}. Please check if the backend is running.`;
          setTimeout(() => {
            if (this.isBrowser) {
              window.location.href = '/login';
            }
          }, 5000);
        }
      } else {
        this.error = 'No token received from authentication';
        setTimeout(() => {
          if (this.isBrowser) {
            window.location.href = '/login';
          }
        }, 3000);
      }
    });
  }
}

