import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { UpdateMeService } from '../../../../core/auth/services/updateMe/update-me.service';
import { ToastrService } from '../../../../core/services/ToastrService/toastr-service.service';
import { SignInService } from '../../../../core/auth/services/signIn/sign-in.service';
import { CartService } from '../../../../core/services/cart/cart.service';
import { WishlistService } from '../../../../core/services/wishlist/wishlist.service';
import { decodeJwtPayload } from '../../../../core/utils/jwt.util';

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly updateMeService = inject(UpdateMeService);
  private readonly signInService = inject(SignInService);
  private readonly cartService = inject(CartService);
  private readonly wishlistService = inject(WishlistService);
  private readonly toastr = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  userId = signal<string>('-');
  userRole = signal<string>('User');

  isUpdatingProfile = signal<boolean>(false);
  isUpdatingPassword = signal<boolean>(false);

  showCurrentPass = signal<boolean>(false);
  showNewPass = signal<boolean>(false);
  showConfirmPass = signal<boolean>(false);

  profileForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: [
      '',
      [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)],
    ],
  });

  passwordForm = this.fb.nonNullable.group(
    {
      currentPassword: ['', [Validators.required]],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(6),
        ],
      ],
      rePassword: ['', [Validators.required]],
    },
    { validators: this.passwordMatchValidator }
  );

  ngOnInit(): void {
    this.loadUserInfo();
  }

  private loadUserInfo(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const savedUser = localStorage.getItem('userData');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser) as { name?: string; email?: string; phone?: string; role?: string };
        this.profileForm.patchValue({
          name: parsed?.name || '',
          email: parsed?.email || '',
          phone: parsed?.phone || '',
        });
        if (parsed?.role) this.userRole.set(parsed.role);
      } catch {
        // Ignore invalid local storage JSON
      }
    }

    const token = localStorage.getItem('userToken');
    const payload = decodeJwtPayload(token);
    if (payload) {
      if (payload.id) this.userId.set(payload.id);
      if (payload.role) this.userRole.set(payload.role);
      if (payload.name && !this.profileForm.controls.name.value) {
        this.profileForm.controls.name.setValue(payload.name);
      }
    }
  }

  private passwordMatchValidator(
    control: AbstractControl
  ): ValidationErrors | null {
    const pass = control.get('password')?.value;
    const rePass = control.get('rePassword')?.value;
    return pass && rePass && pass !== rePass
      ? { passwordMismatch: true }
      : null;
  }

  onSaveProfile(): void {
    if (this.isUpdatingProfile()) return;
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isUpdatingProfile.set(true);
    const payload = this.profileForm.getRawValue();

    this.updateMeService
      .updateLoggeduserdata(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.isUpdatingProfile.set(false);
          if (res?.message === 'success') {
            if (isPlatformBrowser(this.platformId) && res?.user) {
              localStorage.setItem('userData', JSON.stringify(res.user));
            }
            if (res?.user?.name) {
              this.signInService.myName.set(res.user.name);
            }
            this.toastr.success('Profile information updated successfully!', 'Success');
          } else {
            this.toastr.error(res?.message || 'Failed to update profile.', 'Error');
          }
        },
        error: (err: { error?: { errors?: { msg?: string } | { msg?: string }[]; message?: string } }) => {
          this.isUpdatingProfile.set(false);
          const errors = err?.error?.errors;
          const errMsg = Array.isArray(errors) ? errors[0]?.msg : errors?.msg;
          this.toastr.error(
            errMsg || err?.error?.message || 'Failed to update profile.',
            'Error'
          );
        },
      });
  }

  onChangePassword(): void {
    if (this.isUpdatingPassword()) return;
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.isUpdatingPassword.set(true);
    const payload = this.passwordForm.getRawValue();

    this.updateMeService
      .updateLoggeduserpassword(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.isUpdatingPassword.set(false);
          if (res?.message === 'success') {
            this.toastr.success(
              'Password changed! Please sign in again with your new password.',
              'Success'
            );
            this.logoutAndRedirect();
          } else {
            this.toastr.error(res?.message || 'Failed to update password.', 'Error');
          }
        },
        error: (err: { error?: { errors?: { msg?: string } | { msg?: string }[]; message?: string } }) => {
          this.isUpdatingPassword.set(false);
          const errors = err?.error?.errors;
          const errMsg = Array.isArray(errors) ? errors[0]?.msg : errors?.msg;
          this.toastr.error(
            errMsg || err?.error?.message || 'Current password is incorrect or update failed.',
            'Error'
          );
        },
      });
  }

  private logoutAndRedirect(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('userToken');
      localStorage.removeItem('userData');
    }
    this.signInService.isLoggedIn.set(false);
    this.signInService.myName.set('');
    this.wishlistService.wishlistIds.set([]);
    this.cartService.cartData.set(null);
    this.router.navigate(['/login']);
  }
}
