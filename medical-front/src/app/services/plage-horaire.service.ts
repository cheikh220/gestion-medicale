import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class PlageHoraireService {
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

  // Récupérer toutes les plages horaires avec filtres optionnels
  getPlagesHoraires(filters?: any): Observable<any[]> {
  let params = new HttpParams();
  
  if (filters) {
    if (filters.medecin_id) {
      params = params.set('medecin_id', filters.medecin_id.toString());
    }
    if (filters.date) {
      params = params.set('date', filters.date); // ← Date obligatoire
    }
    if (filters.disponible !== undefined) {
     params = params.set('disponible', filters.disponible.toString());
    }
  }

  console.log('📨 Requête plages horaires:', params.toString());

  return this.http.get<any>(`${this.apiUrl}/plages-horaires`, { 
    params, 
    headers: this.getHeaders()  
  }).pipe(
    map((response: any) => {
      console.log('🔍 Réponse API plages-horaires:', response);
      
      if (response && response.success && response.data) {
        return response.data;
      } else if (Array.isArray(response)) {
        return response;
      } else {
        console.warn('Format de réponse inattendu:', response);
        return [];
      }
    }),
    catchError((error) => {
      console.error('❌ Erreur dans getPlagesHoraires:', error);
      if (error.status === 422) {
        console.error('🚨 Erreurs de validation:', error.error.errors);
      }
      return throwError(() => error);
    })
  );
}

  // Créer une nouvelle plage horaire
  createPlageHoraire(plageData: any): Observable<any> {
    console.log('📤 Création plage horaire:', plageData);
    return this.http.post(`${this.apiUrl}/plages-horaires`, plageData, {
      headers: this.getHeaders()
    }).pipe(
      map((response: any) => {
        // Gérer le format de réponse
        if (response && response.success && response.data) {
          return response.data;
        } else {
          return response;
        }
      }),
      catchError((error) => {
        console.error('Erreur création plage horaire:', error);
        return throwError(() => error);
      })
    );
  }

  // Mettre à jour une plage horaire
  updatePlageHoraire(id: number, data: any): Observable<any> {
    if (!id) {
      return throwError(() => new Error('ID invalide'));
    }

    console.log('🔄 Mise à jour plage horaire ID:', id, data);
    
    return this.http.put(`${this.apiUrl}/plages-horaires/${id}`, data, {
      headers: this.getHeaders()
    }).pipe(
      map((response: any) => {
        if (response && response.success && response.data) {
          return response.data;
        } else {
          return response;
        }
      }),
      catchError((error) => {
        console.error('Erreur mise à jour plage horaire:', error);
        return throwError(() => error);
      })
    );
  }

  // Supprimer une plage horaire
  deletePlageHoraire(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/plages-horaires/${id}`, {
      headers: this.getHeaders()
    });
  }

  // Récupérer les plages horaires disponibles pour un médecin et une date
  getAvailableSlots(medecinId: number, date: string): Observable<any[]> {
    return this.getPlagesHoraires({
      medecin_id: medecinId,
      date: date,
      disponible: true
    });
  }
}