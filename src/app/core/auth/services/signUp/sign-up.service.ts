import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { apiUrls } from '../../../constant/apUrls';
import { IAuthResponse } from '../../../../features/login/interface/iauth-response';

export interface IRegisterPayload {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}

@Injectable({
  providedIn: 'root',
})
export class SignUpService {
  private readonly httpClient = inject(HttpClient);

  signUp(body: IRegisterPayload): Observable<IAuthResponse> {
    return this.httpClient.post<IAuthResponse>(`${apiUrls.auth}signup`, body);
  }
}
