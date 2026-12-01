import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { isJwtTokenValid } from '../../utils/jwt.util';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const token = localStorage.getItem('userToken');

  if (isJwtTokenValid(token)) {
    return true;
  }

  localStorage.removeItem('userToken');
  localStorage.removeItem('userData');

  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url },
  });
};
