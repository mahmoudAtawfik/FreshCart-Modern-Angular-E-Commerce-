import { ChangeDetectionStrategy, Component, OnDestroy, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';

interface ContactFormData {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-contactus',
  styleUrl: './contactus.component.css',
  templateUrl: './contactus.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactusComponent implements OnDestroy {
  readonly isSubmitting = signal<boolean>(false);
  readonly isSubmitted = signal<boolean>(false);
  private submitTimer: ReturnType<typeof setTimeout> | null = null;

  readonly subjects = [
    'Order & Shipping Inquiry',
    'Returns & Refunds',
    'Account & Payment Support',
    'Product Question',
    'General Feedback',
  ];

  formData: ContactFormData = {
    fullName: '',
    email: '',
    subject: '',
    message: '',
  };

  onSubmit(form: NgForm): void {
    if (this.isSubmitting()) {
      return;
    }

    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.isSubmitted.set(false);

    this.submitTimer = setTimeout(() => {
      form.resetForm({
        fullName: '',
        email: '',
        subject: '',
        message: '',
      });
      this.isSubmitting.set(false);
      this.isSubmitted.set(true);
    }, 700);
  }

  dismissSuccess(): void {
    this.isSubmitted.set(false);
  }

  ngOnDestroy(): void {
    if (this.submitTimer) {
      clearTimeout(this.submitTimer);
    }
  }
}
