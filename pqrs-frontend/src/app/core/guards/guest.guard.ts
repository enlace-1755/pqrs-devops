import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const guestGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return true;
  }

  // SSR can initially send a protected deep link through /login while the
  // browser restores its session. Preserve that requested internal route.
  const returnUrl = route.queryParamMap.get('returnUrl');
  const targetUrl = returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
    ? returnUrl
    : '/dashboard';

  return router.parseUrl(targetUrl);
};
