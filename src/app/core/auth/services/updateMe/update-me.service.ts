import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { apiUrls } from '../../../constant/apUrls';

export interface IUpdateProfilePayload {
  name: string;
  email: string;
  phone: string;
}

export interface IChangePasswordPayload {
  currentPassword: string;
  password: string;
  rePassword: string;
}

export interface IUpdateProfileResponse {
  message: string;
  user?: {
    name: string;
    email: string;
    role: string;
  };
}

export interface IChangePasswordResponse {
  message: string;
  token?: string;
}

@Injectable({
  providedIn: 'root',
})
export class UpdateMeService {
  private readonly httpClient = inject(HttpClient);

  updateLoggeduserpassword(body: IChangePasswordPayload): Observable<IChangePasswordResponse> {
    return this.httpClient.put<IChangePasswordResponse>(
      `${apiUrls.updateMe}changeMyPassword`,
      body
    );
  }

  updateLoggeduserdata(body: IUpdateProfilePayload): Observable<IUpdateProfileResponse> {
    return this.httpClient.put<IUpdateProfileResponse>(
      `${apiUrls.updateMe}updateMe`,
      body
    );
  }
}
