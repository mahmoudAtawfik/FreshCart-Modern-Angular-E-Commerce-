import { HttpClient } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { apiUrls } from '../../constant/apUrls';
import { Icart } from '../../models/icart';

@Service()
export class CartService {
  private readonly httpClient = inject(HttpClient);

  cartData = signal<Icart | null>(null);
  cartCount = computed(() => this.cartData()?.numOfCartItems ?? 0);
  totalPrice = computed(() => this.cartData()?.data?.totalCartPrice ?? 0);
  cartItems = computed(() => this.cartData()?.data?.products ?? []);

  addProductToCart(id: string): Observable<Icart> {
    return this.httpClient
      .post<Icart>(apiUrls.cart, {
        productId: id,
      })
      .pipe(
        tap((res) => {
          if (res?.status === 'success') {
            this.cartData.set(res);
          }
        })
      );
  }

  updateCartProductQuantity(productId: string, count: number): Observable<Icart> {
    return this.httpClient
      .put<Icart>(`${apiUrls.cart}/${productId}`, {
        count: count,
      })
      .pipe(
        tap((res) => {
          if (res?.status === 'success') {
            this.cartData.set(res);
          }
        })
      );
  }

  getLoggedUserCart(): Observable<Icart> {
    return this.httpClient.get<Icart>(apiUrls.cart).pipe(
      tap((res) => {
        if (res?.status === 'success') {
          this.cartData.set(res);
        }
      })
    );
  }

  removeSpecificCart(productId: string): Observable<Icart> {
    return this.httpClient
      .delete<Icart>(`${apiUrls.cart}/${productId}`)
      .pipe(
        tap((res) => {
          if (res?.status === 'success') {
            this.cartData.set(res);
          }
        })
      );
  }

  clearUserCart(): Observable<{ message: string }> {
    return this.httpClient.delete<{ message: string }>(apiUrls.cart).pipe(
      tap(() => {
        this.cartData.set(null);
      })
    );
  }
}
