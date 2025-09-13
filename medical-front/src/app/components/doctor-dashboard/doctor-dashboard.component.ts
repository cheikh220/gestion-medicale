import { Component, OnInit } from '@angular/core';
import { AppointmentsService, Appointment } from '../../services/appointments.service';
import { PlageHoraireService } from '../../services/plage-horaire.service';
import { AuthService } from '../../services/auth.service';
import { JustificatifService } from '../../services/justificatif.service';
import { PdfService } from '../../services/pdf.service';
import { catchError, finalize } from 'rxjs/operators';
import { throwError } from 'rxjs';

// Interface pour les détails du patient
interface PatientDetails {
  id: number;
  nom: string;
  prenom: string;
  email?: string;
  telephone?: string;
  date_naissance?: string;
  adresse?: string;
}

@Component({
  selector: 'app-doctor-dashboard',
  templateUrl: './doctor-dashboard.component.html',
  styleUrls: ['./doctor-dashboard.component.css']
})
export class DoctorDashboardComponent implements OnInit {
  selectedDate: string = '';
  todayAppointments: Appointment[] = [];
  upcomingAppointments: Appointment[] = [];
  timeSlots: any[] = [];
  totalRevenue = 0;
  
  newTimeSlot = {
    date: '',
    heure_debut: '',
    heure_fin: '',
    disponible: true
  };
  
  isLoading = true;
  hasError = false;
  errorMessage = '';
  isAddingTimeSlot = false;
  currentDoctorId: number | null = null;
  selectedPatient: PatientDetails | null = null;

  constructor(
    private appointmentsService: AppointmentsService,
    private plageHoraireService: PlageHoraireService,
    private authService: AuthService,
    private justificatifService: JustificatifService,
    private pdfService: PdfService
  ) {}

  ngOnInit(): void {
    console.log('Dashboard loaded');
  this.loadDoctorData();
  }

  debugTimeSlots(): void {
  console.log('Plages horaires:', this.timeSlots);
  this.timeSlots.forEach((slot, index) => {
    console.log(`Slot ${index}:`, slot);
    console.log(`Slot ${index} ID:`, slot.id);
  });
}
  getFilteredTimeSlots(): any[] {
  if (!this.selectedDate) {
    return this.timeSlots; // si aucune date sélectionnée, afficher tout
  }

  return this.timeSlots.filter(slot => slot.date === this.selectedDate);
}


  loadDoctorData(): void {
    this.isLoading = true;
    this.hasError = false;
    
    // Récupérer l'ID du médecin connecté
    const user = this.authService.getCurrentUser();
    if (user && user.medecin) {
      this.currentDoctorId = user.medecin.id;
    }

    // Charger les rendez-vous du médecin
    this.appointmentsService.getAppointments().subscribe({
      next: (appointments) => {
        const today = new Date().toISOString().split('T')[0];
        
        // Filtrer les rendez-vous de ce médecin
        const doctorAppointments = appointments.filter((apt: Appointment) => 
          apt.medecin_id === this.currentDoctorId
        );

        this.todayAppointments = doctorAppointments.filter((apt: Appointment) => 
          apt.date_rdv === today && apt.statut !== 'annule'
        );
        
        this.upcomingAppointments = doctorAppointments.filter((apt: Appointment) => 
          apt.date_rdv > today && apt.statut !== 'annule'
        );
        
        // Calculer le revenu du mois
        this.calculateMonthlyRevenue(doctorAppointments);
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading appointments:', error);
        this.hasError = true;
        this.errorMessage = 'Erreur lors du chargement des rendez-vous';
        this.isLoading = false;
      }
    });

    // Charger les plages horaires
    this.loadTimeSlots();
  }

  

loadTimeSlots(): void {
  if (!this.currentDoctorId) return;

  // Dates dynamiques : aujourd'hui + 7 jours suivants
  const datesToLoad: string[] = [];
  const today = new Date();
  
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(today.getDate() + i);
    datesToLoad.push(date.toISOString().split('T')[0]);
  }

  console.log('📅 Chargement des dates:', datesToLoad);

  const allSlots: any[] = [];
  let completedRequests = 0;

  datesToLoad.forEach(date => {
    this.plageHoraireService.getPlagesHoraires({
      medecin_id: this.currentDoctorId,
      date: date
    }).subscribe({
      next: (slots) => {
        allSlots.push(...slots);
        completedRequests++;
        
        if (completedRequests === datesToLoad.length) {
          this.timeSlots = allSlots;
          console.log('✅ Plages chargées:', this.timeSlots.length);
        }
      },
      error: (error) => {
        console.error(`❌ Erreur date ${date}:`, error);
        completedRequests++;
        
        if (completedRequests === datesToLoad.length) {
          this.timeSlots = allSlots;
        }
      }
    });
  });
}
calculateMonthlyRevenue(appointments: Appointment[]): void {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const monthlyAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.date_rdv);
    return aptDate.getMonth() === currentMonth && 
           aptDate.getFullYear() === currentYear &&
           apt.statut_paiement === 'paye';
  });


  this.totalRevenue = monthlyAppointments.reduce(
    (total, apt) => {
      const montant = Number(apt.montant) || 0;
      return total + montant;
    },
    0
  );
  
  console.log('💰 Revenu calculé:', this.totalRevenue);
}


  addTimeSlot(): void {
    if (!this.currentDoctorId) return;

    const timeSlotData = {
      ...this.newTimeSlot,
      medecin_id: this.currentDoctorId
    };

    this.plageHoraireService.createPlageHoraire(timeSlotData).subscribe({
      next: (response) => {
        this.timeSlots.push(response);
        this.newTimeSlot = {
          date: '',
          heure_debut: '',
          heure_fin: '',
          disponible: true
        };
        this.isAddingTimeSlot = false;
      },
      error: (error) => {
        console.error('Error creating time slot:', error);
        this.hasError = true;
        this.errorMessage = 'Erreur lors de la création de la plage horaire';
      }
    });
  }

