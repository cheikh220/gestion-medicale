import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentService, PaymentData } from '../../services/payment.service';
import { AppointmentsService, Appointment } from '../../services/appointments.service';

@Component({
  selector: 'app-payment',
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.css']
})
export class PaymentComponent implements OnInit {
  appointmentId: number = 0;
  appointment: Appointment | null = null;
  paymentData: PaymentData = {
    methode: 'carte',
    details_paiement: {
      cardNumber: '',
      cardHolder: '',
      expiryDate: '',
      cvv: ''
    },
    amount: 0
  };
  isLoading = false;
  isProcessing = false;
  paymentStatus: 'pending' | 'success' | 'failed' = 'pending';

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private paymentService: PaymentService,
    private appointmentsService: AppointmentsService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.appointmentId = idParam ? parseInt(idParam) : 0;
    this.loadAppointment();
  }

  loadAppointment(): void {
    this.isLoading = true;
    this.appointmentsService.getAppointment(this.appointmentId).subscribe({
      next: (response: any) => {
        if (response && typeof response === 'object') {
          if (response.data) {
            this.appointment = response.data;
          } else if (response.appointment) {
            this.appointment = response.appointment;
          } else if (response.rendezvous) {
            this.appointment = response.rendezvous;
          } else {
            this.appointment = response;
          }
        }
        
        if (this.appointment) {
          this.paymentData.amount = this.appointment.montant || 0;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading appointment:', error);
        this.isLoading = false;
      }
    });
  }

  processPayment(): void {
    if (!this.validateForm()) {
      return;
    }

    this.isProcessing = true;

    const paymentPayload: PaymentData = {
      methode: 'carte',
      details_paiement: {
        cardNumber: this.paymentData.details_paiement?.cardNumber?.replace(/\s/g, '') || '',
        cardHolder: this.paymentData.details_paiement?.cardHolder || '',
        expiryDate: this.paymentData.details_paiement?.expiryDate || '',
        cvv: this.paymentData.details_paiement?.cvv || ''
      },
      amount: this.paymentData.amount
    };

    this.paymentService.simulateCinetPay(this.appointmentId, paymentPayload).subscribe({
      next: (response: any) => {
        this.isProcessing = false;
        
        let success = false;
        
        if (typeof response === 'boolean') {
          success = response;
        } else if (response && typeof response === 'object') {
          success = response.success || response.status === 'success';
        }
        
        if (success) {
          this.paymentStatus = 'success';
          this.updateAppointmentStatus('confirme', 'paye');
          
          setTimeout(() => {
            this.router.navigate(['/appointment-confirmation', this.appointmentId]);
          }, 2000);
        } else {
          this.paymentStatus = 'failed';
        }
      },
      error: (error) => {
        console.error('Payment error:', error);
        this.isProcessing = false;
        this.paymentStatus = 'failed';
      }
    });
  }

  updateAppointmentStatus(status: string, paymentStatus: string): void {
    this.appointmentsService.updateAppointmentStatus(this.appointmentId, status).subscribe({
      next: () => {
        console.log('Appointment status updated successfully');
      },
      error: (error) => {
        console.error('Error updating appointment status:', error);
      }
    });
  }

  validateForm(): boolean {
    const cleanCardNumber = this.paymentData.details_paiement?.cardNumber?.replace(/\s/g, '') || '';
    
    if (cleanCardNumber.length !== 16 || !/^\d+$/.test(cleanCardNumber)) {
      alert('Numéro de carte invalide. Doit contenir 16 chiffres.');
      return false;
    }
    
    if (!this.paymentData.details_paiement?.cardHolder?.trim()) {
      alert('Nom du titulaire de la carte requis');
      return false;
    }
    
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(this.paymentData.details_paiement?.expiryDate || '')) {
      alert('Date d\'expiration invalide. Format requis: MM/AA');
      return false;
    }
    
    if (!/^\d{3,4}$/.test(this.paymentData.details_paiement?.cvv || '')) {
      alert('CVV invalide. Doit contenir 3 ou 4 chiffres.');
      return false;
    }
    
    return true;
  }

  formatCardNumber(): void {
    if (this.paymentData.details_paiement?.cardNumber) {
      this.paymentData.details_paiement.cardNumber = this.paymentData.details_paiement.cardNumber
        .replace(/\s/g, '')
        .replace(/(\d{4})/g, '$1 ')
        .trim();
    }
  }

  formatExpiryDate(): void {
    if (this.paymentData.details_paiement?.expiryDate) {
      let value = this.paymentData.details_paiement.expiryDate.replace(/\D/g, '');
      
      if (value.length > 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
      }
      
      this.paymentData.details_paiement.expiryDate = value;
    }
  }

  cancelPayment(): void {
    this.router.navigate(['/appointments']);
  }
}