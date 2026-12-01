import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { Iproducts } from '../../core/models/iproducts';
import { CategoryService } from '../../core/services/category/category.service';
import { ProductsService } from '../../core/services/products/products.service';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

type EntityLike = { _id?: string; name?: string; slug?: string } | undefined | null;

@Component({
  selector: 'app-shop',
  imports: [ProductCardComponent, RouterLink],
  templateUrl: './shop.component.html',
  styleUrl: './shop.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShopComponent implements OnInit {
  readonly skeletonItems = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  private readonly productsService = inject(ProductsService);
  private readonly categoryService = inject(CategoryService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);

  readonly allProducts = signal<Iproducts[]>([]);
  readonly selectedCategory = signal<string>('');
  readonly selectedSubcategory = signal<string>('');
  readonly selectedBrand = signal<string>('');
  readonly subcategoryFallbackLabel = signal<string>('');
  readonly isLoading = signal<boolean>(false);

  readonly filteredProducts = computed(() => {
    const selectedCat = this.normalizeValue(this.selectedCategory());
    const selectedSub = this.normalizeValue(this.selectedSubcategory());
    const selectedBrand = this.normalizeValue(this.selectedBrand());
    const list = this.allProducts();

    return list.filter((product) => {
      const matchesCat =
        !selectedCat ||
        selectedCat === 'all' ||
        this.matchesEntity(product.category as EntityLike, selectedCat);

      const matchesSub =
        !selectedSub ||
        selectedSub === 'all' ||
        (Array.isArray(product.subcategory) &&
          product.subcategory.some((sub) =>
            this.matchesEntity(sub as EntityLike, selectedSub)
          ));

      const matchesBrand =
        !selectedBrand ||
        selectedBrand === 'all' ||
        this.matchesEntity(product.brand as EntityLike, selectedBrand);

      return matchesCat && matchesSub && matchesBrand;
    });
  });

  readonly activeCategoryLabel = computed(() =>
    this.resolveEntityLabel(
      this.selectedCategory(),
      this.allProducts().map((p) => p.category as EntityLike)
    )
  );

  readonly activeSubcategoryLabel = computed(() => {
    const subValue = this.selectedSubcategory().trim();
    if (!subValue || this.normalizeValue(subValue) === 'all') {
      return '';
    }

    const fromProducts = this.findMatchingEntity(
      subValue,
      this.allProducts().flatMap((p) => (p.subcategory ?? []) as EntityLike[])
    );
    if (fromProducts?.name) {
      return fromProducts.name;
    }

    return (
      this.subcategoryFallbackLabel() ||
      this.resolveEntityLabel(subValue, [])
    );
  });

  readonly activeBrandLabel = computed(() =>
    this.resolveEntityLabel(
      this.selectedBrand(),
      this.allProducts().map((p) => p.brand as EntityLike)
    )
  );

  readonly productsCount = computed(() => this.filteredProducts().length);

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const subParam = (params.get('subcategory') ?? '').trim();
        this.selectedCategory.set((params.get('category') ?? '').trim());
        this.selectedSubcategory.set(subParam);
        this.selectedBrand.set((params.get('brand') ?? '').trim());

        const stateName = isPlatformBrowser(this.platformId)
          ? (window.history.state as { subcategoryName?: string } | null)
              ?.subcategoryName
          : undefined;
        this.subcategoryFallbackLabel.set(stateName ?? '');

        if (subParam && !stateName) {
          this.loadSubcategoryLabel(subParam);
        }
      });

    this.getAllProducts();
  }

  getAllProducts(): void {
    this.isLoading.set(true);
    this.productsService
      .getAllProduct({ limit: 50, page: 1 })
      .pipe(
        switchMap((firstRes) => {
          const firstData: Iproducts[] = Array.isArray(firstRes?.data)
            ? firstRes.data
            : [];
          const totalPages: number = firstRes?.metadata?.numberOfPages ?? 1;

          if (totalPages <= 1) {
            return of(firstData);
          }

          const pageRequests = Array.from(
            { length: totalPages - 1 },
            (_, idx) =>
              this.productsService
                .getAllProduct({ limit: 50, page: idx + 2 })
                .pipe(
                  map((res) =>
                    Array.isArray(res?.data) ? (res.data as Iproducts[]) : []
                  ),
                  catchError(() => of([] as Iproducts[]))
                )
          );

          return forkJoin(pageRequests).pipe(
            map((restPages) => firstData.concat(...restPages))
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (products) => {
          this.allProducts.set(products);
          this.isLoading.set(false);
        },
        error: () => {
          this.allProducts.set([]);
          this.isLoading.set(false);
        },
      });
  }

  clearFilters(): void {
    this.selectedCategory.set('');
    this.selectedSubcategory.set('');
    this.selectedBrand.set('');
    this.subcategoryFallbackLabel.set('');
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: null, subcategory: null, brand: null },
      queryParamsHandling: 'merge',
    });
  }

  private loadSubcategoryLabel(subcategoryId: string): void {
    if (!/^[a-f\d]{24}$/i.test(subcategoryId)) return;

    this.categoryService
      .getSpeceficSubCategories(subcategoryId)
      .pipe(
        catchError(() => of(null)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((res: any) => {
        if (this.selectedSubcategory() !== subcategoryId) return;
        const name = res?.data?.name;
        if (name) {
          this.subcategoryFallbackLabel.set(name);
        }
      });
  }

  private matchesEntity(entity: EntityLike, normalizedTarget: string): boolean {
    if (!entity || !normalizedTarget) return false;

    const name = this.normalizeValue(entity.name);
    const slug = this.normalizeValue(entity.slug);
    const id = this.normalizeValue(entity._id);

    return (
      name === normalizedTarget ||
      slug === normalizedTarget ||
      id === normalizedTarget
    );
  }

  private findMatchingEntity(
    rawValue: string,
    entities: EntityLike[]
  ): EntityLike | undefined {
    const normalized = this.normalizeValue(rawValue);
    if (!normalized) return undefined;

    return entities.find(
      (entity) =>
        this.normalizeValue(entity?.name) === normalized ||
        this.normalizeValue(entity?.slug) === normalized ||
        this.normalizeValue(entity?._id) === normalized
    );
  }

  private resolveEntityLabel(rawValue: string, entities: EntityLike[]): string {
    const trimmed = rawValue.trim();
    const normalized = this.normalizeValue(trimmed);
    if (!trimmed || normalized === 'all') {
      return '';
    }

    const found = this.findMatchingEntity(trimmed, entities);

    if (found?.name) {
      return found.name;
    }

    return trimmed
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

  private normalizeValue(value: string | undefined | null): string {
    return (value ?? '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }
}