updateTimeSlotAvailability(slot: any, disponible: boolean): void {
  // Utiliser l'objet slot directement au lieu de slot.id
  const slotId = slot.id;
  
  if (!slotId) {
    console.error('❌ ID de plage horaire invalide:', slot);
    console.log('🔍 Slot object:', slot);
    this.hasError = true;
    this.errorMessage = 'ID de plage horaire invalide';
    return;
  }

  console.log('🔄 Mise à jour plage horaire ID:', slotId, 'Disponible:', disponible);

  this.plageHoraireService.updatePlageHoraire(slotId, { disponible })
    .subscribe({
      next: () => {
        console.log('✅ Plage horaire mise à jour');
        const updatedSlot = this.timeSlots.find(s => s.id === slotId);
        if (updatedSlot) {
          updatedSlot.disponible = disponible;
        }
        this.hasError = false;
      },
      error: (error) => {
        console.error('❌ Error updating time slot:', error);
        this.hasError = true;
        this.errorMessage = 'Erreur lors de la mise à jour de la plage horaire';
      }
    });
}
  deleteTimeSlot(slotId: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette plage horaire ?')) {
      this.plageHoraireService.deletePlageHoraire(slotId).subscribe({
        next: () => {
          this.timeSlots = this.timeSlots.filter(slot => slot.id !== slotId);
        },
        error: (error) => {
          console.error('Error deleting time slot:', error);
          this.hasError = true;
          this.errorMessage = 'Erreur lors de la suppression de la plage horaire';
        }
      });
    }
  }

  updateAppointmentStatus(appointmentId: number, status: 'en_attente' | 'confirme' | 'annule' | 'termine'): void {
    this.appointmentsService.updateAppointmentStatus(appointmentId, status).subscribe({
      next: () => {
        // Mettre à jour localement les rendez-vous
        this.updateLocalAppointmentStatus(appointmentId, status);
      },
      error: (error) => {
        console.error('Error updating status:', error);
        this.hasError = true;
        this.errorMessage = 'Erreur lors de la mise à jour du statut';
      }
    });
  }

  updateLocalAppointmentStatus(appointmentId: number, newStatus: 'en_attente' | 'confirme' | 'annule' | 'termine'): void {
    const updateAppointmentInList = (list: Appointment[]) => {
      const appointment = list.find(a => a.id === appointmentId);
      if (appointment) {
        appointment.statut = newStatus;
      }
    };
    
    updateAppointmentInList(this.todayAppointments);
    updateAppointmentInList(this.upcomingAppointments);
  }

  downloadJustificatif(appointmentId: number): void {
    this.appointmentsService.getAppointment(appointmentId).subscribe({
      next: (appointment) => {
        this.pdfService.downloadCertificate(appointment);
      },
      error: (error) => {
        console.error('Error downloading certificate:', error);
        this.hasError = true;
        this.errorMessage = 'Erreur lors du téléchargement du justificatif';
      }
    });
  }

  viewPatientDetails(patient: any): void {
    this.selectedPatient = patient as PatientDetails;
  }

  closeModal(): void {
    this.selectedPatient = null;
  }

  getMinDate(): string {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  }

  getStatusText(status: string): string {
    const statusMap: {[key: string]: string} = {
      'en_attente': 'En attente',
      'confirme': 'Confirmé',
      'annule': 'Annulé',
      'termine': 'Terminé'
    };
    return statusMap[status] || status;
  }

  getPaymentStatusText(status: string): string {
    const statusMap: {[key: string]: string} = {
      'en_attente': 'En attente',
      'paye': 'Payé',
      'rembourse': 'Remboursé'
    };
    return statusMap[status] || status;
  }


  getPaymentStatusClass(status: string): string {
    const classMap: {[key: string]: string} = {
      'en_attente': 'status-pending',
      'paye': 'status-confirmed',
      'rembourse': 'status-cancelled'
    };
    return classMap[status] || '';
  }

  retryLoading(): void {
    this.loadDoctorData();
  }

  refreshData(): void {
    this.loadDoctorData();
    this.loadTimeSlots();
  }

  viewAllAppointments(): void {
    // Navigation vers la page de tous les rendez-vous (à implémenter)
    console.log('Navigation vers tous les rendez-vous');
  }
}