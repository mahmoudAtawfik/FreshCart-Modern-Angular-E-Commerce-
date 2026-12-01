import { isPlatformBrowser } from '@angular/common';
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
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { catchError, of } from 'rxjs';
import { SignInService } from '../../core/auth/services/signIn/sign-in.service';
import { WishlistService } from '../../core/services/wishlist/wishlist.service';
import { CartService } from '../../core/services/cart/cart.service';
import { decodeJwtPayload, isJwtTokenValid } from '../../core/utils/jwt.util';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, ReactiveFormsModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly signInService = inject(SignInService);
  private readonly wishlistService = inject(WishlistService);

  readonly cartService = inject(CartService);

  searchControl = new FormControl('', { nonNullable: true });

  isLoggedIn = this.signInService.isLoggedIn;
  myName = this.signInService.myName;
  wishlistCount = computed(() => this.wishlistService.wishlistIds().length);

  isMobileMenuOpen = signal(false);
  isUserDropdownOpen = signal<boolean>(false);
  isMobileCategoriesOpen = signal(false);

  userEmail = computed(() => {
    if (!this.isLoggedIn() || !isPlatformBrowser(this.platformId)) return '';
    try {
      const raw = localStorage.getItem('userData');
      return raw ? (JSON.parse(raw) as { email?: string })?.email || '' : '';
    } catch {
      return '';
    }
  });

  categories = [
    { name: 'All Categories', route: '/categories', query: null },
    { name: 'Electronics', route: '/products', query: 'electronics' },
    { name: "Women's Fashion", route: '/products', query: "women's-fashion" },
    { name: "Men's Fashion", route: '/products', query: "men's-fashion" },
  ];

  ngOnInit(): void {
    this.checkLoginStatus();
    if (this.isLoggedIn() && isPlatformBrowser(this.platformId)) {
      this.wishlistService
        .getWishlist()
        .pipe(catchError(() => of(null)), takeUntilDestroyed(this.destroyRef))
        .subscribe();
      this.cartService
        .getLoggedUserCart()
        .pipe(catchError(() => of(null)), takeUntilDestroyed(this.destroyRef))
        .subscribe();
    }
  }

  onSearchSubmit(event?: Event): void {
    event?.preventDefault();
    const term = this.searchControl.value.trim();
    if (!term) return;

    this.isMobileMenuOpen.set(false);
    this.router.navigate(['/search'], {
      queryParams: { q: term },
    });
  }

  clearSearch(): void {
    this.searchControl.setValue('');
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((val) => !val);
  }

  toggleMobileCategories(): void {
    this.isMobileCategoriesOpen.update((val) => !val);
  }

  toggleUserDropdown(): void {
    this.isUserDropdownOpen.update((v) => !v);
  }

  closeUserDropdown(): void {
    this.isUserDropdownOpen.set(false);
  }

  checkLoginStatus(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const token = localStorage.getItem('userToken');
    if (isJwtTokenValid(token)) {
      this.signInService.isLoggedIn.set(true);
      if (!this.signInService.myName()) {
        try {
          const raw = localStorage.getItem('userData');
          const parsed = raw ? (JSON.parse(raw) as { name?: string }) : null;
          const name = parsed?.name || decodeJwtPayload(token)?.name || '';
          if (name) {
            this.signInService.myName.set(name);
          }
        } catch {
          const name = decodeJwtPayload(token)?.name || '';
          if (name) this.signInService.myName.set(name);
        }
      }
    } else {
      localStorage.removeItem('userToken');
      localStorage.removeItem('userData');
      this.signInService.isLoggedIn.set(false);
      this.signInService.myName.set('');
    }
  }

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('userToken');
      localStorage.removeItem('userData');
      this.signInService.isLoggedIn.set(false);
      this.signInService.myName.set('');
      this.wishlistService.wishlistIds.set([]);
      this.cartService.cartData.set(null);
      this.isUserDropdownOpen.set(false);
      this.isMobileMenuOpen.set(false);
      this.router.navigate(['/login']);
    }
  }
}