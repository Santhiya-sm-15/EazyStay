import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@features/auth/services/auth.service';

export const resetPasswordGuard: CanActivateFn = () => {
  const router = inject(Router);
  const auth = inject(AuthService);
  const url = router.parseUrl(router.url);
  const token = url.queryParams['token'];

  //checks token found
  if (!token) {
    console.log(token)
    router.navigate(['/not-found']);
    return false;
  }

  //if found, validates token
  try {
    auth.validateToken(token).toPromise();
    return true;
  } catch (e) {
    router.navigate(['/not-found']); 
    return false;
  }
};
