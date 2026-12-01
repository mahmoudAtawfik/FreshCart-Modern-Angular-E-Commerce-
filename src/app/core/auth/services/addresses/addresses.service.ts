import { HttpClient } from '@angular/common/http';
import { Service, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { apiUrls } from '../../../constant/apUrls';
import {
  IAddress,
  IAddressPayload,
  IAddressesResponse,
  ISingleAddressResponse,
} from '../../../models/iaddress';

@Service()
export class AddressesService {
  private readonly httpClient = inject(HttpClient);

  // الحالة المركزية للعناوين المحفوظة للمستخدم
  addresses = signal<IAddress[]>([]);

  // 1. Add Address: POST /api/v1/addresses/
  addAddress(body: IAddressPayload): Observable<IAddressesResponse> {
    return this.httpClient
      .post<IAddressesResponse>(apiUrls.addresses, body)
      .pipe(
        tap((res) => {
          if (res?.status === 'success' && res.data) {
            this.addresses.set(res.data);
          }
        })
      );
  }

  // 2. Get Logged User Addresses: GET /api/v1/addresses/
  getLoggedUserAddresses(): Observable<IAddressesResponse> {
    return this.httpClient.get<IAddressesResponse>(apiUrls.addresses).pipe(
      tap((res) => {
        if (res?.status === 'success' && res.data) {
          this.addresses.set(res.data);
        }
      })
    );
  }

  // 3. Get Specific Address: GET /api/v1/addresses/:addressId
  getSpecificAddress(addressId: string): Observable<ISingleAddressResponse> {
    return this.httpClient.get<ISingleAddressResponse>(
      `${apiUrls.addresses}${addressId}`
    );
  }

  // 4. Delete Address: DELETE /api/v1/addresses/:addressId
  deleteAddress(addressId: string): Observable<IAddressesResponse> {
    return this.httpClient
      .delete<IAddressesResponse>(`${apiUrls.addresses}${addressId}`)
      .pipe(
        tap((res) => {
          if (res?.status === 'success' && res.data) {
            this.addresses.set(res.data);
          }
        })
      );
  }
}
