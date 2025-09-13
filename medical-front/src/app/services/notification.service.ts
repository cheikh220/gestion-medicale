// notification.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  sendAppointmentConfirmation(appointmentData: any): Observable<any> {
  return this.http.post(`${this.apiUrl}/notifications/appointment-confirmation`, appointmentData);
}


  sendAppointmentReminder(appointmentData: any): Observable<any> {
    const emailData = {
      appointment_id: appointmentData.id
    };

    return this.http.post(`${this.apiUrl}/notifications/appointment-reminder`, emailData);
  }

  sendPaymentConfirmation(appointmentData: any): Observable<any> {
    const emailData = {
      appointment_id: appointmentData.id
    };

    return this.http.post(`${this.apiUrl}/notifications/payment-confirmation`, emailData);
  }
}
