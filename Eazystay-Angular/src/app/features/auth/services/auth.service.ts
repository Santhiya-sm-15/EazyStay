import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, Observable, of, tap } from 'rxjs';
import { User } from '@features/user-management/models/user';
import { environment } from 'environments/environment';

@Injectable({
  providedIn: 'root',
})

//All authentication and authorization API calls
export class AuthService {
  
  currentUser$ = new BehaviorSubject<User | null>(null);
  apiUrl = environment.apiUrl

  constructor(private http: HttpClient) {
    this.restoreLoginState();
  }

  restoreLoginState() {
    return this.http.get<User>(`${this.apiUrl}/users/profile`, { withCredentials: true })
      .pipe(
        tap(user => this.currentUser$.next(user)),
        catchError(() => {
          this.currentUser$.next(null);
          return of(null);
        })
      );
  }

  login(email: string, password: string): Observable<any> {
    const formData = new FormData();
    formData.append('username', email);
    formData.append('password', password);

    return this.http.post(`${this.apiUrl}/users/login`, formData, { withCredentials: true });
  }

  fetchAndSetUser(): Observable<User | null> {
    return this.http.get<User>(`${this.apiUrl}/users/profile`, { withCredentials: true })
      .pipe(
        tap({
          next: (user) => this.currentUser$.next(user),
          error: () => this.currentUser$.next(null)
        }),
        catchError(() => of(null))
      );
  }

  getCurrentUser(): User | null {
    return this.currentUser$.value;
  }

  clearUser() {
    this.currentUser$.next(null);
  }

  refresh() {
    return this.http.get(`${this.apiUrl}/refresh`,{ withCredentials: true });
  }

  sendOtp(email: string) {
    return this.http.post(`${this.apiUrl}/users/send-otp`, { email });
  }

  verifyOtp(email: string, otp: string) {
    return this.http.post(`${this.apiUrl}/users/verify-otp`, { email, otp });
  }

  signup(data: any) {
    return this.http.post(`${this.apiUrl}/users/signup`, data);
  }

  sendResetPasswordMail(email:string) {
    return this.http.post(`${this.apiUrl}/users/reset-password-link`,{email});
  }

  validateToken(token:string) {
    console.log("hello")
    return this.http.get(`${this.apiUrl}/users/validate-token`,{params:{token:token}});
  }

  resetPassword(token:string,password:string) {
    return this.http.put(`${this.apiUrl}/users/reset-password`,{token:token,password:password});
  }

  logout() {
    return this.http.put(`${this.apiUrl}/users/logout`,{},{ withCredentials: true })
  }
}