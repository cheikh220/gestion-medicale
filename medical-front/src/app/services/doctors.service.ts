import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map,catchError } from 'rxjs/operators';
import { Doctor } from '../models/doctor.model';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class DoctorsService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  // Méthode pour obtenir les headers d'authentification
  private getAuthHeaders(): HttpHeaders | null {
    const token = localStorage.getItem('token');
    
    if (!token) {
      console.error('Aucun token trouvé. Redirection vers login...');
      this.router.navigate(['/login']);
      return null;
    }
    
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });
  }

  // Gestion centralisée des erreurs
private handleError(error: HttpErrorResponse): Observable<never> {
  console.error('Erreur API DoctorsService:', error);
  
  if (error.status === 0) {
    return throwError(() => new Error('Serveur inaccessible. Vérifiez que le serveur Laravel est démarré.'));
  } else if (error.status === 401) {
    this.router.navigate(['/login']);
    return throwError(() => new Error('Session expirée. Veuillez vous reconnecter.'));
  } else if (error.status === 403) {
    return throwError(() => new Error('Accès refusé. Permissions insuffisantes.'));
  } else if (error.status === 404) {
    return throwError(() => new Error('Ressource non trouvée.'));
  } else if (error.status === 422) {
    // Erreur de validation - afficher les détails
    const validationErrors = error.error.errors;
    let errorMessage = 'Erreurs de validation:\n';
    
    if (validationErrors) {
      for (const field in validationErrors) {
        errorMessage += `${field}: ${validationErrors[field].join(', ')}\n`;
      }
    } else {
      errorMessage = error.error.message || 'Erreur de validation';
    }
    
    return throwError(() => new Error(errorMessage));
  } else if (error.status === 500) {
    return throwError(() => new Error('Erreur interne du serveur. Veuillez réessayer plus tard.'));
  }

  if (error.error && error.error.message) {
    return throwError(() => new Error(error.error.message));
  }

  return throwError(() => new Error('Une erreur est survenue lors de la communication avec le serveur.'));
}

  // Obtenir tous les médecins
getDoctors(): Observable<Doctor[]> {
  const headers = this.getAuthHeaders();

  if (!headers) {
    return throwError(() => new Error('Utilisateur non authentifié'));
  }

  return this.http.get<any>(`${this.apiUrl}/medecins`, { headers }).pipe(
    map(response => {
      console.log('Réponse brute /medecins:', response);

      const doctors = response?.medecins?.data;

      if (Array.isArray(doctors)) {
        return doctors;
      }

      console.warn('Format inattendu de la réponse getDoctors:', response);
      return [];
    }),
    catchError((error: HttpErrorResponse) => this.handleError(error))
  );
}



  // Obtenir un médecin spécifique
