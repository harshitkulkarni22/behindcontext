import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-contact-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './contact-modal.component.html',
  styleUrls: ['./contact-modal.component.scss']
})
export class ContactModalComponent {
  @Output() close = new EventEmitter<void>();
  
  name: string = '';
  email: string = '';
  description: string = '';
  isSubmitting = false;
  submitSuccess = false;
  submitError: string | null = null;

  constructor(private http: HttpClient) {}

  closeModal(): void {
    this.close.emit();
  }

  onSubmit(): void {
    if (!this.name.trim() || !this.email.trim() || !this.description.trim()) {
      this.submitError = 'Please fill in all fields';
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      this.submitError = 'Please enter a valid email address';
      return;
    }

    this.isSubmitting = true;
    this.submitError = null;

    this.http.post('http://localhost:8000/api/contact', {
      name: this.name.trim(),
      email: this.email.trim(),
      description: this.description.trim()
    }).subscribe({
      next: () => {
        this.submitSuccess = true;
        this.isSubmitting = false;
        // Reset form after 2 seconds
        setTimeout(() => {
          this.resetForm();
          this.closeModal();
        }, 2000);
      },
      error: (error) => {
        this.isSubmitting = false;
        this.submitError = error.error?.detail || error.message || 'Failed to send message. Please try again.';
      }
    });
  }

  resetForm(): void {
    this.name = '';
    this.email = '';
    this.description = '';
    this.submitSuccess = false;
    this.submitError = null;
  }
}


