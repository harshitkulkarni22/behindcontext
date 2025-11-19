import { Component, HostListener, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ThemeService, Theme } from '../../services/theme.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit {
  isProductsOpen = false;
  isAuthenticated = false;
  user: any = null;
  currentTheme: Theme = 'dark';

  constructor(
    public authService: AuthService,
    private themeService: ThemeService
  ) {}

  ngOnInit() {
    // Check initial authentication state
    this.isAuthenticated = this.authService.isAuthenticated();
    
    // Subscribe to auth state changes
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
      this.isAuthenticated = !!user || this.authService.isAuthenticated();
    });
    
    // Also check if we have a token but no user loaded
    if (this.isAuthenticated && !this.user) {
      this.authService.loadUser().catch(() => {
        this.isAuthenticated = false;
      });
    }
    
    // Subscribe to theme changes
    this.themeService.currentTheme$.subscribe(theme => {
      this.currentTheme = theme;
    });
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleProducts() {
    this.isProductsOpen = !this.isProductsOpen;
  }

  closeProducts() {
    this.isProductsOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.products-menu')) {
      this.closeProducts();
    }
  }
}
