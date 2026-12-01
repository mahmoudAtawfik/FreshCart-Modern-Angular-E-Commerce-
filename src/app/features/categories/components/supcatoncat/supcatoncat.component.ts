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
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, of, switchMap } from 'rxjs';
import { CategoryService } from '../../../../core/services/category/category.service';
import { ISubcategory } from '../../../../core/models/iproducts';

@Component({
  selector: 'app-supcatoncat',
  imports: [RouterLink],
  templateUrl: './supcatoncat.component.html',
  styleUrl: './supcatoncat.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SupcatoncatComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);

  categoryId = signal<string>('');
  categoryName = signal<string>('');
  allSubcategories = signal<ISubcategory[]>([]);
  isLoading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  readonly skeletonItems = [1, 2, 3, 4, 5, 6, 7, 8];

  subcategories = computed(() => {
    const id = this.categoryId();
    const list = this.allSubcategories();
    if (!id) return list;

    return list.filter((sub) => sub.category === id);
  });

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = params.get('id') ?? '';
          this.categoryId.set(id);
          this.isLoading.set(true);
          this.hasError.set(false);

          const stateName = isPlatformBrowser(this.platformId)
            ? (window.history.state as { categoryName?: string } | null)?.categoryName
            : undefined;
          this.categoryName.set(stateName ?? '');

          if (!id) {
            return of({ subs: [] as ISubcategory[], category: null });
          }

          const subs$ = this.categoryService.getAllsupCategorySOnCategories(id).pipe(
            catchError(() => {
              this.hasError.set(true);
              return of([] as ISubcategory[]);
            })
          );

          const cat$ = stateName
            ? of(null)
            : this.categoryService.getSpecificCategory(id).pipe(catchError(() => of(null)));

          return forkJoin({ subs: subs$, category: cat$ });
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((result) => {
        const res = result.subs as { data?: ISubcategory[] } | ISubcategory[];
        const data: ISubcategory[] = Array.isArray(res) ? res : (res?.data ?? []);
        this.allSubcategories.set(data);

        const catRes = result.category as { data?: { name?: string } } | null;
        if (catRes?.data?.name) {
          this.categoryName.set(catRes.data.name);
        }

        this.isLoading.set(false);
      });
  }
}