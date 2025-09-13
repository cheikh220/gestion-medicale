import { Component, OnInit } from '@angular/core';
import { AppointmentsService, Appointment } from '../../services/appointments.service';
import { PaymentService } from '../../services/payment.service';
import { JustificatifService } from '../../services/justificatif.service';
import { DateFormatService } from '../../services/date-format.service';

@Component({
  selector: 'app-appointments',
  templateUrl: './appointments.component.html',
  styleUrls: ['./appointments.component.css']
})
export class AppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  isLoading = true;

  constructor(
    public dateFormatService: DateFormatService,
    private appointmentsService: AppointmentsService,
    public paymentService: PaymentService,
    private justificatifService: JustificatifService
  ) {}

  ngOnInit(): void {
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.isLoading = true;
    this.appointmentsService.getAppointments().subscribe({
      next: (response: any) => {
        let appointmentsData = [];
        
        if (Array.isArray(response)) {
          appointmentsData = response;
        } else if (response && Array.isArray(response.data)) {
          appointmentsData = response.data;
        } else if (response && response.appointments && Array.isArray(response.appointments)) {
          appointmentsData = response.appointments;
        } else if (response && response.rendezvous && Array.isArray(response.rendezvous)) {
          appointmentsData = response.rendezvous;
        }
        
        this.appointments = appointmentsData;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading appointments:', error);
        this.isLoading = false;
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'confirme': return 'status-confirmed';
      case 'en_attente': return 'status-pending';
      case 'annule': return 'status-cancelled';
      case 'termine': return 'status-completed';
      default: return '';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'confirme': return 'Confirmé';
      case 'en_attente': return 'En attente';
      case 'annule': return 'Annulé';
      case 'termine': return 'Terminé';
      default: return status;
    }
  }

  payAppointment(appointment: Appointment): void {
    // Rediriger vers la page de paiement
    // this.router.navigate(['/payment', appointment.id]);
    alert(`Paiement pour le rendez-vous avec Dr. ${appointment.medecin?.user?.prenom} ${appointment.medecin?.user?.nom}`);
  }

  downloadJustificatif(appointment: Appointment): void {
    this.justificatifService.downloadJustificatif(appointment.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `justificatif-rdv-${appointment.id}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Erreur lors du téléchargement:', error);
        alert('Erreur lors du téléchargement du justificatif');
      }
    });
  }

  cancelAppointment(appointment: Appointment): void {
    if (confirm('Êtes-vous sûr de vouloir annuler ce rendez-vous ?')) {
      this.appointmentsService.cancelAppointment(appointment.id).subscribe({
        next: () => {
          alert('Rendez-vous annulé avec succès');
          this.loadAppointments(); // Recharger les données
        },
        error: (error) => {
          console.error('Erreur lors de l\'annulation:', error);
          alert('Erreur lors de l\'annulation du rendez-vous');
        }
      });
    }
  }

  createNewAppointment(): void {
    // Rediriger vers la page de prise de rendez-vous
    // this.router.navigate(['/doctors']);
    alert('Redirection vers la page de prise de rendez-vous');
  }
}