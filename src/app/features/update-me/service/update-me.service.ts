import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { apiUrls } from '../../../core/constant/apUrls';
import { IUpdateMeBody, IUpdateMeResponse } from '../interface/iupdate';

@Service()
export class UpdateMeService {
  private readonly httpClient = inject(HttpClient);

  updateMe(body: IUpdateMeBody): Observable<IUpdateMeResponse> {
    return this.httpClient.put<IUpdateMeResponse>(apiUrls.updateMe, body);
  }
}
