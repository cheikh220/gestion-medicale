import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Appointment {
  id: number;
  patient_id: number;
  medecin_id: number;
  plage_horaire_id: number;
  date_rdv: string;
  heure_rdv: string;
  statut: 'en_attente' | 'confirme' | 'annule' | 'termine';
  mode_paiement: 'en_ligne' | 'au_cabinet';
  statut_paiement: 'en_attente' | 'paye' | 'rembourse';
  montant?: number;
  reference_paiement?: string;
  motif?: string;
  medecin?: {
    user: {
      nom: string;
      prenom: string;
    };
    specialite: {
      nom: string;
    };
    adresse_cabinet: string;
    ville: string;
  };
  patient?: {
    nom: string;
    prenom: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AppointmentsService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    });
  }

  getAppointments(): Observable<Appointment[]> {
  return this.http.get<any>(`${this.apiUrl}/rendez-vous`, { 
    headers: this.getHeaders() 
  }).pipe(
    map(response => {
      // La réponse est paginée, donc on va chercher dans rendez_vous.data
      if (response?.rendez_vous?.data && Array.isArray(response.rendez_vous.data)) {
        return response.rendez_vous.data as Appointment[];
      }
      // Sinon on retourne un tableau vide pour éviter les erreurs
      return [];
    }),
    catchError(this.handleError)
  );
}


  getAppointment(id: number): Observable<any> {
  return this.http.get<any>(`${this.apiUrl}/rendez-vous/${id}`, { 
    headers: this.getHeaders() 
  }).pipe(
    map(response => response.rendez_vous || response), // Extrait rendez_vous si présent
    catchError(this.handleError)
  );
}

updatePlageHoraire(id: number, data: any): Observable<any> {

  if (!id) {
    return throwError(() => new Error('ID de plage horaire invalide'));
  }

  return this.http.put(`${this.apiUrl}/plages-horaires/${id}`, data, {
    headers: this.getHeaders()
  }).pipe(
    catchError(this.handleError)
  );
}

  createAppointment(appointmentData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/rendez-vous`, appointmentData, { 
      headers: this.getHeaders() 
    }).pipe(
      catchError(this.handleError)
    );
  }

  updateAppointmentStatus(id: number, status: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/rendez-vous/${id}/status`, 
      { statut: status }, 
      { headers: this.getHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  cancelAppointment(id: number): Observable<any> {
    return this.updateAppointmentStatus(id, 'annule');
  }

  private handleError(error: any) {
    console.error('Erreur dans AppointmentsService:', error);
    let errorMessage = 'Une erreur est survenue';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Erreur: ${error.error.message}`;
    } else if (error.status === 0) {
      errorMessage = 'Impossible de se connecter au serveur';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    return throwError(() => new Error(errorMessage));
  }
}