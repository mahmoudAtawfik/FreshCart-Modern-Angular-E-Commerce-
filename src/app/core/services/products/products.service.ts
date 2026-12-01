import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { apiUrls } from '../../constant/apUrls';
import { Observable } from 'rxjs';
import { IProductQueryParams } from '../../models/iproduct-query-params';

@Service()
export class ProductsService {
  private readonly httpClient = inject(HttpClient)
  getAllProduct(query?: IProductQueryParams): Observable<any> {
    let params = new HttpParams();

    if (query) {
      if (query.keyword?.trim()) {
        params = params.set('keyword', query.keyword.trim());
      }
      if (query.page !== undefined) {
        params = params.set('page', query.page.toString());
      }
      if (query.limit !== undefined) {
        params = params.set('limit', query.limit.toString());
      }
      if (query.sort?.trim()) {
        params = params.set('sort', query.sort.trim());
      }
      if (query.fields?.trim()) {
        params = params.set('fields', query.fields.trim());
      }
      if (query.brand?.trim()) {
        params = params.set('brand', query.brand.trim());
      }
      if (query['price[gte]'] !== undefined) {
        params = params.set('price[gte]', query['price[gte]'].toString());
      }
      if (query['price[lte]'] !== undefined) {
        params = params.set('price[lte]', query['price[lte]'].toString());
      }
      if (query['category[in]']?.length) {
        for (const catId of query['category[in]']) {
          params = params.append('category[in]', catId);
        }
      }
    }

    return this.httpClient.get(apiUrls.allProduct, { params });
  }
  getSpecificProduct(id: string): Observable<any> {
    return this.httpClient.get(apiUrls.allProduct + '/' + id)
  }

}
