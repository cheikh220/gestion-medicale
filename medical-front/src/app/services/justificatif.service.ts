import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class JustificatifService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  generateJustificatif(rendezVousId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/rendez-vous/${rendezVousId}/justificatif`, {});
  }

  getJustificatif(rendezVousId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/rendez-vous/${rendezVousId}/justificatif`);
  }

  downloadJustificatif(rendezVousId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/rendez-vous/${rendezVousId}/justificatif/download`, {
      responseType: 'blob'
    });
  }
}