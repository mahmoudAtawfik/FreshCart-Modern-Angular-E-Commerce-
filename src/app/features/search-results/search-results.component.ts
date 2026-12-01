import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject, catchError, combineLatest, finalize, of, startWith, switchMap, tap } from 'rxjs';
import { ProductsService } from '../../core/services/products/products.service';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { Iproducts } from '../../core/models/iproducts';


type SortOption = 'relevance' | 'price-asc' | 'price-desc' | 'rating-desc';
type ViewMode = 'grid' | 'list';

@Component({
  selector: 'app-search-results',
  imports: [RouterLink, ReactiveFormsModule, ProductCardComponent],
  templateUrl: './search-results.component.html',
  styleUrl: './search-results.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchResultsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productsService = inject(ProductsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly retryTrigger$ = new Subject<void>();

  searchInput = new FormControl('', { nonNullable: true });

  // State Signals
  searchQuery = signal<string>('');
  allProducts = signal<Iproducts[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  readonly skeletonItems = [1, 2, 3, 4, 5, 6, 7, 8];

  // Filter & View Signals
  selectedCategories = signal<string[]>([]);
  selectedBrands = signal<string[]>([]);
  minPrice = signal<number | null>(null);
  maxPrice = signal<number | null>(null);
  sortBy = signal<SortOption>('relevance');
  viewMode = signal<ViewMode>('grid');
  currentPage = signal<number>(1);
  readonly pageSize = 12;
  isMobileFiltersOpen = signal<boolean>(false);

  // Available categories & brands dynamically derived from fetched products + fallback defaults
  availableCategories = computed(() => {
    const map = new Map<string, string>();
    for (const p of this.allProducts()) {
      const name = p.category?.name;
      if (name) map.set(name, name);
    }
    if (map.size === 0) {
      [
        'Music',
        "Men's Fashion",
        "Women's Fashion",
        'SuperMarket',
        'Baby & Toys',
        'Home',
        'Books',
        'Beauty & Health',
      ].forEach((c) => map.set(c, c));
    }
    return Array.from(map.values());
  });

  availableBrands = computed(() => {
    const map = new Map<string, string>();
    for (const p of this.allProducts()) {
      const name = p.brand?.name;
      if (name) map.set(name, name);
    }
    return Array.from(map.values());
  });

  // Filtered & Sorted Products
  filteredProducts = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const cats = this.selectedCategories();
    const brands = this.selectedBrands();
    const min = this.minPrice();
    const max = this.maxPrice();
    const sort = this.sortBy();

    let list = this.allProducts().filter((item) => {
      const effectivePrice = item.priceAfterDiscount ?? item.price ?? 0;

      if (q) {
        const titleMatch = item.title?.toLowerCase().includes(q);
        const descMatch = item.description?.toLowerCase().includes(q);
        const catMatch = item.category?.name?.toLowerCase().includes(q);
        const brandMatch = item.brand?.name?.toLowerCase().includes(q);
        if (!titleMatch && !descMatch && !catMatch && !brandMatch) return false;
      }

      if (cats.length > 0 && (!item.category?.name || !cats.includes(item.category.name))) {
        return false;
      }

      if (brands.length > 0 && (!item.brand?.name || !brands.includes(item.brand.name))) {
        return false;
      }

      if (min !== null && min > 0 && effectivePrice < min) {
        return false;
      }

      if (max !== null && max > 0 && effectivePrice > max) {
        return false;
      }

      return true;
    });

    if (sort === 'price-asc') {
      list = [...list].sort(
        (a, b) => (a.priceAfterDiscount ?? a.price) - (b.priceAfterDiscount ?? b.price)
      );
    } else if (sort === 'price-desc') {
      list = [...list].sort(
        (a, b) => (b.priceAfterDiscount ?? b.price) - (a.priceAfterDiscount ?? a.price)
      );
    } else if (sort === 'rating-desc') {
      list = [...list].sort((a, b) => (b.ratingsAverage ?? 0) - (a.ratingsAverage ?? 0));
    }

    return list;
  });

  // Pagination Computed
  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredProducts().length / this.pageSize))
  );

  pagesArray = computed(() =>
    Array.from({ length: this.totalPages() }, (_, i) => i + 1)
  );

  paginatedProducts = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const start = (page - 1) * this.pageSize;
    return this.filteredProducts().slice(start, start + this.pageSize);
  });

  ngOnInit(): void {
    combineLatest([this.route.queryParamMap, this.retryTrigger$.pipe(startWith(undefined))])
      .pipe(
        tap(([params]) => {
          const q = (params.get('q') ?? '').trim();
          this.searchQuery.set(q);
          this.searchInput.setValue(q, { emitEvent: false });
          this.currentPage.set(1);
          this.isLoading.set(true);
          this.errorMessage.set(null);
        }),
        switchMap(([params]) => {
          const q = (params.get('q') ?? '').trim();
          const queryObj = q ? { keyword: q, limit: 100 } : { limit: 100 };
          return this.productsService.getAllProduct(queryObj).pipe(
            catchError(() => {
              this.errorMessage.set('Could not load search results. Please try again.');
              return of({ data: [] as Iproducts[] });
            }),
            finalize(() => this.isLoading.set(false))
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((res: { data?: Iproducts[] }) => {
        const items: Iproducts[] = Array.isArray(res?.data) ? res.data : [];
        this.allProducts.set(items);
      });
  }

  retrySearch(): void {
    this.retryTrigger$.next();
  }

  onPageSearchSubmit(event?: Event): void {
    event?.preventDefault();
    const term = this.searchInput.value.trim();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: term ? { q: term } : { q: null },
      queryParamsHandling: 'merge',
    });
  }

  clearSearchInput(): void {
    this.searchInput.setValue('');
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: null },
      queryParamsHandling: 'merge',
    });
  }

  toggleCategory(categoryName: string): void {
    this.selectedCategories.update((prev) =>
      prev.includes(categoryName)
        ? prev.filter((c) => c !== categoryName)
        : [...prev, categoryName]
    );
    this.currentPage.set(1);
  }

  toggleBrand(brandName: string): void {
    this.selectedBrands.update((prev) =>
      prev.includes(brandName)
        ? prev.filter((b) => b !== brandName)
        : [...prev, brandName]
    );
    this.currentPage.set(1);
  }

  onMinPriceChange(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    if (val === '') {
      this.minPrice.set(null);
    } else {
      const parsed = Math.max(0, Number(val));
      this.minPrice.set(Number.isNaN(parsed) ? null : parsed);
    }
    this.currentPage.set(1);
  }

  onMaxPriceChange(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    if (val === '') {
      this.maxPrice.set(null);
    } else {
      const parsed = Math.max(0, Number(val));
      this.maxPrice.set(Number.isNaN(parsed) ? null : parsed);
    }
    this.currentPage.set(1);
  }

  setPricePreset(min: number, max: number | null): void {
    this.minPrice.set(min);
    this.maxPrice.set(max);
    this.currentPage.set(1);
  }

  resetFilters(): void {
    this.selectedCategories.set([]);
    this.selectedBrands.set([]);
    this.minPrice.set(null);
    this.maxPrice.set(null);
    this.sortBy.set('relevance');
    this.currentPage.set(1);
  }

  onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (
      value === 'relevance' ||
      value === 'price-asc' ||
      value === 'price-desc' ||
      value === 'rating-desc'
    ) {
      this.sortBy.set(value);
    }
  }

  setViewMode(mode: ViewMode): void {
    this.viewMode.set(mode);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage.set(page);
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  toggleMobileFilters(): void {
    this.isMobileFiltersOpen.update((v) => !v);
  }
}