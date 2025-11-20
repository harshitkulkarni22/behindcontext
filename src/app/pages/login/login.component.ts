import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  isLoading = false;
  error: string | null = null;
  googleClientId: string = '';
  currentTheme: 'light' | 'dark' = 'light';
  private isBrowser: boolean;

  constructor(
    private authService: AuthService,
    private router: Router,
    private http: HttpClient,
    private themeService: ThemeService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  async ngOnInit() {
    // Ensure theme is applied immediately
    if (this.isBrowser) {
      this.currentTheme = this.themeService.getCurrentTheme();
      document.documentElement.setAttribute('data-theme', this.currentTheme);
      
      // Subscribe to theme changes
      this.themeService.currentTheme$.subscribe(theme => {
        if (this.isBrowser) {
          this.currentTheme = theme;
          document.documentElement.setAttribute('data-theme', theme);
        }
      });
    }

    // Check if already authenticated - but wait a moment for token to be loaded
    if (this.isBrowser) {
      setTimeout(() => {
        if (this.authService.isAuthenticated()) {
          console.log('✅ Already authenticated, redirecting to chatbot');
          // Use window.location for hard redirect
          window.location.href = '/chatbot';
          return;
        }
      }, 200);

      // Load Google Sign-In
      await this.loadGoogleSignIn();
    }
  }

  private async loadGoogleSignIn(): Promise<void> {
    if (!this.isBrowser) return;
    
    // Wait for Google script to load
    await this.waitForGoogle();

    // Get client ID from backend (if needed)
    try {
      // For now, we'll use a direct approach
      this.initializeGoogleSignIn();
    } catch (error) {
      console.error('Error loading Google Sign-In:', error);
    }
  }

  private waitForGoogle(): Promise<void> {
    return new Promise((resolve) => {
      if (this.isBrowser && window.google) {
        resolve();
        return;
      }

      const checkGoogle = setInterval(() => {
        if (this.isBrowser && window.google) {
          clearInterval(checkGoogle);
          resolve();
        }
      }, 100);
    });
  }

  private initializeGoogleSignIn(): void {
    // We'll use a simple button approach
    // The actual client ID will come from backend or environment
  }

  async signInWithGoogle(): Promise<void> {
    this.isLoading = true;
    this.error = null;

    if (!this.isBrowser) {
      this.error = 'Google Sign-In is only available in the browser.';
      this.isLoading = false;
      return;
    }

    try {
      // Get Google OAuth URL from backend
      const response = await this.http.get<{ auth_url: string }>(
        'http://localhost:8000/api/auth/google/url'
      ).toPromise();

      if (response?.auth_url) {
        // Store redirect destination
        if (window.sessionStorage) {
          sessionStorage.setItem('oauth_redirect', '/chatbot');
        }
        // Redirect to Google OAuth
        window.location.href = response.auth_url;
      } else {
        throw new Error('Failed to get Google OAuth URL');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      this.error = error.error?.detail || error.message || 'Failed to sign in with Google. Please check if the backend is running and Google OAuth is configured.';
      this.isLoading = false;
    }
  }
}
