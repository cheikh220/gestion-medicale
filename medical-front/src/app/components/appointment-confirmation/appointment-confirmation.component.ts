import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppointmentsService } from '../../services/appointments.service';
import { PdfService } from '../../services/pdf.service';
import { NotificationService } from '../../services/notification.service';
import { DateFormatService } from '../../services/date-format.service';

@Component({
  selector: 'app-appointment-confirmation',
  templateUrl: './appointment-confirmation.component.html',
  styleUrls: ['./appointment-confirmation.component.css']
})
export class AppointmentConfirmationComponent implements OnInit {
  appointmentId: number = 0;
  appointment: any = null;
  isLoading = true;
  emailStatus: 'idle' | 'sending' | 'success' | 'error' = 'idle';
  emailError: string = '';

  constructor(
    private dateFormatService: DateFormatService,
    private route: ActivatedRoute,
    private router: Router,
    private appointmentsService: AppointmentsService,
    private pdfService: PdfService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.appointmentId = parseInt(this.route.snapshot.paramMap.get('id') || '0');
    this.loadAppointment();
  }

  formatDisplayDate(dateString: string): string {
    return this.dateFormatService.formatDisplayDate(dateString);
  }

  formatFullDate(dateString: string): string {
    return this.dateFormatService.formatFullDate(dateString);
  }

  formatDisplayTime(timeString: string): string {
    return this.dateFormatService.formatDisplayTime(timeString);
  }

  loadAppointment(): void {
    this.isLoading = true;
    this.appointmentsService.getAppointment(this.appointmentId).subscribe({
      next: (appointment) => {
        this.appointment = appointment;
        this.isLoading = false;
        console.log('Rendez-vous chargé:', this.appointment);
        
        // Vérifier que toutes les données nécessaires sont présentes
        this.checkEmailData();
      },
      error: (error) => {
        console.error('Error loading appointment:', error);
        this.isLoading = false;
      }
    });
  }

  checkEmailData(): void {
    if (this.appointment) {
    const requiredFields = [
      'patient.email',
      'patient.nom',
      'patient.prenom',
      'medecin.user.nom',
      'medecin.user.prenom',
      'medecin.specialite.nom',
      'date_rdv',
      'heure_rdv'
    ];

      const missingFields = requiredFields.filter(field => {
        const value = this.getNestedValue(this.appointment, field);
        return value === undefined || value === null || value === '';
      });

      if (missingFields.length > 0) {
        console.warn('Champs manquants pour l\'email:', missingFields);
        this.emailError = `Données incomplètes: ${missingFields.join(', ')}`;
      } else {
        this.sendConfirmationEmail();
      }
    }
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
  }

sendConfirmationEmail(): void {
  if (this.appointment) {
    this.emailStatus = 'sending';

    // ⚠️ n’envoyer que l’ID attendu par Laravel
    const payload = {
      appointment_id: this.appointment.id
    };

    this.notificationService.sendAppointmentConfirmation(payload).subscribe({
      next: (response) => {
        console.log('Email envoyé avec succès', response);
        this.emailStatus = 'success';
      },
      error: (error) => {
        console.error('Erreur envoi email:', error);
        this.emailStatus = 'error';

        if (error.error?.errors) {
          this.emailError = 'Erreurs de validation: ' + JSON.stringify(error.error.errors);
        } else {
          this.emailError = 'Erreur lors de l\'envoi de l\'email';
        }
      }
    });
  }
}


  downloadCertificate(): void {
    if (this.appointment) {
      this.pdfService.downloadCertificate(this.appointment);
    }
  }

  goToAppointments(): void {
    this.router.navigate(['/appointments']);
  }

  goToHome(): void {
    this.router.navigate(['/']);
  }

  retrySendEmail(): void {
    this.emailStatus = 'idle';
    this.emailError = '';
    this.sendConfirmationEmail();
  }
}