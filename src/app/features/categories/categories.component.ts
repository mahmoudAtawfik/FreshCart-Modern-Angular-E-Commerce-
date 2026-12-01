import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { ICategory } from '../../core/models/iproducts';
import { CategoryService } from '../../core/services/category/category.service';
import { CategoryCardComponent } from '../../shared/components/category-card/category-card.component';

@Component({
  imports: [RouterLink, CategoryCardComponent],
  selector: 'app-categories',
  styleUrl: './categories.component.css',
  templateUrl: './categories.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriesComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly categoryArray = signal<ICategory[]>([]);
  protected readonly isLoading = signal<boolean>(true);
  protected readonly hasError = signal<boolean>(false);
  protected readonly skeletonItems = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  ngOnInit(): void {
    this.getallcategory();
  }

  getallcategory(): void {
    this.isLoading.set(true);
    this.hasError.set(false);
    this.categoryService
      .getAllCategoryS()
      .pipe(
        catchError(() => {
          this.hasError.set(true);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((res: { data?: ICategory[] } | null) => {
        this.categoryArray.set(Array.isArray(res?.data) ? res.data : []);
        this.isLoading.set(false);
      });
  }
}
