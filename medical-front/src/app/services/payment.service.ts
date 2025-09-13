import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, delay } from 'rxjs';

export interface PaymentData {
  methode: 'carte' | 'especes';
  details_paiement: {
    cardNumber: string;
    cardHolder: string;
    expiryDate: string;
    cvv: string;
  };
  amount: number;
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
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

  processPayment(appointmentId: number, paymentData: PaymentData): Observable<any> {
    const payload = {
      methode: paymentData.methode,
      details_paiement: paymentData.details_paiement
    };

    return this.http.post(`${this.apiUrl}/rendez-vous/${appointmentId}/paiement`, payload, {
      headers: this.getHeaders()
    });
  }

  simulateCinetPay(appointmentId: number, paymentData: PaymentData): Observable<any> {
    const isSuccess = Math.random() > 0.2;
    
    return of({
      success: isSuccess,
      message: isSuccess ? 'Paiement réussi' : 'Paiement échoué',
      transactionId: isSuccess ? 'TXN_' + Math.random().toString(36).substr(2, 9).toUpperCase() : null,
      amount: paymentData.amount
    }).pipe(delay(2000));
  }

  getPaymentStatus(appointmentId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/rendez-vous/${appointmentId}/paiement`, {
      headers: this.getHeaders()
    });
  }
}