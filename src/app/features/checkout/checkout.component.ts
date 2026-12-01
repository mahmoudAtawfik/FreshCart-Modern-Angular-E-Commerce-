import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { CartService } from '../../core/services/cart/cart.service';
import { OrdersService } from '../../core/services/orders/orders.service';
import { ToastrService } from '../../core/services/ToastrService/toastr-service.service';
import { IAddress } from '../../core/models/iaddress';
import { AddressesService } from '../../core/auth/services/addresses/addresses.service';

function nonWhitespaceValidator(control: AbstractControl<string>): ValidationErrors | null {
  return control.value && control.value.trim().length === 0 ? { whitespace: true } : null;
}

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly cartService = inject(CartService);
  readonly addressesService = inject(AddressesService);
  private readonly ordersService = inject(OrdersService);
  private readonly toastr = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  isSubmitting = signal<boolean>(false);
  paymentMethod = signal<'cash' | 'online'>('cash');
  selectedAddressId = signal<string | 'custom' | null>(null);

  shippingForm = this.fb.nonNullable.group({
    city: ['', [Validators.required, Validators.minLength(2), nonWhitespaceValidator]],
    details: ['', [Validators.required, Validators.minLength(5), nonWhitespaceValidator]],
    phone: [
      '',
      [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)],
    ],
  });

  ngOnInit(): void {
    const method = this.route.snapshot.queryParamMap.get('method');
    if (method === 'online' || method === 'cash') {
      this.paymentMethod.set(method);
    }

    if (!this.cartService.cartData()) {
      this.cartService
        .getLoggedUserCart()
        .pipe(catchError(() => of(null)), takeUntilDestroyed(this.destroyRef))
        .subscribe();
    }

    this.addressesService
      .getLoggedUserAddresses()
      .pipe(catchError(() => of(null)), takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  onSelectAddress(addr: IAddress): void {
    this.selectedAddressId.set(addr._id);
    this.shippingForm.patchValue({
      city: addr.city,
      details: addr.details,
      phone: addr.phone,
    });
  }

  onUseDifferentAddress(): void {
    this.selectedAddressId.set('custom');
    this.shippingForm.reset({
      city: '',
      details: '',
      phone: '',
    });
  }

  selectPaymentMethod(method: 'cash' | 'online'): void {
    this.paymentMethod.set(method);
  }

  placeOrder(): void {
    if (this.isSubmitting()) return;

    if (this.shippingForm.invalid) {
      this.shippingForm.markAllAsTouched();
      return;
    }

    const cartId = this.cartService.cartData()?.cartId;
    if (!cartId) {
      this.toastr.error('Your cart is empty or invalid.', 'Error');
      return;
    }

    this.isSubmitting.set(true);
    const raw = this.shippingForm.getRawValue();
    const payload = {
      shippingAddress: {
        city: raw.city.trim(),
        details: raw.details.trim(),
        phone: raw.phone.trim(),
      },
    };

    if (this.paymentMethod() === 'cash') {
      this.ordersService
        .createCashOrder(cartId, payload)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (res) => {
            this.isSubmitting.set(false);
            if (res?.status === 'success') {
              this.toastr.success('Order placed successfully!', 'Success');
              this.router.navigate(['/allorders']);
            } else {
              this.toastr.error('Failed to place order. Please try again.', 'Error');
            }
          },
          error: (err: { error?: { message?: string } }) => {
            this.isSubmitting.set(false);
            this.toastr.error(
              err?.error?.message || 'Failed to place order. Please try again.',
              'Error'
            );
          },
        });
    } else if (this.paymentMethod() === 'online') {
      this.ordersService
        .createVisaOrder(cartId, payload)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (res) => {
            this.isSubmitting.set(false);
            if (res?.status === 'success' && res.session?.url) {
              if (isPlatformBrowser(this.platformId)) {
                window.location.assign(res.session.url);
              }
            } else {
              this.toastr.error('Payment session failed. Please try again.', 'Error');
            }
          },
          error: (err: { error?: { message?: string } }) => {
            this.isSubmitting.set(false);
            this.toastr.error(
              err?.error?.message || 'Failed to initiate online payment.',
              'Error'
            );
          },
        });
    }
  }
}
