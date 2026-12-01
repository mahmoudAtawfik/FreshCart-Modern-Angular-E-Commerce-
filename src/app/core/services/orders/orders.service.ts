import { HttpClient } from '@angular/common/http';
import { PLATFORM_ID, Injectable, inject, signal } from '@angular/core';
import { Observable, tap, throwError } from 'rxjs';
import { apiUrls } from '../../constant/apUrls';
import { CartService } from '../cart/cart.service';
import { Icashorder, ShippingAddress } from '../../models/icashorder';
import { environment } from '../../../../environments/environment';
import { IOnlineSessionResponse } from '../../models/ionlineorder';
import { isPlatformBrowser } from '@angular/common';
import { IOrder } from '../../models/iorder';
import { decodeJwtPayload } from '../../utils/jwt.util';

export interface ICashOrderPayload {
  shippingAddress: ShippingAddress;
}

@Injectable({
  providedIn: 'root',
})
export class OrdersService {
  private readonly httpClient = inject(HttpClient);
  private readonly cartService = inject(CartService);
  private readonly platformId = inject(PLATFORM_ID);

  cashData = signal<Icashorder | null>(null);

  createCashOrder(cartId: string, body: ICashOrderPayload): Observable<Icashorder> {
    return this.httpClient
      .post<Icashorder>(`${apiUrls.order}${cartId}`, body)
      .pipe(
        tap((res) => {
          if (res?.status === 'success') {
            this.cartService.cartData.set(null);
            this.cashData.set(res);
          }
        })
      );
  }

  createVisaOrder(
    cartId: string,
    body: ICashOrderPayload
  ): Observable<IOnlineSessionResponse> {
    const returnUrl =
      isPlatformBrowser(this.platformId)
        ? window.location.origin
        : environment.url;
    return this.httpClient.post<IOnlineSessionResponse>(
      `${apiUrls.order}checkout-session/${cartId}?url=${encodeURIComponent(returnUrl)}`,
      body
    );
  }

  private getUserId(): string | null {
    if (!isPlatformBrowser(this.platformId)) return null;

    const token = localStorage.getItem('userToken');
    return decodeJwtPayload(token)?.id ?? null;
  }

  getUserOrders(): Observable<IOrder[]> {
    const userId = this.getUserId();
    if (!userId) {
      return throwError(() => new Error('User ID not found'));
    }

    return this.httpClient.get<IOrder[]>(`${apiUrls.order}user/${userId}`);
  }
}
