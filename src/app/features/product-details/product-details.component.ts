import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { ProductsService } from '../../core/services/products/products.service';
import { CartService } from '../../core/services/cart/cart.service';
import { WishlistService } from '../../core/services/wishlist/wishlist.service';
import { ToastrService } from '../../core/services/ToastrService/toastr-service.service';
import { Iproducts } from '../../core/models/iproducts';
import { ShippingReturnsComponent } from './components/shipping-returns/shipping-returns.component';
import { ReviewsService } from '../../core/auth/services/reviews/reviews.service';
import { ProductReviewsComponent } from './components/product-reviews/product-reviews.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-product-details',
  imports: [RouterLink, DecimalPipe, ShippingReturnsComponent, ProductReviewsComponent, ProductCardComponent],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailsComponent implements OnInit {
  readonly reviewsService = inject(ReviewsService);
  private readonly productsService = inject(ProductsService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly cartService = inject(CartService);
  private readonly wishlistService = inject(WishlistService);
  private readonly toastr = inject(ToastrService);
  private readonly destroyRef = inject(DestroyRef);

  relatedProducts = signal<Iproducts[]>([]);
  product = signal<Iproducts | null>(null);
  selectedImage = signal<string>('');
  selectedQuantity = signal<number>(1);
  activeTab = signal<'details' | 'reviews' | 'shipping'>('details');
  isLoading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  readonly stars = [1, 2, 3, 4, 5];

  isAddingToCart = signal<boolean>(false);
  isBuyingNow = signal<boolean>(false);
  isTogglingWishlist = signal<boolean>(false);

  isInWishlist = computed(() => {
    const id = this.product()?._id;
    return id ? this.wishlistService.wishlistIds().includes(id) : false;
  });

  galleryImages = computed(() => {
    const prod = this.product();
    if (!prod) return [];
    const allImages = [prod.imageCover, ...(prod.images || [])];
    return Array.from(new Set(allImages));
  });

  unitPrice = computed(() => {
    const prod = this.product();
    if (!prod) return 0;
    return prod.priceAfterDiscount ?? prod.price;
  });

  totalPrice = computed(() => {
    return this.unitPrice() * this.selectedQuantity();
  });

  ngOnInit(): void {
    this.activatedRoute.paramMap
      .pipe(
        map((params) => params.get('id') ?? ''),
        tap(() => {
          this.isLoading.set(true);
          this.hasError.set(false);
          this.product.set(null);
          this.relatedProducts.set([]);
          this.selectedQuantity.set(1);
          this.activeTab.set('details');
          this.reviewsService.reviews.set([]);
        }),
        switchMap((productId) => {
          if (!productId) {
            this.hasError.set(true);
            return of(null);
          }
          return this.productsService.getSpecificProduct(productId).pipe(
            catchError(() => {
              this.hasError.set(true);
              return of(null);
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((res: { data?: Iproducts } | Iproducts | null) => {
        this.isLoading.set(false);
        if (!res) return;

        const productData = ('data' in res && res.data ? res.data : res) as Iproducts;
        if (!productData?._id) {
          this.hasError.set(true);
          return;
        }

        this.product.set(productData);
        this.selectedImage.set(productData.imageCover || productData.images?.[0] || '');
        this.loadRelatedProducts(productData);
      });
  }

  retryLoad(): void {
    const id = this.activatedRoute.snapshot.paramMap.get('id');
    if (!id) return;

    this.isLoading.set(true);
    this.hasError.set(false);
    this.productsService
      .getSpecificProduct(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: { data?: Iproducts } | Iproducts) => {
          this.isLoading.set(false);
          const productData = ('data' in res && res.data ? res.data : res) as Iproducts;
          this.product.set(productData);
          this.selectedImage.set(productData.imageCover || productData.images?.[0] || '');
          this.loadRelatedProducts(productData);
        },
        error: () => {
          this.isLoading.set(false);
          this.hasError.set(true);
        },
      });
  }

  selectImage(imgUrl: string): void {
    this.selectedImage.set(imgUrl);
  }

  incrementQuantity(): void {
    const maxQty = this.product()?.quantity ?? 1;
    if (this.selectedQuantity() < maxQty) {
      this.selectedQuantity.update((q) => q + 1);
    }
  }

  decrementQuantity(): void {
    if (this.selectedQuantity() > 1) {
      this.selectedQuantity.update((q) => q - 1);
    }
  }

  setActiveTab(tab: 'details' | 'reviews' | 'shipping'): void {
    this.activeTab.set(tab);
  }

  addToCart(): void {
    const prod = this.product();
    if (!prod || prod.quantity === 0 || this.isAddingToCart()) return;

    this.isAddingToCart.set(true);
    const qty = this.selectedQuantity();

    this.cartService
      .addProductToCart(prod._id)
      .pipe(
        switchMap((res) => {
          if (qty <= 1) return of({ updated: true, qty });

          const existingItem = res?.data?.products?.find(
            (item) => (item.product?._id || (item.product as unknown as string)) === prod._id
          );
          const finalCount = (existingItem?.count ?? 1) + (qty - 1);

          return this.cartService.updateCartProductQuantity(prod._id, finalCount).pipe(
            map(() => ({ updated: true, qty })),
            catchError(() => of({ updated: false, qty }))
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ updated }) => {
          this.isAddingToCart.set(false);
          if (updated) {
            this.toastr.success(
              qty > 1 ? `Added ${qty} items to your cart` : 'Product added to your cart',
              'Cart'
            );
          } else {
            this.toastr.error('Added 1 item, but failed to update requested quantity.', 'Cart');
          }
        },
        error: (err: { error?: { message?: string } }) => {
          this.isAddingToCart.set(false);
          this.toastr.error(err?.error?.message || 'Please sign in first', 'Error');
        },
      });
  }

  buyNow(): void {
    const prod = this.product();
    if (!prod || prod.quantity === 0 || this.isBuyingNow()) return;

    this.isBuyingNow.set(true);
    const qty = this.selectedQuantity();

    this.cartService
      .addProductToCart(prod._id)
      .pipe(
        switchMap((res) => {
          if (qty <= 1) return of(true);

          const existingItem = res?.data?.products?.find(
            (item) => (item.product?._id || (item.product as unknown as string)) === prod._id
          );
          const finalCount = (existingItem?.count ?? 1) + (qty - 1);

          return this.cartService.updateCartProductQuantity(prod._id, finalCount).pipe(
            map(() => true),
            catchError(() => of(false))
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (ok) => {
          this.isBuyingNow.set(false);
          if (ok) {
            this.router.navigate(['/checkout']);
          } else {
            this.toastr.error('Added item, but failed to set selected quantity.', 'Error');
          }
        },
        error: (err: { error?: { message?: string } }) => {
          this.isBuyingNow.set(false);
          this.toastr.error(err?.error?.message || 'Please sign in first', 'Error');
        },
      });
  }

  toggleWishlist(): void {
    const prod = this.product();
    if (!prod || this.isTogglingWishlist()) return;

    this.isTogglingWishlist.set(true);

    if (this.isInWishlist()) {
      this.wishlistService
        .removeProductFromWishlist(prod._id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.isTogglingWishlist.set(false);
            this.toastr.success('Removed from your wishlist', 'Wishlist');
          },
          error: () => {
            this.isTogglingWishlist.set(false);
            this.toastr.error('Failed to update wishlist', 'Error');
          },
        });
    } else {
      this.wishlistService
        .addProductToWishList(prod._id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.isTogglingWishlist.set(false);
            this.toastr.success('Added to your wishlist', 'Wishlist');
          },
          error: (err: { error?: { message?: string } }) => {
            this.isTogglingWishlist.set(false);
            this.toastr.error(err?.error?.message || 'Please sign in first', 'Error');
          },
        });
    }
  }

  async shareProduct(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;

    const prod = this.product();
    const shareUrl = window.location.href;
    const shareTitle = prod?.title ?? 'FreshCart Product';

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: `Check out ${shareTitle} on FreshCart!`,
          url: shareUrl,
        });
      } catch {
        // User cancelled share dialog
      }
    } else if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        this.toastr.success('Product link copied to clipboard!', 'Shared');
      } catch {
        this.toastr.error('Could not copy product link.', 'Error');
      }
    }
  }

  private loadRelatedProducts(currentProduct: Iproducts): void {
    const categoryId = currentProduct.category?._id;
    if (!categoryId) {
      this.relatedProducts.set([]);
      return;
    }

    this.productsService
      .getAllProduct({ 'category[in]': [categoryId], limit: 20 })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: { data?: Iproducts[] }) => {
          const allList: Iproducts[] = Array.isArray(res?.data) ? res.data : [];
          const filtered = allList.filter((item) => item._id !== currentProduct._id);

          for (let i = filtered.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
          }

          this.relatedProducts.set(filtered.slice(0, 5));
        },
        error: () => {
          this.relatedProducts.set([]);
        },
      });
  }
}
