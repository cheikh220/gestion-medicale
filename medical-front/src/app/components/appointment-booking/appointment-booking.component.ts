import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { DoctorsService } from '../../services/doctors.service';
import { AppointmentsService } from '../../services/appointments.service';
import { Doctor } from '../../models/doctor.model';
import { DateFormatService } from '../../services/date-format.service';

@Component({
  selector: 'app-appointment-booking',
  templateUrl: './appointment-booking.component.html',
  styleUrls: ['./appointment-booking.component.css']
})
export class AppointmentBookingComponent implements OnInit {
  doctor: Doctor | null = null;
  selectedDate: string = '';
  selectedTime: string = '';
  selectedPlageHoraireId: number | null = null; // Nouveau: pour stocker l'ID
  availableSlots: any[] = []; // Changé pour stocker les objets complets
  paymentMethod: 'online' | 'cabinet' = 'online';
  isLoading = false;
  isBooking = false;
  errorMessage: string | null = null;

  constructor(
    private dateFormatService: DateFormatService,
    private route: ActivatedRoute,
    private router: Router,
    private doctorsService: DoctorsService,
    private appointmentsService: AppointmentsService
  ) {}

  ngOnInit(): void {
    console.log('Initialisation du composant de réservation');
    
    if (!this.doctorsService.isAuthenticated()) {
      console.log('Utilisateur non authentifié, redirection vers login');
      this.router.navigate(['/login']);
      return;
    }

    const doctorId = this.route.snapshot.paramMap.get('id');
    console.log('ID du médecin depuis URL:', doctorId);
    
    if (doctorId && !isNaN(parseInt(doctorId))) {
      this.loadDoctor(parseInt(doctorId));
    } else {
      this.errorMessage = 'ID du médecin invalide';
      console.error('ID du médecin non valide:', doctorId);
    }
  }

  loadDoctor(id: number): void {
    console.log('Chargement du médecin ID:', id);
    this.isLoading = true;
    this.errorMessage = null;
    
    this.doctorsService.getDoctor(id).subscribe({
      next: (doctor: Doctor) => {
        this.doctor = doctor;
        this.isLoading = false;
        console.log('Médecin chargé avec succès');
      },
      error: (error: HttpErrorResponse) => {
        console.error('Erreur détaillée lors du chargement:', error);
        this.isLoading = false;
        
        if (error.status === 404) {
          this.errorMessage = 'Médecin non trouvé';
        } else if (error.status === 401) {
          this.errorMessage = 'Session expirée';
          this.router.navigate(['/login']);
        } else {
          this.errorMessage = error.message || 'Erreur lors du chargement du médecin';
        }
      }
    });
  }

  onDateChange(): void {
    console.log('Date sélectionnée:', this.selectedDate);
    if (this.selectedDate && this.doctor) {
      this.loadAvailablePlagesHoraires();
    } else {
      this.availableSlots = [];
      this.selectedTime = '';
      this.selectedPlageHoraireId = null;
    }
  }

  loadAvailablePlagesHoraires(): void {
    if (!this.doctor) return;

    this.isLoading = true;
    this.doctorsService.getAvailablePlagesHoraires(this.doctor.id, this.selectedDate).subscribe({
      next: (plagesHoraires: any[]) => {
        this.availableSlots = plagesHoraires;
        console.log('Plages horaires disponibles:', this.availableSlots);
        this.isLoading = false;
      },
      error: (error: HttpErrorResponse) => {
        console.error('Erreur chargement plages horaires:', error);
        this.availableSlots = [];
        this.isLoading = false;
        this.errorMessage = 'Erreur lors du chargement des créneaux disponibles';
      }
    });
  }

onTimeSelectionChange(): void {
  // Lorsque l'utilisateur sélectionne une plage horaire
  const selectedSlot = this.availableSlots.find(slot => 
    `${slot.heure_debut} - ${slot.heure_fin}` === this.selectedTime
  );
  
  if (selectedSlot) {
    this.selectedPlageHoraireId = selectedSlot.id;
    console.log('Plage horaire sélectionnée ID:', this.selectedPlageHoraireId);
  }
}

bookAppointment(): void {
  if (!this.doctor || !this.selectedDate || !this.selectedTime || !this.selectedPlageHoraireId) {
    alert('Veuillez sélectionner une date et une heure');
    return;
  }

  this.isBooking = true;
  console.log('Début de la réservation');
  
  // Récupérez l'heure de début seulement depuis la plage horaire sélectionnée
  const selectedSlot = this.availableSlots.find(slot => 
    `${slot.heure_debut} - ${slot.heure_fin}` === this.selectedTime
  );
  
  if (!selectedSlot) {
    alert('Plage horaire non trouvée');
    this.isBooking = false;
    return;
  }

  const appointmentData = {
    medecin_id: this.doctor.id,
    plage_horaire_id: this.selectedPlageHoraireId,
    date_rdv: this.selectedDate,
    heure_rdv: selectedSlot.heure_debut, // Utilisez seulement l'heure de début
    mode_paiement: this.paymentMethod === 'online' ? 'en_ligne' : 'au_cabinet',
    motif: 'Consultation médicale'
  };

  console.log('Données de rendez-vous:', appointmentData);

  this.appointmentsService.createAppointment(appointmentData).subscribe({
    next: (response: any) => {
      console.log('Rendez-vous créé:', response);
      this.isBooking = false;
      
      if (this.paymentMethod === 'online') {
        this.router.navigate(['/payment', response.rendez_vous.id]);
      } else {
        this.router.navigate(['/appointment-confirmation', response.rendez_vous.id]);
      }
    },
    error: (error) => {
      console.error('Erreur lors de la réservation:', error);
      this.isBooking = false;
      
      // Afficher les détails d'erreur de validation
      if (error.error && error.error.errors) {
        const validationErrors = error.error.errors;
        let errorMessage = 'Erreurs de validation:\n';
        for (const field in validationErrors) {
          errorMessage += `${field}: ${validationErrors[field].join(', ')}\n`;
        }
        alert(errorMessage);
      } else {
        alert('Erreur lors de la prise de rendez-vous: ' + (error.message || 'Erreur inconnue'));
      }
    }
  });
}

  getMinDate(): string {
    return this.dateFormatService.getTomorrowDate();
  }

  getMaxDate(): string {
    return this.dateFormatService.getNextMonthDate();
  }


  retryLoadDoctor(): void {
    const doctorId = this.route.snapshot.paramMap.get('id');
    if (doctorId) {
      this.loadDoctor(parseInt(doctorId));
    }
  }
}