import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { PLATFORM_ID, inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ToastrService } from '../../services/ToastrService/toastr-service.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastr = inject(ToastrService);
  const platformId = inject(PLATFORM_ID);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (isPlatformBrowser(platformId)) {
        if (error.status === 401) {
          localStorage.removeItem('userToken');
          localStorage.removeItem('userData');
          if (!router.url.startsWith('/login')) {
            router.navigate(['/login'], {
              queryParams: { returnUrl: router.url },
            });
          }
        }

        const errorMessage =
          (error.error as { message?: string } | null)?.message ||
          (error.status === 0
            ? 'Network error. Please check your internet connection.'
            : 'Something went wrong. Please try again later.');

        toastr.error(errorMessage, 'Error');
      }

      return throwError(() => error);
    })
  );
};
