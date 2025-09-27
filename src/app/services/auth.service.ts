import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

interface LoginResp {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = `${environment.apiUrl}/Auth`;
  private accessKey = 'accessToken';
  private refreshKey = 'refreshToken';

  private _isLogged$ = new BehaviorSubject<boolean>(!!this.getAccessToken());
  isLogged$ = this._isLogged$.asObservable();

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<LoginResp> {
    return this.http.post<LoginResp>(`${this.api}/login`, { email, password }).pipe(
      tap(res => {
        this.setAccessToken(res.accessToken);
        this.setRefreshToken(res.refreshToken);
        this._isLogged$.next(true);
      })
    );
  }

  register(userName: string, email: string, password: string) {
  return this.http.post(`${this.api}/register`, { userName, email, password });
}

logout() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  this._isLogged$.next(false);
}

  private setAccessToken(token: string) {
    localStorage.setItem(this.accessKey, token);
  }
  private removeAccessToken() {
    localStorage.removeItem(this.accessKey);
  }

  getAccessToken(): string | null {
  return localStorage.getItem('accessToken');
}

getRefreshToken(): string | null {
  return localStorage.getItem('refreshToken');
}



  private setRefreshToken(token: string) {
    localStorage.setItem(this.refreshKey, token);
  }
  private removeRefreshToken() {
    localStorage.removeItem(this.refreshKey);
  }

  refreshToken() {
    const rt = this.getRefreshToken();
    if (!rt) throw new Error('No refresh token');
    return this.http.post<LoginResp>(`${this.api}/refresh`, { refreshToken: rt }).pipe(
      tap(res => {
        this.setAccessToken(res.accessToken);
        if (res.refreshToken) this.setRefreshToken(res.refreshToken);
        this._isLogged$.next(true);
      })
    );
  }
}
