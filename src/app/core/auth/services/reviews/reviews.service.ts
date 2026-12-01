import { HttpClient } from '@angular/common/http';
import { Service, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { apiUrls } from '../../../constant/apUrls';
import {
  IReview,
  IReviewPayload,
  IReviewsResponse,
  ISingleReviewResponse,
} from '../../../models/ireview';

@Service()
export class ReviewsService {
  private readonly httpClient = inject(HttpClient);

  // الحالة التفاعلية لقائمة تقييمات المنتج الحالي
  reviews = signal<IReview[]>([]);

  // 1. Get Reviews For Product: GET /api/v1/products/:productId/reviews
  getProductReviews(productId: string): Observable<IReviewsResponse> {
    return this.httpClient
      .get<IReviewsResponse>(`${apiUrls.allProduct}/${productId}/reviews`)
      .pipe(
        tap((res) => {
          if (res?.data) {
            this.reviews.set(res.data);
          }
        })
      );
  }

  // 2. Create Review For Product: POST /api/v1/products/:productId/reviews
  createReview(
    productId: string,
    body: IReviewPayload
  ): Observable<ISingleReviewResponse> {
    return this.httpClient
      .post<ISingleReviewResponse>(
        `${apiUrls.allProduct}/${productId}/reviews`,
        body
      )
      .pipe(
        tap((res) => {
          if (res?.data) {
            this.reviews.update((current) => [res.data, ...current]);
          }
        })
      );
  }

  // 3. Update Review (owner only): PUT /api/v1/reviews/:reviewId
  updateReview(
    reviewId: string,
    body: IReviewPayload
  ): Observable<ISingleReviewResponse> {
    return this.httpClient
      .put<ISingleReviewResponse>(`${apiUrls.reviews}${reviewId}`, body)
      .pipe(
        tap((res) => {
          if (res?.data) {
            this.reviews.update((current) =>
              current.map((item) => (item._id === reviewId ? res.data : item))
            );
          }
        })
      );
  }

  // 4. Delete Review (owner/admin): DELETE /api/v1/reviews/:reviewId
  deleteReview(reviewId: string): Observable<void> {
    return this.httpClient
      .delete<void>(`${apiUrls.reviews}${reviewId}`)
      .pipe(
        tap(() => {
          this.reviews.update((current) =>
            current.filter((item) => item._id !== reviewId)
          );
        })
      );
  }
}
