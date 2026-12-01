import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ForgotPasswordService } from '../../core/auth/services/forgotpassword/forgotpassword.service';
import { ToastrService } from '../../core/services/ToastrService/toastr-service.service';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-forget-pass',
  styleUrl: './forget-pass.component.css',
  templateUrl: './forget-pass.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgetPassComponent {
  private readonly fb = inject(FormBuilder);
  private readonly forgotPasswordService = inject(ForgotPasswordService);
  private readonly toastr = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  currentStep = signal<1 | 2 | 3>(1);
  isLoading = signal<boolean>(false);
  isResending = signal<boolean>(false);
  errorMessage = signal<string>('');
  submittedEmail = signal<string>('');

  showNewPassword = signal<boolean>(false);
  showConfirmPassword = signal<boolean>(false);

  emailForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  codeForm = this.fb.nonNullable.group({
    resetCode: [
      '',
      [Validators.required, Validators.pattern(/^[0-9]{5,6}$/)],
    ],
  });

  resetForm = this.fb.nonNullable.group(
    {
      newPassword: [
        '',
        [
          Validators.required,
          Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).{6,}$/),
        ],
      ],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: this.passwordMatchValidator }
  );

  private passwordMatchValidator(
    control: AbstractControl
  ): ValidationErrors | null {
    const newPass = control.get('newPassword')?.value;
    const confirmPass = control.get('confirmPassword')?.value;
    return newPass && confirmPass && newPass !== confirmPass
      ? { passwordMismatch: true }
      : null;
  }

  submitEmail(): void {
    if (this.isLoading()) return;
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    const email = this.emailForm.getRawValue().email.trim();

    this.forgotPasswordService
      .forgotPass({ email })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.isLoading.set(false);
          if (res?.statusMsg === 'success') {
            this.submittedEmail.set(email);
            this.toastr.success(res.message || 'Reset code sent to your email', 'Success');
            this.currentStep.set(2);
          } else {
            this.errorMessage.set(res?.message || 'Unable to send reset code.');
          }
        },
        error: (err: { error?: { message?: string } }) => {
          this.isLoading.set(false);
          this.errorMessage.set(
            err?.error?.message ||
              'There is no user registered with this email address.'
          );
        },
      });
  }

  resendCode(): void {
    const email = this.submittedEmail();
    if (!email || this.isResending()) return;

    this.isResending.set(true);
    this.errorMessage.set('');

    this.forgotPasswordService
      .forgotPass({ email })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.isResending.set(false);
          if (res?.statusMsg === 'success') {
            this.toastr.success(res?.message || 'A new code has been sent!', 'Sent');
          } else {
            this.errorMessage.set(res?.message || 'Failed to resend code.');
          }
        },
        error: (err: { error?: { message?: string } }) => {
          this.isResending.set(false);
          this.errorMessage.set(err?.error?.message || 'Failed to resend code.');
        },
      });
  }

  submitCode(): void {
    if (this.isLoading()) return;
    if (this.codeForm.invalid) {
      this.codeForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    const resetCode = this.codeForm.getRawValue().resetCode.trim();

    this.forgotPasswordService
      .verifyResetCode({ resetCode })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.isLoading.set(false);
          if (res?.status === 'Success') {
            this.toastr.success('Code verified! Create your new password.', 'Verified');
            this.currentStep.set(3);
          } else {
            this.errorMessage.set('Reset code verification failed.');
          }
        },
        error: (err: { error?: { message?: string } }) => {
          this.isLoading.set(false);
          this.errorMessage.set(
            err?.error?.message || 'Reset code is invalid or has expired.'
          );
        },
      });
  }

  submitNewPassword(): void {
    if (this.isLoading()) return;
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    const payload = {
      email: this.submittedEmail(),
      newPassword: this.resetForm.getRawValue().newPassword,
    };

    this.forgotPasswordService
      .resetPassword(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.isLoading.set(false);
          if (res?.token) {
            this.toastr.success(
              'Password reset successfully! Please sign in with your new password.',
              'Success'
            );
            this.router.navigate(['/login']);
          } else {
            this.errorMessage.set('Failed to reset password. Please try again.');
          }
        },
        error: (err: { error?: { message?: string } }) => {
          this.isLoading.set(false);
          this.errorMessage.set(
            err?.error?.message || 'Failed to reset password. Please try again.'
          );
        },
      });
  }

  backToEmail(): void {
    this.errorMessage.set('');
    this.codeForm.reset();
    this.currentStep.set(1);
  }
}
