// import { HttpInterceptorFn } from '@angular/common/http';

// export const authInterceptor: HttpInterceptorFn = (req, next) => {
//   return next(req);
// };

import { Injectable } from '@angular/core';
import {
  HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError, BehaviorSubject, switchMap, filter, take, catchError } from 'rxjs';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private refreshing = false;
  private refreshTokenSubject = new BehaviorSubject<string | null>(null);

  constructor(private auth: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.auth.getAccessToken();
    let cloned = req;
    if (token) {
      cloned = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
    }

    return next.handle(cloned).pipe(
      catchError((err: any) => {
        if (err instanceof HttpErrorResponse && err.status === 401) {
          // try refresh
          if (!this.refreshing) {
            this.refreshing = true;
            this.refreshTokenSubject.next(null);
            return this.auth.refreshToken().pipe(
              switchMap(res => {
                this.refreshing = false;
                const newToken = res.accessToken;
                this.refreshTokenSubject.next(newToken);
                const retryReq = req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } });
                return next.handle(retryReq);
              }),
              catchError(e => {
                this.refreshing = false;
                this.auth.logout();
                return throwError(() => e);
              })
            );
          } else {
            // wait for refreshing to finish
            return this.refreshTokenSubject.pipe(
              filter(t => t != null),
              take(1),
              switchMap((t) => {
                const retryReq = req.clone({ setHeaders: { Authorization: `Bearer ${t as string}` } });
                return next.handle(retryReq);
              })
            );
          }
        }
        return throwError(() => err);
      })
    );
  }
}
