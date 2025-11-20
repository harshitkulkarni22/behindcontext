import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, RouterLink],
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.scss']
})
export class ChatbotComponent implements OnInit {
  currentStep: 'profile' | 'upload' | 'customize' | 'dashboard' = 'profile';
  isAuthenticated = false;
  
  // Business Profile
  businessName = '';
  businessCategory = '';
  websiteUrl = '';
  
  // Upload
  uploadedFiles: File[] = [];
  isDragging = false;
  trainingStatus = 'idle'; // idle, training, completed
  
  // Customization
  chatbotName = 'My Assistant';
  welcomeMessage = 'Hello! How can I assist you today?';
  primaryColor = '#3b82f6';
  
  // Dashboard Stats
  totalBots = 0;
  totalMessages = 0;
  accuracy = 0;
  
  // Leads
  leads: any[] = [];
  searchQuery = '';
  
  // Deployment
  deploymentSnippet = '';
  chatbotId = '';

  constructor(
    private authService: AuthService,
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.isAuthenticated = this.authService.isAuthenticated();
      if (!this.isAuthenticated) {
        // Redirect to login, preserving the chatbot route for return
        this.router.navigate(['/login'], { queryParams: { returnUrl: '/chatbot' } });
        return;
      }
      
      // Check if chatbot already exists
      this.loadChatbotData();
    }
  }

  async loadChatbotData() {
    // TODO: Load existing chatbot data from backend
    // For now, generate a sample snippet
    this.generateDeploymentSnippet();
    
    // Load bot count
    if (isPlatformBrowser(this.platformId)) {
      const botsCreated = localStorage.getItem('behindcontext_bots_created');
      this.totalBots = botsCreated ? parseInt(botsCreated, 10) : 0;
    }
    
    // Load dashboard data if on dashboard step
    if (this.currentStep === 'dashboard') {
      this.loadDashboardData();
    }
  }

  goToStep(step: 'profile' | 'upload' | 'customize' | 'dashboard') {
    this.currentStep = step;
  }

  onProfileSubmit() {
    if (this.businessName.trim()) {
      this.currentStep = 'upload';
    }
  }

  onFileSelected(event: any) {
    const files = event.target?.files || event.dataTransfer?.files;
    if (files) {
      this.uploadedFiles = Array.from(files);
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave() {
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;
    this.onFileSelected(event);
  }

  removeFile(index: number) {
    this.uploadedFiles.splice(index, 1);
  }

  async startTraining() {
    if (this.uploadedFiles.length === 0 && !this.websiteUrl.trim()) {
      return;
    }
    
    this.trainingStatus = 'training';
    // TODO: Call backend API to start training
    // Simulate training
    setTimeout(() => {
      this.trainingStatus = 'completed';
      this.currentStep = 'customize';
    }, 3000);
  }

  generateDeploymentSnippet() {
    // Generate a unique chatbot ID
    this.chatbotId = `chatbot_${Date.now()}`;
    // Snippet that creates a chatbot widget in the bottom right corner
    this.deploymentSnippet = `<script>
  (function() {
    var script = document.createElement('script');
    script.src = 'https://behindcontext.ai/chatbot.js?id=${this.chatbotId}';
    script.async = true;
    script.onload = function() {
      window.BehindContextChatbot.init({
        id: '${this.chatbotId}',
        position: 'bottom-right',
        theme: 'light'
      });
    };
    document.head.appendChild(script);
  })();
</script>`;
  }

  copySnippet() {
    if (isPlatformBrowser(this.platformId)) {
      navigator.clipboard.writeText(this.deploymentSnippet).then(() => {
        // Show temporary success message
        const btn = document.querySelector('.copy-btn');
        if (btn) {
          const originalText = btn.innerHTML;
          btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied!';
          setTimeout(() => {
            btn.innerHTML = originalText;
          }, 2000);
        }
      });
    }
  }

  loadDashboardData() {
    // TODO: Load real data from backend
    // Count bots created (stored in localStorage for demo)
    if (isPlatformBrowser(this.platformId)) {
      const botsCreated = localStorage.getItem('behindcontext_bots_created');
      this.totalBots = botsCreated ? parseInt(botsCreated, 10) : (this.currentStep === 'dashboard' ? 1 : 0);
    } else {
      this.totalBots = this.currentStep === 'dashboard' ? 1 : 0;
    }
    
    this.totalMessages = 24;
    this.accuracy = 45;
    
    this.leads = [
      {
        name: 'Priya Sharma',
        phone: '+1234567890',
        status: 'New',
        tags: 'Inquiry',
        lastActivity: 'Chat message 3 hours ago'
      },
      {
        name: 'John Doe',
        phone: '+1234567891',
        status: 'In Progress',
        tags: '-',
        lastActivity: 'Chat message 5 hours ago'
      }
    ];
  }
  
  onCustomizeSubmit() {
    this.currentStep = 'dashboard';
    this.generateDeploymentSnippet();
    
    // Increment bot count when a new bot is created
    if (isPlatformBrowser(this.platformId)) {
      const botsCreated = localStorage.getItem('behindcontext_bots_created');
      const count = botsCreated ? parseInt(botsCreated, 10) + 1 : 1;
      localStorage.setItem('behindcontext_bots_created', count.toString());
    }
    
    this.loadDashboardData();
  }

}

