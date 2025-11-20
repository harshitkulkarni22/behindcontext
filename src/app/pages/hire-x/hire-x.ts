import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-hire-x',
  standalone: true,
  imports: [],
  templateUrl: './hire-x.html',
  styleUrl: './hire-x.scss'
})
export class HireXComponent {
  constructor(private router: Router) {}

  navigateToLogin() {
    this.router.navigate(['/login']);
  }
}
