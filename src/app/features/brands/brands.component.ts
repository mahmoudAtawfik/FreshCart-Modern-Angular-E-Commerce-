import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { BrandsService } from '../../core/services/brands/brands.service';
import { IBrand } from '../../core/models/iproducts';
import { BrandCardComponent } from './components/brand-card/brand-card.component';

@Component({
  imports: [RouterLink, BrandCardComponent],
  selector: 'app-brands',
  styleUrl: './brands.component.css',
  templateUrl: './brands.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrandsComponent implements OnInit {
  private readonly brandsService = inject(BrandsService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly brandsArray = signal<IBrand[]>([]);
  protected readonly isLoading = signal<boolean>(true);
  protected readonly hasError = signal<boolean>(false);
  protected readonly skeletonItems = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  ngOnInit(): void {
    this.getAllBrands();
  }

  getAllBrands(): void {
    this.isLoading.set(true);
    this.hasError.set(false);
    this.brandsService
      .getAllbrands()
      .pipe(
        catchError(() => {
          this.hasError.set(true);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((res: { data?: IBrand[] } | null) => {
        this.brandsArray.set(Array.isArray(res?.data) ? res.data : []);
        this.isLoading.set(false);
      });
  }
}
