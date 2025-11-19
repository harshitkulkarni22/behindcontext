import { Component, HostListener } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent {
  isProductsOpen = false;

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
