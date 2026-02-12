import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpEvent } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '@features/auth/services/auth.service';
import { Observable, catchError, switchMap, throwError } from 'rxjs';

let isRefreshing = false;
let refreshPending: Observable<any> | null = null;

//checks before each API call
export const AuthInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn): Observable<HttpEvent<any>> => {
    const authService = inject(AuthService);

    //skipped API calls
    const skipUrls = [
      '/users/login',
      '/users/signup',
      '/users/send-otp',
      '/users/verify-otp',
      '/users/reset-password',
      '/refresh'
    ];

    if (skipUrls.some(url => req.url.includes(url))) {
      return next(req);
    }

    const modifiedReq = req.clone({
      withCredentials: true
    });

    return next(modifiedReq).pipe(
      catchError(error => {

        if (error.status === 401) {

          if (!isRefreshing) {
            isRefreshing = true;
            
            //if access token not found, refresh token called
            refreshPending = authService.refresh().pipe(
              switchMap(() => {
                isRefreshing = false;
                refreshPending = null;

                const retryReq = req.clone({
                  withCredentials: true
                });

                return next(retryReq);
              }),
              catchError(err => {
                isRefreshing = false;
                refreshPending = null;
                return throwError(() => err);
              })
            );

            return refreshPending;
          }

          return refreshPending!.pipe(
            switchMap(() => {
              const retryReq = req.clone({
                withCredentials: true
              });
              return next(retryReq);
            })
          );
        }

        return throwError(() => error);
      })
    );
  };