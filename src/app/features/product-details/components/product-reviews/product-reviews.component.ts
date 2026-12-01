import { isPlatformBrowser, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  PLATFORM_ID,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { catchError, filter, of, switchMap, tap } from 'rxjs';
import { ToastrService } from '../../../../core/services/ToastrService/toastr-service.service';
import { IReview } from '../../../../core/models/ireview';
import { ReviewsService } from '../../../../core/auth/services/reviews/reviews.service';
import { decodeJwtPayload } from '../../../../core/utils/jwt.util';

@Component({
  selector: 'app-product-reviews',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './product-reviews.component.html',
  styleUrl: './product-reviews.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductReviewsComponent implements OnInit {
  productId = input.required<string>();

  readonly reviewsService = inject(ReviewsService);
  private readonly fb = inject(FormBuilder);
  private readonly toastr = inject(ToastrService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  isLoading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);
  deletingId = signal<string | null>(null);
  editingReviewId = signal<string | null>(null);
  currentUserId = signal<string | null>(null);

  readonly stars = [1, 2, 3, 4, 5];
  readonly skeletonItems = [1, 2];

  reviewForm = this.fb.nonNullable.group({
    rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    review: ['', [Validators.required, Validators.minLength(3)]],
  });

  constructor() {
    toObservable(this.productId)
      .pipe(
        filter((id) => Boolean(id)),
        tap(() => {
          this.isLoading.set(true);
          this.hasError.set(false);
          this.editingReviewId.set(null);
          this.reviewForm.reset({ rating: 5, review: '' });
          this.reviewsService.reviews.set([]);
        }),
        switchMap((id) =>
          this.reviewsService.getProductReviews(id).pipe(
            catchError(() => {
              this.hasError.set(true);
              return of(null);
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.isLoading.set(false);
      });
  }

  ngOnInit(): void {
    this.extractCurrentUserId();
  }

  private extractCurrentUserId(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const token = localStorage.getItem('userToken');
    const uid = decodeJwtPayload(token)?.id;
    if (uid) {
      this.currentUserId.set(uid);
    }
  }

  loadReviews(): void {
    const id = this.productId();
    if (!id) return;

    this.isLoading.set(true);
    this.hasError.set(false);
    this.reviewsService
      .getProductReviews(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.hasError.set(true);
        },
      });
  }

  setRating(star: number): void {
    this.reviewForm.controls.rating.setValue(star);
  }

  isOwner(rev: IReview): boolean {
    const uid = this.currentUserId();
    return Boolean(uid && rev.user?._id === uid);
  }

  startEdit(rev: IReview): void {
    this.editingReviewId.set(rev._id);
    this.reviewForm.patchValue({
      rating: rev.rating,
      review: rev.review,
    });
  }

  cancelEdit(): void {
    this.editingReviewId.set(null);
    this.reviewForm.reset({ rating: 5, review: '' });
  }

  onSubmitReview(): void {
    if (this.isSubmitting()) return;

    if (this.reviewForm.invalid) {
      this.reviewForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const payload = this.reviewForm.getRawValue();
    const editId = this.editingReviewId();

    if (editId) {
      this.reviewsService
        .updateReview(editId, payload)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.isSubmitting.set(false);
            this.editingReviewId.set(null);
            this.reviewForm.reset({ rating: 5, review: '' });
            this.toastr.success('Review updated successfully!', 'Reviews');
          },
          error: (err: { error?: { message?: string } }) => {
            this.isSubmitting.set(false);
            this.toastr.error(
              err?.error?.message || 'Failed to update review.',
              'Error'
            );
          },
        });
    } else {
      this.reviewsService
        .createReview(this.productId(), payload)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.isSubmitting.set(false);
            this.reviewForm.reset({ rating: 5, review: '' });
            this.toastr.success('Review added successfully!', 'Reviews');
          },
          error: (err: { error?: { message?: string } }) => {
            this.isSubmitting.set(false);
            this.toastr.error(
              err?.error?.message || 'Please sign in first to add a review.',
              'Error'
            );
          },
        });
    }
  }

  onDeleteReview(reviewId: string): void {
    if (this.deletingId()) return;

    this.deletingId.set(reviewId);
    this.reviewsService
      .deleteReview(reviewId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.deletingId.set(null);
          if (this.editingReviewId() === reviewId) {
            this.cancelEdit();
          }
          this.toastr.success('Review deleted.', 'Reviews');
        },
        error: (err: { error?: { message?: string } }) => {
          this.deletingId.set(null);
          this.toastr.error(
            err?.error?.message || 'Failed to delete review.',
            'Error'
          );
        },
      });
  }
}
