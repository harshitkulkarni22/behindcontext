import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-company',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './company.component.html',
  styleUrls: ['./company.component.scss']
})
export class CompanyComponent {
  constructor(private router: Router) {}

  scrollToContact(): void {
    // Navigate to home page where contact button is available
    this.router.navigate(['/']);
    // Small delay to ensure navigation completes, then trigger contact
    setTimeout(() => {
      const contactBtn = document.querySelector('.contact-btn') as HTMLElement;
      if (contactBtn) {
        contactBtn.click();
      }
    }, 300);
  }
}

