import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { Router } from '@angular/router';

export interface User {
  id: number;
  email: string;
  full_name: string;
  picture?: string;
  is_active: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8000/api';
  private tokenKey = 'vector_match_token';
  private userKey = 'vector_match_user';
  private currentUserSubject = new BehaviorSubject<User | null>(this.getStoredUser());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadGoogleSignIn();
  }

  private loadGoogleSignIn(): void {
    // Load Google Sign-In script
    if (typeof window !== 'undefined' && !window.google) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  }

  getToken(): string | null {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return localStorage.getItem(this.tokenKey);
  }

  getStoredUser(): User | null {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const userStr = localStorage.getItem(this.userKey);
    return userStr ? JSON.parse(userStr) : null;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  async signInWithGoogle(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!window.google) {
        reject(new Error('Google Sign-In not loaded'));
        return;
      }

      window.google.accounts.id.initialize({
        client_id: '', // Will be fetched from backend
        callback: async (response: any) => {
          try {
            await this.handleGoogleSignIn(response.credential);
            resolve();
          } catch (error) {
            reject(error);
          }
        }
      });

      // Get client ID from backend first
      this.http.get<{ auth_url: string }>(`${this.apiUrl}/auth/google/url`).subscribe({
        next: () => {
          // For now, we'll use a different approach - direct token verification
          this.showGoogleSignIn();
        },
        error: reject
      });
    });
  }

  private showGoogleSignIn(): void {
    // Use popup approach
    const width = 500;
    const height = 600;
    const left = (window.screen.width - width) / 2;
    const top = (window.screen.height - height) / 2;

    const popup = window.open(
      `https://accounts.google.com/o/oauth2/v2/auth?client_id=&redirect_uri=${encodeURIComponent('http://localhost:8000/api/auth/google/callback')}&response_type=code&scope=openid email profile&access_type=online&prompt=select_account`,
      'Google Sign-In',
      `width=${width},height=${height},left=${left},top=${top}`
    );

    // Listen for callback
    const checkPopup = setInterval(() => {
      if (popup?.closed) {
        clearInterval(checkPopup);
      }
    }, 1000);
  }

  async handleGoogleSignIn(idToken: string): Promise<void> {
    try {
      const response = await this.http.post<{ access_token: string; token_type: string }>(
        `${this.apiUrl}/auth/google/verify`,
        { token: idToken }
      ).toPromise();

      if (response?.access_token) {
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem(this.tokenKey, response.access_token);
        }
        await this.loadUser();
        this.router.navigate(['/chatbot']);
      }
    } catch (error) {
      console.error('Google sign-in error:', error);
      throw error;
    }
  }

  async loadUser(): Promise<User | null> {
    // Check if we're in browser before accessing localStorage
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }

    const token = this.getToken();
    if (!token) {
      console.error('❌ No token found when loading user');
      throw new Error('No authentication token found');
    }

    console.log('🔄 Calling /auth/me endpoint...');
    try {
      const user = await this.http.get<User>(`${this.apiUrl}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      }).toPromise();

      if (user) {
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem(this.userKey, JSON.stringify(user));
          console.log('✅ User stored in localStorage');
        }
        this.currentUserSubject.next(user);
        console.log('✅ User loaded successfully:', user.email);
        return user;
      } else {
        console.error('❌ No user data returned from API');
        throw new Error('No user data returned from server');
      }
    } catch (error: any) {
      console.error('❌ Error loading user:', error);
      console.error('   Status:', error?.status);
      console.error('   Message:', error?.message);
      console.error('   Error details:', error?.error);
      
      // Don't logout immediately - might be a temporary network issue
      if (error?.status === 401 || error?.status === 403) {
        console.error('   Authentication failed, clearing token');
        this.logout();
      }
      throw error; // Re-throw so caller can handle
    }
  }

  logout(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem(this.userKey);
    }
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  getAuthHeaders(): { [key: string]: string } {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}

// Extend Window interface for Google Sign-In
declare global {
  interface Window {
    google?: any;
  }
}

