import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpClientModule, HttpHeaders } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

interface KnowledgeBase {
  id: string;
  name: string;
  description: string;
  fileCount: number;
  size: string;
  status: string;
}

interface Chatbot {
  id: string;
  name: string;
  description: string;
  messages: number;
  accuracy: number;
  integrationCode: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, HttpClientModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  user: any = null;
  
  // Stats
  totalBots = 0;
  totalMessages = 0;
  accuracy = 0;
  
  // Knowledge Bases
  knowledgeBases: KnowledgeBase[] = [];
  
  // Active Chatbots
  activeChatbots: Chatbot[] = [];

  constructor(
    private authService: AuthService,
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}


  ngOnInit() {
    // Check authentication
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    // Redirect directly to chatbot creation
    this.router.navigate(['/chatbot']);
  }

  loadDashboardData() {
    // Load stats from localStorage (demo data)
    if (isPlatformBrowser(this.platformId)) {
      const botsCount = localStorage.getItem('chatbot_count');
      this.totalBots = botsCount ? parseInt(botsCount, 10) : 0;
    }

    // Load knowledge bases (demo data for now)
    this.knowledgeBases = [
      {
        id: '1',
        name: 'Product Documentation',
        description: 'Complete product documentation and FAQs',
        fileCount: 12,
        size: '2.4 MB',
        status: 'Active'
      },
      {
        id: '2',
        name: 'Company Knowledge Base',
        description: 'Internal company policies and procedures',
        fileCount: 8,
        size: '1.8 MB',
        status: 'Training'
      }
    ];

    // Load active chatbots (demo data for now)
    this.activeChatbots = [
      {
        id: '1',
        name: 'Support Assistant',
        description: 'Customer support chatbot',
        messages: 1247,
        accuracy: 92,
        integrationCode: '<script>/* Integration code */</script>'
      }
    ];

    // Calculate stats
    this.totalMessages = this.activeChatbots.reduce((sum, bot) => sum + bot.messages, 0);
    this.accuracy = this.activeChatbots.length > 0
      ? Math.round(this.activeChatbots.reduce((sum, bot) => sum + bot.accuracy, 0) / this.activeChatbots.length)
      : 0;
  }

  viewKnowledgeBase(kb: KnowledgeBase) {
    // Navigate to knowledge base details
    console.log('View knowledge base:', kb);
  }

  editKnowledgeBase(kb: KnowledgeBase) {
    // Navigate to edit knowledge base
    this.router.navigate(['/chatbot'], { queryParams: { kbId: kb.id } });
  }

  copyIntegrationCode(bot: Chatbot) {
    if (isPlatformBrowser(this.platformId)) {
      navigator.clipboard.writeText(bot.integrationCode).then(() => {
        alert('Integration code copied to clipboard!');
      });
    }
  }

  viewChatbotDetails(bot: Chatbot) {
    // Navigate to chatbot details
    this.router.navigate(['/chatbot'], { queryParams: { botId: bot.id } });
  }
}
