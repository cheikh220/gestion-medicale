import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AppointmentsService, Appointment } from '../../services/appointments.service';
import { DoctorsService } from '../../services/doctors.service';
import { PaymentService, PaymentData } from '../../services/payment.service';
import { JustificatifService } from '../../services/justificatif.service';

@Component({
  selector: 'app-patient-dashboard',
  templateUrl: './patient-dashboard.component.html',
  styleUrls: ['./patient-dashboard.component.css']
})
export class PatientDashboardComponent implements OnInit {
  upcomingAppointments: Appointment[] = [];
  recentAppointments: Appointment[] = [];
  doctorsCount: number = 0;
  isLoading = true;
  selectedAppointment: Appointment | null = null;
  showPaymentModal = false;
  errorMessage: string = '';
  hasError: boolean = false;
  
  paymentForm: FormGroup;

  constructor(
    private appointmentsService: AppointmentsService,
    private doctorsService: DoctorsService,
    private paymentService: PaymentService,
    private justificatifService: JustificatifService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.paymentForm = this.fb.group({
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
      cardHolder: ['', [Validators.required, Validators.minLength(3)]],
      expiryDate: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]]
    });
  }

  get f() { return this.paymentForm.controls; }
  get cardNumber() { return this.paymentForm.get('cardNumber'); }
  get cardHolder() { return this.paymentForm.get('cardHolder'); }
  get expiryDate() { return this.paymentForm.get('expiryDate'); }
  get cvv() { return this.paymentForm.get('cvv'); }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.hasError = false;
    
    this.appointmentsService.getAppointments().subscribe({
      next: (response: any) => {
        let appointments: Appointment[] = [];
        
        if (Array.isArray(response)) {
          appointments = response;
        } else if (response && Array.isArray(response.data)) {
          appointments = response.data;
        } else if (response && response.appointments && Array.isArray(response.appointments)) {
          appointments = response.appointments;
        } else if (response && response.rendezvous && Array.isArray(response.rendezvous)) {
          appointments = response.rendezvous;
        }
        
        const today = new Date();
        this.upcomingAppointments = appointments
          .filter((apt: Appointment) => new Date(apt.date_rdv) >= today && apt.statut !== 'annule')
          .sort((a: Appointment, b: Appointment) => new Date(a.date_rdv).getTime() - new Date(b.date_rdv).getTime())
          .slice(0, 5);
        
        this.recentAppointments = appointments
          .filter((apt: Appointment) => new Date(apt.date_rdv) < today)
          .sort((a: Appointment, b: Appointment) => new Date(b.date_rdv).getTime() - new Date(a.date_rdv).getTime())
          .slice(0, 5);
        
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.message || 'Erreur lors du chargement des rendez-vous';
        this.hasError = true;
        this.isLoading = false;
      }
    });

    this.doctorsService.getDoctors().subscribe({
      next: (response: any) => {
        let doctors = [];
        
        if (Array.isArray(response)) {
          doctors = response;
        } else if (response && Array.isArray(response.data)) {
          doctors = response.data;
        } else if (response && response.doctors && Array.isArray(response.doctors)) {
          doctors = response.doctors;
        } else if (response && response.medecins && Array.isArray(response.medecins)) {
          doctors = response.medecins;
        }
        
        this.doctorsCount = doctors.length;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des médecins:', error);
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
    this.selectedAppointment = appointment;
    this.showPaymentModal = true;
    this.paymentForm.reset();
  }

  processPayment(): void {
    if (!this.selectedAppointment || this.paymentForm.invalid) return;

    const paymentData: PaymentData = {
      methode: 'carte',
      details_paiement: {
        cardNumber: this.paymentForm.value.cardNumber.replace(/\s/g, ''),
        cardHolder: this.paymentForm.value.cardHolder,
        expiryDate: this.paymentForm.value.expiryDate,
        cvv: this.paymentForm.value.cvv
      },
      amount: this.selectedAppointment.montant || 0
    };

    this.paymentService.processPayment(this.selectedAppointment.id, paymentData).subscribe({
      next: (response) => {
        alert('Paiement effectué avec succès !');
        this.showPaymentModal = false;
        this.selectedAppointment = null;
        this.loadDashboardData();
      },
      error: (error) => {
        console.error('Erreur lors du paiement:', error);
        alert('Erreur lors du traitement du paiement: ' + (error.message || 'Erreur inconnue'));
      }
    });
  }

  downloadJustificatif(appointmentId: number): void {
    this.justificatifService.downloadJustificatif(appointmentId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `justificatif-rdv-${appointmentId}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Erreur lors du téléchargement:', error);
        alert('Erreur lors du téléchargement du justificatif: ' + (error.message || 'Erreur inconnue'));
      }
    });
  }

  cancelAppointment(appointmentId: number): void {
    if (confirm('Êtes-vous sûr de vouloir annuler ce rendez-vous ?')) {
      this.appointmentsService.cancelAppointment(appointmentId).subscribe({
        next: () => {
          alert('Rendez-vous annulé avec succès');
          this.loadDashboardData();
        },
        error: (error) => {
          console.error('Erreur lors de l\'annulation:', error);
          alert('Erreur lors de l\'annulation du rendez-vous: ' + (error.message || 'Erreur inconnue'));
        }
      });
    }
  }

  closePaymentModal(): void {
    this.showPaymentModal = false;
    this.selectedAppointment = null;
    this.paymentForm.reset();
  }

  retryLoading(): void {
    this.loadDashboardData();
  }

  navigateToDoctors(): void {
    this.router.navigate(['/doctors']);
  }

  navigateToAppointments(): void {
    this.router.navigate(['/appointments']);
  }

  navigateToChatIA(): void {
    this.router.navigate(['/chat-ia']);
  }
}