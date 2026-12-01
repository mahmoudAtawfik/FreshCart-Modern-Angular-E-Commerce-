import { isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UpdateMeService } from './service/update-me.service';
import { ToastrService } from '../../core/services/ToastrService/toastr-service.service';
import { SignInService } from '../../core/auth/services/signIn/sign-in.service';
import { WishlistService } from '../../core/services/wishlist/wishlist.service';
import { CartService } from '../../core/services/cart/cart.service';

@Component({
  selector: 'app-update-me',
  imports: [ReactiveFormsModule],
  templateUrl: './update-me.component.html',
  styleUrl: './update-me.component.css',
})
export class UpdateMeComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly updateMeService = inject(UpdateMeService);
  private readonly signInService = inject(SignInService);
  private readonly wishlistService = inject(WishlistService);
  private readonly cartService = inject(CartService);
  private readonly toastr = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');

  updateForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: [
      '',
      [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)],
    ],
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const savedUser = localStorage.getItem('userData');
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          this.updateForm.patchValue({
            name: parsed?.name || '',
            email: parsed?.email || '',
            phone: parsed?.phone || '',
          });
        } catch {
        }
      }
    }
  }

  onSubmit(): void {
    if (this.updateForm.invalid) {
      this.updateForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    const payload = this.updateForm.getRawValue();
    this.updateMeService.updateMe(payload).subscribe({
      next: (res) => {
        this.isLoading.set(false);

        if (res?.message === 'success') {
          this.toastr.success(
            'Profile updated! Please sign in again with your new details.',
            'Success'
          );

          if (isPlatformBrowser(this.platformId)) {
            localStorage.removeItem('userToken');
            localStorage.removeItem('userData');
          }

          this.signInService.isLoggedIn.set(false);
          this.wishlistService.wishlistIds.set([]);
          this.cartService.cartData.set(null);

          this.router.navigate(['/login']);
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(
          err?.error?.errors?.msg ||
            err?.error?.message ||
            'Failed to update profile. Please try again.'
        );
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/home']);
  }
}
