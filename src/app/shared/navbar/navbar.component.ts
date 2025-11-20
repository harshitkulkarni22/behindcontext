import { Component, HostListener, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
import { ContactModalComponent } from '../contact-modal/contact-modal.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, CommonModule, ContactModalComponent],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit {
  isProductsOpen = false;
  isAuthenticated = false;
  user: any = null;
  showContactModal = false;
  isScrolled = false;
  private closeTimeout: any = null;

  constructor(
    public authService: AuthService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit() {
    // Check initial scroll position
    this.checkScrollPosition();
    
    // Add direct scroll listener for better reliability
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', () => {
        this.updateScrollState();
      }, { passive: true });
    }
    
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
  }

  private checkScrollPosition() {
    if (typeof window !== 'undefined') {
      const scrollPosition = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
      this.isScrolled = scrollPosition > 20;
      this.cdr.detectChanges();
    }
  }

  toggleProducts() {
    this.isProductsOpen = !this.isProductsOpen;
  }

  openProducts() {
    if (this.closeTimeout) {
      clearTimeout(this.closeTimeout);
      this.closeTimeout = null;
    }
    this.isProductsOpen = true;
  }

  closeProducts() {
    // Add a delay to allow moving mouse to dropdown
    this.closeTimeout = setTimeout(() => {
      this.isProductsOpen = false;
    }, 200);
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.updateScrollState();
  }

  private updateScrollState() {
    this.ngZone.runOutsideAngular(() => {
      if (typeof window !== 'undefined') {
        const scrollPosition = window.scrollY || 
                              window.pageYOffset || 
                              document.documentElement.scrollTop || 
                              (document.body ? document.body.scrollTop : 0) || 
                              0;
        // Merge navbar into capsule when scrolled past 20px
        const newScrolledState = scrollPosition > 20;
        
        if (this.isScrolled !== newScrolledState) {
          this.ngZone.run(() => {
            this.isScrolled = newScrolledState;
            this.cdr.markForCheck();
            this.cdr.detectChanges();
          });
        }
      }
    });
  }

  openContactModal(): void {
    this.showContactModal = true;
  }

  closeContactModal(): void {
    this.showContactModal = false;
  }
}
