import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

interface GeminiResponse {
  candidates: Array<{
    name: string;
    email: string;
    score: number;
    match_reasons: string[];
  }>;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  rolesAndResponsibilities: string = '';
  uploadedResumes: File[] = [];
  isProcessing = false;
  results: GeminiResponse | null = null;
  error: string | null = null;
  user: any = null;

  constructor(
    private authService: AuthService,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit() {
    console.log('📊 Dashboard component initialized');
    
    // Subscribe to user updates first
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
      if (user) {
        console.log('✅ User updated in dashboard:', user.email);
      } else {
        console.log('⚠️ User is null in dashboard');
      }
    });
    
    // Check authentication and load user
    const checkAndLoad = async () => {
      const token = this.authService.getToken();
      console.log('🔍 Checking authentication...');
      console.log('   Token exists:', !!token);
      
      if (!token) {
        console.log('❌ No token found, redirecting to login');
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return;
      }
      
      const isAuth = this.authService.isAuthenticated();
      console.log('   isAuthenticated:', isAuth);
      
      if (!isAuth) {
        console.log('❌ Not authenticated, redirecting to login');
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return;
      }
      
      // Try to load user
      const storedUser = this.authService.getStoredUser();
      if (storedUser) {
        console.log('✅ User already in storage:', storedUser.email);
        this.user = storedUser;
        return;
      }
      
      console.log('🔄 Loading user from backend...');
      try {
        const user = await this.authService.loadUser();
        if (user) {
          console.log('✅ User loaded successfully:', user.email);
          this.user = user;
        } else {
          console.error('❌ No user returned');
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
      } catch (err: any) {
        console.error('❌ Failed to load user:', err);
        console.error('   Status:', err?.status);
        console.error('   Message:', err?.message);
        
        // Only redirect if it's an auth error
        if (err?.status === 401 || err?.status === 403) {
          console.log('   Authentication error, redirecting to login');
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        } else {
          // Network error or other - show error but don't redirect immediately
          this.error = 'Failed to load user data. Please refresh the page.';
        }
      }
    };
    
    // Wait a moment for token to be available (in case we just came from callback)
    setTimeout(() => {
      checkAndLoad();
    }, 500);
  }

  onFileSelected(event: any): void {
    const files = event.target.files;
    if (files && files.length > 0) {
      this.uploadedResumes = Array.from(files);
    }
  }

  removeResume(index: number): void {
    this.uploadedResumes.splice(index, 1);
  }

  async processResumes(): Promise<void> {
    if (!this.rolesAndResponsibilities.trim()) {
      this.error = 'Please enter roles and responsibilities';
      return;
    }

    if (this.uploadedResumes.length === 0) {
      this.error = 'Please upload at least one resume';
      return;
    }

    this.isProcessing = true;
    this.error = null;
    this.results = null;

    try {
      // Read resume files
      const resumeTexts = await Promise.all(
        this.uploadedResumes.map(file => this.readFileAsText(file))
      );

      // Call backend API which will use Vertex AI Gemini
      const response = await this.http.post<GeminiResponse>(
        'http://localhost:8000/api/analyze',
        {
          job_description: this.rolesAndResponsibilities,
          resumes: resumeTexts.map((text, index) => ({
            filename: this.uploadedResumes[index].name,
            content: text
          }))
        },
        {
          headers: {
            ...this.authService.getAuthHeaders(),
            'Content-Type': 'application/json'
          }
        }
      ).toPromise();

      this.results = response || null;
    } catch (error: any) {
      this.error = error.error?.detail || error.message || 'Failed to process resumes';
      console.error('Error processing resumes:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  private readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }

  logout(): void {
    this.authService.logout();
  }
}

