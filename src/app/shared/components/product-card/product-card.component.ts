import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Iproducts } from '../../../core/models/iproducts';
import { WishlistService } from '../../../core/services/wishlist/wishlist.service';
import { ToastrService } from '../../../core/services/ToastrService/toastr-service.service';
import { Iaddwishlist } from '../../../core/models/iwishlist';
import { Icart } from '../../../core/models/icart';
import { CartService } from '../../../core/services/cart/cart.service';

export type CardViewMode = 'grid' | 'list';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCardComponent {
  product = input<Iproducts>();
  viewMode = input<CardViewMode>('grid');

  private readonly wishlistService = inject(WishlistService);
  private readonly toastr = inject(ToastrService);
  private readonly cartService = inject(CartService);
  private readonly destroyRef = inject(DestroyRef);

  readonly wishlistIds = this.wishlistService.wishlistIds;
  readonly isAddingToCart = signal<boolean>(false);
  readonly isTogglingWishlist = signal<boolean>(false);
  readonly stars = [1, 2, 3, 4, 5];

  productId = computed(() => this.product()?._id || this.product()?.id || '');

  isInWishlist = computed(() => {
    const id = this.productId();
    return id ? this.wishlistIds().includes(id) : false;
  });

  discountPercentage = computed(() => {
    const p = this.product();
    if (p?.price && p?.priceAfterDiscount && p.priceAfterDiscount < p.price) {
      return Math.round(((p.price - p.priceAfterDiscount) / p.price) * 100);
    }
    return 0;
  });

  cardContainerClasses = computed(() =>
    this.viewMode() === 'list'
      ? 'group relative bg-white border border-gray-100 rounded-2xl p-4 shadow-xs hover:border-main/40 hover:shadow-lg transition-all duration-300 flex flex-col sm:flex-row items-center gap-4'
      : 'group relative bg-white border border-gray-100 rounded-2xl p-4 shadow-xs hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 flex flex-col justify-between'
  );

  imageBoxClasses = computed(() =>
    this.viewMode() === 'list'
      ? 'relative w-full sm:w-40 h-40 flex items-center justify-center overflow-hidden rounded-xl bg-gray-50/60 shrink-0'
      : 'relative w-full h-56 flex items-center justify-center overflow-hidden rounded-xl bg-gray-50/50'
  );

  toggleWishlist(productId: string, event?: Event): void {
    event?.stopPropagation();
    if (!productId || this.isTogglingWishlist()) return;

    this.isTogglingWishlist.set(true);

    if (this.isInWishlist()) {
      this.wishlistService
        .removeProductFromWishlist(productId)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (res: Iaddwishlist) => {
            this.isTogglingWishlist.set(false);
            this.toastr.success(res?.message || 'Removed from wishlist', 'Success');
          },
          error: (err: { error?: { message?: string } }) => {
            this.isTogglingWishlist.set(false);
            this.toastr.error(err?.error?.message || 'Failed to remove from wishlist', 'Error');
          },
        });
    } else {
      this.wishlistService
        .addProductToWishList(productId)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (res: Iaddwishlist) => {
            this.isTogglingWishlist.set(false);
            if (res?.status === 'success') {
              this.toastr.success(
                res?.message || 'Product added successfully to your wishlist',
                'Success'
              );
            }
          },
          error: (err: { error?: { message?: string } }) => {
            this.isTogglingWishlist.set(false);
            this.toastr.error(err?.error?.message || 'Failed to add product to wishlist', 'Error');
          },
        });
    }
  }

  addToCart(productId: string, event?: Event): void {
    event?.stopPropagation();
    if (!productId || this.isAddingToCart() || this.product()?.quantity === 0) return;

    this.isAddingToCart.set(true);
    this.cartService
      .addProductToCart(productId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: Icart & { message?: string }) => {
          this.isAddingToCart.set(false);
          if (res?.status === 'success') {
            this.toastr.success(res?.message || 'Product added to your cart', 'Success');
          }
        },
        error: (err: { error?: { message?: string } }) => {
          this.isAddingToCart.set(false);
          this.toastr.error(err?.error?.message || 'Failed to add product to cart', 'Error');
        },
      });
  }
}