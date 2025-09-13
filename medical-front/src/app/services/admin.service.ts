import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

// Interfaces pour les réponses API
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface Stats {
  total_users: number;
  total_medecins: number;
  total_patients: number;
  total_rendez_vous: number;
  rendez_vous_confirmes: number;
  rendez_vous_annules: number;
  revenu_total: number;
  paiements_en_ligne: number;
  generated_certificates: number;
  specialites_count: number;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getStats(): Observable<Stats> {
    return this.http.get<ApiResponse<Stats>>(`${this.apiUrl}/admin/stats`).pipe(
      map(response => response.data),
      catchError(error => {
        console.error('❌ Erreur API stats:', error);
        return throwError(error);
      })
    );
  }

  getSpecialitesStats(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/admin/specialites-stats`).pipe(
      map(response => Array.isArray(response.data) ? response.data : [response.data]),
      catchError(error => {
        console.error('❌ Erreur API spécialités:', error);
        return throwError(error);
      })
    );
  }

  getPaiements(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/admin/paiements`).pipe(
      map(response => Array.isArray(response.data) ? response.data : [response.data]),
      catchError(error => {
        console.error('❌ Erreur API paiements:', error);
        return throwError(error);
      })
    );
  }

  getUsers(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/admin/users`).pipe(
      map(response => Array.isArray(response.data) ? response.data : [response.data]),
      catchError(error => {
        console.error('❌ Erreur API utilisateurs:', error);
        return throwError(error);
      })
    );
  }

  createUser(userData: any): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/admin/users`, userData).pipe(
      map(response => response.data),
      catchError(error => {
        console.error('❌ Erreur création utilisateur:', error);
        return throwError(error);
      })
    );
  }

  updateUser(id: number, userData: any): Observable<any> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/admin/users/${id}`, userData).pipe(
      map(response => response.data),
      catchError(error => {
        console.error('❌ Erreur mise à jour utilisateur:', error);
        return throwError(error);
      })
    );
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/admin/users/${id}`).pipe(
      map(response => response.data),
      catchError(error => {
        console.error('❌ Erreur suppression utilisateur:', error);
        return throwError(error);
      })
    );
  }

  getRevenueByMonth(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/admin/revenue-by-month`).pipe(
      map(response => Array.isArray(response.data) ? response.data : [response.data]),
      catchError(error => {
        console.error('❌ Erreur API revenus:', error);
        return throwError(error);
      })
    );
  }

  // NOUVELLES MÉTHODES POUR LES BOUTONS
  getUsersList(): Observable<any[]> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/admin/users`).pipe(
      map(response => Array.isArray(response.data) ? response.data : [response.data]),
      catchError(error => {
        console.error('❌ Erreur liste utilisateurs:', error);
        return throwError(error);
      })
    );
  }

  getAppointmentsList(): Observable<any[]> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/admin/rendez-vous`).pipe(
      map(response => Array.isArray(response.data) ? response.data : [response.data]),
      catchError(error => {
        console.error('❌ Erreur liste RDV:', error);
        return throwError(error);
      })
    );
  }

  getPaymentsList(): Observable<any[]> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/admin/paiements`).pipe(
      map(response => Array.isArray(response.data) ? response.data : [response.data]),
      catchError(error => {
        console.error('❌ Erreur liste paiements:', error);
        return throwError(error);
      })
    );
  }

  createDoctor(doctorData: any): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/admin/medecins`, doctorData).pipe(
      map(response => response.data),
      catchError(error => {
        console.error('❌ Erreur création médecin:', error);
        return throwError(error);
      })
    );
  }

  createSpeciality(specialityData: any): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/admin/specialites`, specialityData).pipe(
      map(response => response.data),
      catchError(error => {
        console.error('❌ Erreur création spécialité:', error);
        return throwError(error);
      })
    );
  }

  // NOUVELLES MÉTHODES POUR LES SPÉCIALITÉS
  getSpecialites(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/specialites`).pipe(
      map(response => Array.isArray(response.data) ? response.data : [response.data]),
      catchError(error => {
        console.error('❌ Erreur API spécialités:', error);
        return throwError(error);
      })
    );
  }

  updateSpeciality(id: number, specialityData: any): Observable<any> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/specialites/${id}`, specialityData).pipe(
      map(response => response.data),
      catchError(error => {
        console.error('❌ Erreur mise à jour spécialité:', error);
        return throwError(error);
      })
    );
  }

  deleteSpeciality(id: number): Observable<any> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/specialites/${id}`).pipe(
      map(response => response.data),
      catchError(error => {
        console.error('❌ Erreur suppression spécialité:', error);
        return throwError(error);
      })
    );
  }
}