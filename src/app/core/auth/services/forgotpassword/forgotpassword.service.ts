import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { apiUrls } from '../../../constant/apUrls';

export interface IForgotPassBody {
  email: string;
}

export interface IVerifyCodeBody {
  resetCode: string;
}

export interface IResetPassBody {
  email: string;
  newPassword: string;
}

@Service()
export class ForgotPasswordService {
  private readonly httpClient = inject(HttpClient);

  forgotPass(
    body: IForgotPassBody
  ): Observable<{ statusMsg: string; message: string }> {
    return this.httpClient.post<{ statusMsg: string; message: string }>(
      `${apiUrls.auth}forgotPasswords`,
      body
    );
  }

  verifyResetCode(body: IVerifyCodeBody): Observable<{ status: string }> {
    return this.httpClient.post<{ status: string }>(
      `${apiUrls.auth}verifyResetCode`,
      body
    );
  }

  resetPassword(body: IResetPassBody): Observable<{ token: string }> {
    return this.httpClient.put<{ token: string }>(
      `${apiUrls.auth}resetPassword`,
      body
    );
  }
}
