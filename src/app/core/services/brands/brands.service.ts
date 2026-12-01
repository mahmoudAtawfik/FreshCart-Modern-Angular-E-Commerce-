import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { apiUrls } from '../../constant/apUrls';
import { Observable } from 'rxjs';
@Service()
export class BrandsService {
  private readonly httpClient=inject(HttpClient)
  getAllbrands():Observable<any>{
   return this.httpClient.get(apiUrls.allbrands)
  }
  getSpecificbrands(id:string):Observable<any>{
    return this.httpClient.get(apiUrls.allbrands+'/'+id)
  }
}
