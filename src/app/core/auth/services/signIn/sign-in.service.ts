import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { apiUrls } from '../../../constant/apUrls';
import { IAuthResponse } from '../../../../features/login/interface/iauth-response';

export interface ILoginPayload {
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class SignInService {
  isLoggedIn = signal<boolean>(false);
  myName = signal('');
  private readonly httpClient = inject(HttpClient);

  signIn(body: ILoginPayload): Observable<IAuthResponse> {
    return this.httpClient.post<IAuthResponse>(`${apiUrls.auth}signin`, body);
  }
}
