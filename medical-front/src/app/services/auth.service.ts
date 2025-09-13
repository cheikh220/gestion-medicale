import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { Router } from '@angular/router';

export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  type: 'patient' | 'medecin' | 'admin';
  telephone?: string;
  date_naissance?: string;
  medecin?: any;
}

interface AuthResponse {
  message: string;
  user: User;
  access_token: string;
  token_type: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8000/api';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser = this.currentUserSubject.asObservable();

  // Observable pour vérifier si l'utilisateur est connecté
  public isLoggedIn$: Observable<boolean> = this.currentUser.pipe(
    map(user => !!user)
  );

  constructor(private http: HttpClient, private router: Router) {
    this.loadUserFromStorage();
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Requested-With': 'XMLHttpRequest'
    });
  }

  private loadUserFromStorage(): void {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (token && user) {
      try {
        const parsedUser = JSON.parse(user);
        this.currentUserSubject.next(parsedUser);
      } catch (e) {
        console.error('Erreur de parsing user depuis localStorage', e);
        this.clearAuthData();
      }
    } else {
      this.clearAuthData();
    }
  }

  private clearAuthData(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
  }

  private handleError(error: HttpErrorResponse) {
    console.error('Erreur API:', error);

    if (error.status === 0) {
      return throwError(() => new Error('Erreur de connexion au serveur. Vérifiez que le serveur Laravel est bien lancé.'));
    }

    if (typeof error.error === 'string') {
      if (error.error.startsWith('<!DOCTYPE html>')) {
        return throwError(() => new Error('Le serveur a renvoyé du HTML. Vérifiez la config Laravel (accept JSON).'));
      }

      if (error.error.includes('syntax error')) {
        return throwError(() => new Error('Erreur de syntaxe Laravel. Consultez les logs.'));
      }
    }

    if (error.error && error.error.errors) {
      return throwError(() => error.error);
    }

    return throwError(() => new Error(
      error.error?.message || error.error?.error || `Erreur serveur (${error.status}) : ${error.message}`
    ));
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`,
      { email, password },
      { headers: this.getHeaders() }
    ).pipe(
      tap(response => {
        localStorage.setItem('token', response.access_token);
        localStorage.setItem('user', JSON.stringify(response.user));
        this.currentUserSubject.next(response.user);
        this.redirectBasedOnUserType(response.user);
      }),
      catchError(this.handleError)
    );
  }

  register(userData: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/register`,
      userData,
      {
        headers: this.getHeaders(),
        responseType: 'json' as const
      }
    ).pipe(
      tap(response => {
        localStorage.setItem('token', response.access_token);
        localStorage.setItem('user', JSON.stringify(response.user));
        this.currentUserSubject.next(response.user);
        this.redirectBasedOnUserType(response.user);
      }),
      catchError(this.handleError)
    );
  }

  logout(): Observable<any> {
    const token = this.getToken();

    if (!token) {
      this.clearAuthData();
      this.router.navigate(['/login']);
      return throwError(() => new Error('Aucun token trouvé'));
    }

    const headers = this.getHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.post(`${this.apiUrl}/logout`, {}, { headers }).pipe(
      tap(() => {
        this.clearAuthData();
        this.router.navigate(['/login']);
      }),
      catchError(err => {
        this.clearAuthData();
        this.router.navigate(['/login']);
        return this.handleError(err);
      })
    );
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return !!this.getToken() && !!this.getCurrentUser();
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.type === 'admin';
  }

  isMedecin(): boolean {
    const user = this.getCurrentUser();
    return user?.type === 'medecin';
  }

  isPatient(): boolean {
    const user = this.getCurrentUser();
    return user?.type === 'patient';
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  redirectBasedOnUserType(user?: User): void {
    const currentUser = user || this.getCurrentUser();
    if (!currentUser) return;

    switch (currentUser.type) {
      case 'patient':
        this.router.navigate(['/patient/dashboard'], { replaceUrl: true });
        break;
      case 'medecin':
        this.router.navigate(['/doctor/dashboard'], { replaceUrl: true });
        break;
      case 'admin':
        this.router.navigate(['/admin/dashboard'], { replaceUrl: true });
        break;
      default:
        this.router.navigate(['/']);
    }
  }
}
