import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { apiUrls } from '../../constant/apUrls';
import { Iaddwishlist, Iwishlist } from '../../models/iwishlist';

@Injectable({
  providedIn: 'root',
})
export class WishlistService {
  private readonly httpClient = inject(HttpClient);

  wishlistIds = signal<string[]>([]);

  getWishlist(): Observable<Iwishlist> {
    return this.httpClient.get<Iwishlist>(apiUrls.wishlist).pipe(
      tap((res) => {
        if (res?.data) {
          const ids = res.data.map((item) => item._id);
          this.wishlistIds.set(ids);
        }
      })
    );
  }

  removeProductFromWishlist(productId: string): Observable<Iaddwishlist> {
    return this.httpClient
      .delete<Iaddwishlist>(`${apiUrls.wishlist}/${productId}`)
      .pipe(
        tap((res) => {
          if (res?.status === 'success') {
            this.wishlistIds.set(res.data);
          }
        })
      );
  }

  addProductToWishList(id: string): Observable<Iaddwishlist> {
    return this.httpClient
      .post<Iaddwishlist>(apiUrls.wishlist, {
        productId: id,
      })
      .pipe(
        tap((res) => {
          if (res?.status === 'success') {
            this.wishlistIds.set(res.data);
          }
        })
      );
  }
}
