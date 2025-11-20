import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './pricing.component.html',
  styleUrls: ['./pricing.component.scss']
})
export class PricingComponent {
  plans = [
    {
      name: 'Starter',
      price: '₹3,999',
      period: '/month',
      description: 'Perfect for small teams getting started with AI resume screening',
      features: [
        'Up to 100 resumes per month',
        'Basic job description matching',
        'Email support',
        'Standard analysis reports',
        '1 user account'
      ],
      popular: false,
      cta: 'Get Started'
    },
    {
      name: 'Professional',
      price: '₹12,499',
      period: '/month',
      description: 'Ideal for growing companies with higher hiring volumes',
      features: [
        'Up to 500 resumes per month',
        'Advanced keyword matching',
        'Priority email support',
        'Detailed analysis with skill graphs',
        'Candidate comparison tools',
        '5 user accounts',
        'Export results (CSV, JSON)'
      ],
      popular: true,
      cta: 'Get Started'
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      description: 'For large organizations with custom requirements',
      features: [
        'Unlimited resumes',
        'Custom AI model training',
        'Dedicated account manager',
        'API access',
        'Advanced analytics dashboard',
        'Unlimited user accounts',
        'Custom integrations',
        'SLA guarantee',
        'On-premise deployment option'
      ],
      popular: false,
      cta: 'Contact Sales'
    }
  ];

  navigateToLogin() {
    window.location.href = '/login';
  }
}

