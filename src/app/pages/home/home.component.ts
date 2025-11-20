import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AuthService } from '../../services/auth.service';

declare global {
  interface Window {
    BehindContextChatbot?: {
      init: (config: { id: string; position: string; theme: string }) => void;
    };
  }
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  displayedText1: string = '';
  displayedText2: string = '';
  displayedText3: string = '';
  
  fullText1 = 'Unlocking intelligence';
  fullText2 = 'behind every';
  fullText3 = 'context';
  
  isTyping = true;
  isAuthenticated = false;
  
  private typingSpeed = 50; // milliseconds per character (faster)
  private delayBetweenWords = 200; // milliseconds delay between words (faster)

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.startTyping();
    this.loadChatbotScript();
    this.checkAuthentication();
  }

  checkAuthentication() {
    this.isAuthenticated = this.authService.isAuthenticated();
  }

  loadChatbotScript() {
    if (isPlatformBrowser(this.platformId)) {
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        // Test the chatbot script locally first
        (function() {
          console.log('Loading chatbot.js from local file...');
          
          var script = document.createElement('script');
          // Use local chatbot.js file - served from public folder
          // The public folder is configured in angular.json to be served at root
          script.src = '/chatbot.js?id=chatbot_1763658073874';
          script.async = true;
          script.id = 'behindcontext-chatbot-loader';
          
          script.onload = function() {
            console.log('✅ chatbot.js loaded successfully');
            console.log('Window.BehindContextChatbot:', window.BehindContextChatbot);
            
            if (window.BehindContextChatbot) {
              console.log('Initializing chatbot with ID: chatbot_1763658073874');
              window.BehindContextChatbot.init({
                id: 'chatbot_1763658073874',
                position: 'bottom-right',
                theme: 'light'
              });
              console.log('✅ Chatbot initialized');
            } else {
              console.error('❌ BehindContextChatbot not found on window object');
            }
          };
          
          script.onerror = function(error) {
            console.error('❌ Failed to load local chatbot.js');
            console.error('Error:', error);
            console.log('Make sure:');
            console.log('1. chatbot.js exists in the public/ folder');
            console.log('2. Angular dev server is running');
            console.log('3. The file is accessible at http://localhost:4200/chatbot.js');
          };
          
          document.head.appendChild(script);
          console.log('Script tag added to head, src:', script.src);
        })();
      }, 100);
    }
  }

  startTyping() {
    // Start typing first part
    this.typeText(0, this.fullText1, (text) => {
      this.displayedText1 = text;
    }, () => {
      // After first part, wait then start second part
      setTimeout(() => {
        this.typeText(0, this.fullText2, (text) => {
          this.displayedText2 = text;
        }, () => {
          // After second part, wait then start third part
          setTimeout(() => {
            this.typeText(0, this.fullText3, (text) => {
              this.displayedText3 = text;
            }, () => {
              // Typing complete
              this.isTyping = false;
            });
          }, this.delayBetweenWords);
        });
      }, this.delayBetweenWords);
    });
  }

  private typeText(index: number, text: string, updateCallback: (text: string) => void, completeCallback: () => void) {
    if (index < text.length) {
      updateCallback(text.substring(0, index + 1));
      setTimeout(() => {
        this.typeText(index + 1, text, updateCallback, completeCallback);
      }, this.typingSpeed);
    } else {
      completeCallback();
    }
  }
}
