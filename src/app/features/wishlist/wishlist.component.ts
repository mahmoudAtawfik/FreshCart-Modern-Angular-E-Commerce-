import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../core/services/wishlist/wishlist.service';
import { ToastrService } from '../../core/services/ToastrService/toastr-service.service';
import { Daum, Iaddwishlist, Iwishlist } from '../../core/models/iwishlist';
import { CartService } from '../../core/services/cart/cart.service';

@Component({
  selector: 'app-wishlist',
  imports: [RouterLink],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WishlistComponent implements OnInit {
  private readonly wishlistService = inject(WishlistService);
  private readonly toastr = inject(ToastrService);
  private readonly cartService = inject(CartService);
  private readonly destroyRef = inject(DestroyRef);

  wishlistItems = signal<Daum[]>([]);
  isLoading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  pendingIds = signal<Set<string>>(new Set());
  readonly skeletonItems = [1, 2, 3, 4, 5];

  ngOnInit(): void {
    this.loadWishlist();
  }

  isItemPending(productId: string): boolean {
    return this.pendingIds().has(productId);
  }

  private setItemPending(productId: string, active: boolean): void {
    this.pendingIds.update((prev) => {
      const next = new Set(prev);
      if (active) {
        next.add(productId);
      } else {
        next.delete(productId);
      }
      return next;
    });
  }

  loadWishlist(): void {
    this.isLoading.set(true);
    this.hasError.set(false);
    this.wishlistService
      .getWishlist()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: Iwishlist) => {
          this.wishlistItems.set(res.data || []);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.hasError.set(true);
        },
      });
  }

  removeFromWishlist(productId: string): void {
    if (this.isItemPending(productId)) return;

    this.setItemPending(productId, true);
    this.wishlistService
      .removeProductFromWishlist(productId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: Iaddwishlist) => {
          this.setItemPending(productId, false);
          this.wishlistItems.update((items) =>
            items.filter((item) => item._id !== productId && item.id !== productId)
          );
          this.toastr.success(res?.message || 'Removed from your wishlist', 'Success');
        },
        error: () => {
          this.setItemPending(productId, false);
        },
      });
  }

  addToCart(productId: string): void {
    if (this.isItemPending(productId)) return;

    this.setItemPending(productId, true);
    this.cartService
      .addProductToCart(productId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.setItemPending(productId, false);
          if (res?.status === 'success') {
            this.toastr.success('Product added to your cart', 'Success');
          }
        },
        error: () => {
          this.setItemPending(productId, false);
        },
      });
  }
}
