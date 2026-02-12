import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@features/auth/services/auth.service';
import { map } from 'rxjs';

export function roleGuard(allowedRoles: string[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    return auth.restoreLoginState().pipe(
      map(user => {
        if (user && allowedRoles.includes(user.role)) return true;

        router.navigate(['/access-denied']);
        return false;
      })
    );
  };
}
