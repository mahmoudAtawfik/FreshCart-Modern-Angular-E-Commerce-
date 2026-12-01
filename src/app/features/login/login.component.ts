import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, PLATFORM_ID, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { SignInService } from '../../core/auth/services/signIn/sign-in.service';
import { IAuthResponse } from './interface/iauth-response';
import { ToastrService } from '../../core/services/ToastrService/toastr-service.service';
import { WishlistService } from '../../core/services/wishlist/wishlist.service';
import { CartService } from '../../core/services/cart/cart.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly signInService = inject(SignInService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly toastr = inject(ToastrService);
  private readonly cartService = inject(CartService);
  private readonly wishlistService = inject(WishlistService);
  private readonly destroyRef = inject(DestroyRef);

  readonly myName = this.signInService.myName;
  isLoading = signal<boolean>(false);
  apiError = signal<string>('');
  showPassword = signal<boolean>(false);

  loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [false],
  });

  togglePasswordVisibility(): void {
    this.showPassword.update((prev) => !prev);
  }

  login(): void {
    if (this.isLoading()) return;
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.apiError.set('');

    const { email, password } = this.loginForm.getRawValue();

    this.signInService
      .signIn({ email: email.trim(), password })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: IAuthResponse) => {
          this.isLoading.set(false);

          if (res?.message === 'success') {
            if (isPlatformBrowser(this.platformId)) {
              localStorage.setItem('userToken', res.token);
              localStorage.setItem('userData', JSON.stringify(res.user));
              this.signInService.isLoggedIn.set(true);
              this.signInService.myName.set(res.user.name);
            }
            this.toastr.success(`Welcome in FreshCart : ${res.user.name}`);
            this.wishlistService
              .getWishlist()
              .pipe(catchError(() => of(null)), takeUntilDestroyed(this.destroyRef))
              .subscribe();
            this.cartService
              .getLoggedUserCart()
              .pipe(catchError(() => of(null)), takeUntilDestroyed(this.destroyRef))
              .subscribe();
            this.router.navigate(['/home']);
          }
        },
        error: (err: { error?: { message?: string } }) => {
          this.isLoading.set(false);
          this.apiError.set(err?.error?.message || 'Invalid email or password. Please try again.');
        },
      });
  }
}
