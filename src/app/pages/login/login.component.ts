import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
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

  constructor(
    private authService: AuthService,
    private router: Router,
    private http: HttpClient
  ) {}

  async ngOnInit() {
    // Check if already authenticated - but wait a moment for token to be loaded
    setTimeout(() => {
      if (this.authService.isAuthenticated()) {
        console.log('✅ Already authenticated, redirecting to dashboard');
        // Use window.location for hard redirect
        window.location.href = '/dashboard';
        return;
      }
    }, 200);

    // Load Google Sign-In
    await this.loadGoogleSignIn();
  }

  private async loadGoogleSignIn(): Promise<void> {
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
      if (window.google) {
        resolve();
        return;
      }

      const checkGoogle = setInterval(() => {
        if (window.google) {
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

    try {
      // Get Google OAuth URL from backend
      const response = await this.http.get<{ auth_url: string }>(
        'http://localhost:8000/api/auth/google/url'
      ).toPromise();

      if (response?.auth_url) {
        // Store redirect destination
        if (typeof window !== 'undefined' && window.sessionStorage) {
          sessionStorage.setItem('oauth_redirect', '/dashboard');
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

