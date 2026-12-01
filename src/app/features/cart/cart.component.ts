import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart/cart.service';
import { ToastrService } from '../../core/services/ToastrService/toastr-service.service';

@Component({
  selector: 'app-cart',
  imports: [RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartComponent implements OnInit {
  readonly cartService = inject(CartService);
  private readonly toastr = inject(ToastrService);
  private readonly destroyRef = inject(DestroyRef);

  isLoading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  isClearing = signal<boolean>(false);
  updatingIds = signal<Set<string>>(new Set());
  readonly skeletonItems = [1, 2, 3];

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.isLoading.set(true);
    this.hasError.set(false);
    this.cartService
      .getLoggedUserCart()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.isLoading.set(false),
        error: () => {
          this.isLoading.set(false);
          this.hasError.set(true);
        },
      });
  }

  isUpdating(productId: string): boolean {
    return this.updatingIds().has(productId);
  }

  private setItemUpdating(productId: string, active: boolean): void {
    this.updatingIds.update((prev) => {
      const next = new Set(prev);
      if (active) {
        next.add(productId);
      } else {
        next.delete(productId);
      }
      return next;
    });
  }

  updateCount(productId: string, newCount: number): void {
    if (newCount < 1 || this.isUpdating(productId)) return;

    this.setItemUpdating(productId, true);
    this.cartService
      .updateCartProductQuantity(productId, newCount)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.setItemUpdating(productId, false);
          this.toastr.success('Quantity updated successfully', 'Success');
        },
        error: () => {
          this.setItemUpdating(productId, false);
        },
      });
  }

  removeItem(productId: string): void {
    if (this.isUpdating(productId)) return;

    this.setItemUpdating(productId, true);
    this.cartService
      .removeSpecificCart(productId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.setItemUpdating(productId, false);
          this.toastr.success('Product removed from cart', 'Success');
        },
        error: () => {
          this.setItemUpdating(productId, false);
        },
      });
  }

  clearCart(): void {
    if (this.isClearing()) return;

    this.isClearing.set(true);
    this.cartService
      .clearUserCart()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.isClearing.set(false);
          this.toastr.success('Your cart has been cleared', 'Success');
        },
        error: () => {
          this.isClearing.set(false);
        },
      });
  }
}