getDoctor(id: number): Observable<Doctor> {
  console.log('Tentative de récupération du médecin ID:', id);
  
  const headers = this.getAuthHeaders();
  
  if (!headers) {
    console.error('Headers non disponibles - utilisateur non authentifié');
    return throwError(() => new Error('Utilisateur non authentifié'));
  }

  return this.http.get<any>(`${this.apiUrl}/medecins/${id}`, {
    headers: headers
  }).pipe(
    map(response => {
      // Extrait l'objet médecin de la réponse
      const doctor = response.medecin || response;
      console.log('Médecin extrait dans le service:', doctor);
      return doctor;
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('Erreur détaillée getDoctor:', error);
      return this.handleError(error);
    })
  );
}

  // Rechercher des médecins
  searchDoctors(params: any): Observable<Doctor[]> {
    const headers = this.getAuthHeaders();
    
    if (!headers) {
      return throwError(() => new Error('Utilisateur non authentifié'));
    }

    let httpParams = new HttpParams();
    
    if (params.specialite_id) {
      httpParams = httpParams.set('specialite_id', params.specialite_id.toString());
    }
    if (params.ville) {
      httpParams = httpParams.set('ville', params.ville);
    }
    if (params.nom) {
      httpParams = httpParams.set('nom', params.nom);
    }

    return this.http.get<Doctor[]>(`${this.apiUrl}/medecins/search`, { 
      params: httpParams,
      headers: headers
    }).pipe(
      catchError((error: HttpErrorResponse) => this.handleError(error))
    );
  }

  // Obtenir les spécialités
  getSpecialties(): Observable<any[]> {
    const headers = this.getAuthHeaders();
    
    if (!headers) {
      return throwError(() => new Error('Utilisateur non authentifié'));
    }

    return this.http.get<any[]>(`${this.apiUrl}/specialites`, {
      headers: headers
    }).pipe(
      catchError((error: HttpErrorResponse) => this.handleError(error))
    );
  }

  // Obtenir les créneaux disponibles
  getAvailableSlots(medecinId: number, date: string): Observable<any[]> {
    const headers = this.getAuthHeaders();
    
    if (!headers) {
      return throwError(() => new Error('Utilisateur non authentifié'));
    }

    let httpParams = new HttpParams()
      .set('medecin_id', medecinId.toString())
      .set('date', date)
      .set('disponible', 'true');

    return this.http.get<any[]>(`${this.apiUrl}/plages-horaires`, {
      params: httpParams,
      headers: headers
    }).pipe(
      catchError((error: HttpErrorResponse) => this.handleError(error))
    );
  }

  // Créer un médecin (admin)
  createDoctor(doctorData: any): Observable<Doctor> {
    const headers = this.getAuthHeaders();
    
    if (!headers) {
      return throwError(() => new Error('Utilisateur non authentifié'));
    }

    return this.http.post<Doctor>(`${this.apiUrl}/medecins`, doctorData, {
      headers: headers
    }).pipe(
      catchError((error: HttpErrorResponse) => this.handleError(error))
    );
  }

  // Mettre à jour un médecin (admin)
  updateDoctor(id: number, doctorData: any): Observable<Doctor> {
    const headers = this.getAuthHeaders();
    
    if (!headers) {
      return throwError(() => new Error('Utilisateur non authentifié'));
    }

    return this.http.put<Doctor>(`${this.apiUrl}/medecins/${id}`, doctorData, {
      headers: headers
    }).pipe(
      catchError((error: HttpErrorResponse) => this.handleError(error))
    );
  }

  // Supprimer un médecin (admin)
  deleteDoctor(id: number): Observable<any> {
    const headers = this.getAuthHeaders();
    
    if (!headers) {
      return throwError(() => new Error('Utilisateur non authentifié'));
    }

    return this.http.delete(`${this.apiUrl}/medecins/${id}`, {
      headers: headers
    }).pipe(
      catchError((error: HttpErrorResponse) => this.handleError(error))
    );
  }

  // Méthode utilitaire pour vérifier l'authentification
  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  // Méthode pour obtenir le token (utile pour le débogage)
  getToken(): string | null {
    return localStorage.getItem('token');
  }

getAvailablePlagesHoraires(medecinId: number, date: string): Observable<any[]> {
  const headers = this.getAuthHeaders();
  
  if (!headers) {
    return throwError(() => new Error('Utilisateur non authentifié'));
  }

  const params = new HttpParams()
    .set('medecin_id', medecinId.toString())
    .set('date', date);

  return this.http.get<any>(`${this.apiUrl}/plages-horaires`, {
    params: params,
    headers: headers
  }).pipe(
    map((response: any) => {
      // Extrayez le tableau de données de la réponse
      if (response && response.data) {
        return response.data; // Si Laravel retourne {data: [...]}
      } else if (Array.isArray(response)) {
        return response; // Si Laravel retourne directement un tableau
      } else {
        console.warn('Format de réponse inattendu:', response);
        return [];
      }
    }),
    catchError((error: HttpErrorResponse) => {
      console.error('Erreur détaillée getAvailablePlagesHoraires:', error);
      return this.handleError(error);
    })
  );
}
}