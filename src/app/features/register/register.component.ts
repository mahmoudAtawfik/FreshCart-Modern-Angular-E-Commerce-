import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SignUpService } from '../../core/auth/services/signUp/sign-up.service';
import { ToastrService } from '../../core/services/ToastrService/toastr-service.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly signUpService = inject(SignUpService);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);
  private readonly destroyRef = inject(DestroyRef);

  isLoading = signal<boolean>(false);
  apiError = signal<string>('');

  registerForm = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30)]],
      email: ['', [Validators.required, Validators.email]],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d\s]).{8,}$/),
        ],
      ],
      rePassword: ['', [Validators.required]],
      phone: ['', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)]],
      terms: [false, [Validators.requiredTrue]],
    },
    { validators: this.passwordMatchValidator }
  );

  readonly passwordValue = toSignal(this.registerForm.controls.password.valueChanges, {
    initialValue: '',
  });

  passwordStrength = computed(() => {
    const pwd = this.passwordValue();
    if (!pwd) return { label: 'Weak', width: 'w-0', color: 'bg-gray-200', text: 'text-gray-500' };

    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^A-Za-z\d\s]/.test(pwd)) score++;

    if (score <= 1) {
      return { label: 'Weak', width: 'w-1/4', color: 'bg-red-500', text: 'text-red-500' };
    } else if (score <= 3) {
      return { label: 'Medium', width: 'w-2/3', color: 'bg-amber-500', text: 'text-amber-600' };
    } else {
      return { label: 'Strong', width: 'w-full', color: 'bg-main', text: 'text-main' };
    }
  });

  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const rePassword = control.get('rePassword')?.value;
    return password === rePassword ? null : { mismatch: true };
  }

  register(): void {
    if (this.isLoading()) return;
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.apiError.set('');

    const { terms: _terms, ...userData } = this.registerForm.getRawValue();

    this.signUpService
      .signUp(userData)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.isLoading.set(false);
          if (res?.message === 'success') {
            this.toastr.success('Account created successfully! Please sign in.', 'Success');
            this.router.navigate(['/login']);
          }
        },
        error: (err: { error?: { message?: string } }) => {
          this.isLoading.set(false);
          this.apiError.set(err?.error?.message || 'Registration failed. Please try again.');
        },
      });
  }
}
