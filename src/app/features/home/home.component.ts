import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { ProductsService } from '../../core/services/products/products.service';
import { ICategory, Iproducts } from '../../core/models/iproducts';
import { CategoryService } from '../../core/services/category/category.service';
import { CategoryCardComponent } from '../../shared/components/category-card/category-card.component';
import { SubscribeComponent } from './components/subscribe/subscribe.component';
import { DealBannerComponent } from './components/deal-banner/deal-banner.component';
import { NewArrivalsBannerComponent } from './components/new-arrivals-banner/new-arrivals-banner.component';
import { SliderComponent } from './components/slider/slider.component';

@Component({
  imports: [ProductCardComponent, RouterLink, CategoryCardComponent, SubscribeComponent, DealBannerComponent, NewArrivalsBannerComponent, SliderComponent],
  selector: 'app-home',
  styleUrl: './home.component.css',
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit {
  private readonly productsService = inject(ProductsService);
  private readonly categoryService = inject(CategoryService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly productsArray = signal<Iproducts[]>([]);
  protected readonly categoryArray = signal<ICategory[]>([]);
  protected readonly isLoadingProducts = signal<boolean>(true);
  protected readonly isLoadingCategories = signal<boolean>(true);
  protected readonly productsError = signal<boolean>(false);

  protected readonly categorySkeletons = [1, 2, 3, 4, 5, 6];
  protected readonly productSkeletons = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  ngOnInit(): void {
    this.getallProducts();
    this.getallcategory();
  }

  getallProducts(): void {
    this.isLoadingProducts.set(true);
    this.productsError.set(false);
    this.productsService
      .getAllProduct()
      .pipe(
        catchError(() => {
          this.productsError.set(true);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((res: { data?: Iproducts[] } | null) => {
        this.productsArray.set(Array.isArray(res?.data) ? res.data : []);
        this.isLoadingProducts.set(false);
      });
  }

  getallcategory(): void {
    this.isLoadingCategories.set(true);
    this.categoryService
      .getAllCategoryS()
      .pipe(
        catchError(() => of(null)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((res: { data?: ICategory[] } | null) => {
        this.categoryArray.set(Array.isArray(res?.data) ? res.data : []);
        this.isLoadingCategories.set(false);
      });
  }
}
