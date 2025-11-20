import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-info',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './product-info.html',
  styleUrls: ['./product-info.scss']
})
export class ProductInfoComponent {
  requestEarlyAccess() {
    // Navigate to login or show early access form
    window.location.href = '/login';
  }
}
