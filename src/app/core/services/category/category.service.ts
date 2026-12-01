import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { apiUrls } from '../../constant/apUrls';
import { Observable } from 'rxjs';
@Service()
export class CategoryService {
  private readonly httpClient=inject(HttpClient)
  getAllCategoryS():Observable<any>{
   return this.httpClient.get(apiUrls.allcategory)
  }
  getSpecificCategory(id:string):Observable<any>{
    return this.httpClient.get(apiUrls.allcategory+'/'+id)
  }
  getAllsupCategorySOnCategories(id:string):Observable<any>{
   const params = new HttpParams().set('category', id).set('limit', '100');
   return this.httpClient.get(apiUrls.supcategory, { params })
  }
  getAllsubcategories(){
   return this.httpClient.get(apiUrls.supcategory)
  }
  getSpeceficSubCategories(id:string){
       return this.httpClient.get(apiUrls.supcategory+'/'+id)
  }
}
