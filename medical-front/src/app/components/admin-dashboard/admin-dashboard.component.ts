import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../services/admin.service';

interface Stats {
  total_users: number;
  total_medecins: number;
  total_patients: number;
  total_rendez_vous: number;
  rendez_vous_confirmes: number;
  rendez_vous_annules: number;
  revenu_total: number;
  paiements_en_ligne: number;
  generated_certificates: number;
  specialites_count: number;
}

@Component({
  selector: 'app-admin',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  stats: Stats = {
    total_users: 0,
    total_medecins: 0,
    total_patients: 0,
    total_rendez_vous: 0,
    rendez_vous_confirmes: 0,
    rendez_vous_annules: 0,
    revenu_total: 0,
    paiements_en_ligne: 0,
    generated_certificates: 0,
    specialites_count: 0
  };
  
  isLoading = true;
  currentView: string = 'dashboard';
  activeModal: string = '';
  usersList: any[] = [];
  appointmentsList: any[] = [];
  paymentsList: any[] = [];
  specialitesList: any[] = [];
  specialites: any[] = [];
  
  // Données pour les formulaires
  newDoctor = {
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    specialite_id: '',
    tarif_consultation: '',
    adresse_cabinet: '',
    ville: ''
  };

  newSpeciality = {
    nom: '',
    description: ''
  };

  editSpeciality = {
    id: null,
    nom: '',
    description: ''
  };

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadSpecialites();
  }

  loadStats(): void {
    this.adminService.getStats().subscribe({
      next: (stats) => {
        this.stats = stats;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading stats:', error);
        this.isLoading = false;
      }
    });
  }


  showDashboard(): void {
    this.currentView = 'dashboard';
  }

  loadUsersList(): void {
    this.adminService.getUsersList().subscribe({
      next: (users) => {
        this.usersList = Array.isArray(users) ? users : [];
        this.currentView = 'users';
      },
      error: (error) => {
        console.error('Erreur chargement utilisateurs:', error);
        this.usersList = [];
      }
    });
  }

loadAppointments(): void {
  this.adminService.getAppointmentsList().subscribe({
    next: (appointments) => {
      this.appointmentsList = Array.isArray(appointments) ? appointments : [];
      this.currentView = 'appointments';
    },
    error: (error) => {
      console.error('Erreur chargement rendez-vous:', error);
      this.appointmentsList = [];
    }
  });
}


loadPayments(): void {
  this.adminService.getPaymentsList().subscribe({
    next: (payments) => {
      this.paymentsList = Array.isArray(payments) ? payments : [];
      this.currentView = 'payments';
    },
    error: (error) => {
      console.error('Erreur chargement paiements:', error);
      this.paymentsList = [];
    }
  });
}



  loadSpecialites(): void {
    this.adminService.getSpecialites().subscribe({
      next: (specialites) => {
        this.specialites = specialites;
      },
      error: (error) => {
        console.error('Erreur chargement spécialités:', error);
      }
    });
  }


  loadSpecialitesList(): void {
    this.adminService.getSpecialites().subscribe({
      next: (specialites) => {
        this.specialitesList = Array.isArray(specialites) ? specialites : [];
        this.currentView = 'specialites';
      },
      error: (error) => {
        console.error('Erreur chargement spécialités:', error);
        this.specialitesList = [];
      }
    });
  }


  openModal(modalType: string): void {
    this.activeModal = modalType;
  }

  closeModal(): void {
    this.activeModal = '';
    this.newDoctor = { 
      nom: '', 
      prenom: '', 
      email: '', 
      telephone: '', 
      specialite_id: '',
      tarif_consultation: '',
      adresse_cabinet: '',
      ville: ''
    };
    this.newSpeciality = {
      nom: '',
      description: ''
    };
    this.editSpeciality = {
      id: null,
      nom: '',
      description: ''
    };
  }


  openEditSpecialityModal(specialite: any): void {
    this.editSpeciality = {
      id: specialite.id,
      nom: specialite.nom,
      description: specialite.description || ''
    };
    this.activeModal = 'editSpeciality';
  }


 addDoctor(): void {
  // Validation avant envoi
  if (!this.newDoctor.specialite_id) {
    alert('Veuillez sélectionner une spécialité');
    return;
  }

  // Convertir les valeurs numériques en nombres (IMPORTANT!)
  const doctorData = {
    ...this.newDoctor,
    specialite_id: Number(this.newDoctor.specialite_id), // Conversion en nombre
    tarif_consultation: Number(this.newDoctor.tarif_consultation) // Conversion en nombre
  };

  console.log('🔄 Données envoyées:', doctorData);
  
  this.adminService.createDoctor(doctorData).subscribe({
    next: (response) => {
      console.log('✅ Médecin créé:', response);
      alert('Médecin créé avec succès !');
      this.closeModal();
      this.loadUsersList();
    },
    error: (error) => {
      console.error('❌ Erreur complète création médecin:', error);
      
      if (error.error && error.error.message) {
        alert('Erreur: ' + error.error.message);
      } else if (error.error && error.error.errors) {
        const errors = Object.values(error.error.errors).flat();
        alert('Erreurs: ' + errors.join('\n'));
      } else {
        alert('Erreur lors de la création du médecin');
      }
    }
  });
}

  // AJOUTER UNE SPÉCIALITÉ
  addSpeciality(): void {
    this.adminService.createSpeciality(this.newSpeciality).subscribe({
      next: (response) => {
        console.log('✅ Spécialité créée:', response);
        alert('Spécialité créée avec succès !');
        this.closeModal();
        this.loadSpecialites();
        this.loadStats();
      },
      error: (error) => {
        console.error('❌ Erreur création spécialité:', error);
        if (error.error && error.error.message) {
          alert('Erreur: ' + error.error.message);
        } else {
          alert('Erreur lors de la création de la spécialité');
        }
      }
    });
  }

  // MODIFIER UNE SPÉCIALITÉ
  updateSpeciality(): void {
    if (!this.editSpeciality.id) return;
    
    this.adminService.updateSpeciality(this.editSpeciality.id, {
      nom: this.editSpeciality.nom,
      description: this.editSpeciality.description
    }).subscribe({
      next: (response) => {
        console.log('✅ Spécialité mise à jour:', response);
        alert('Spécialité mise à jour avec succès !');
        this.closeModal();
        this.loadSpecialites();
      },
      error: (error) => {
        console.error('❌ Erreur mise à jour spécialité:', error);
        alert('Erreur lors de la mise à jour de la spécialité');
      }
    });
  }

  // SUPPRIMER UNE SPÉCIALITÉ
  deleteSpeciality(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette spécialité ?')) {
      this.adminService.deleteSpeciality(id).subscribe({
        next: () => {
          alert('Spécialité supprimée avec succès !');
          this.loadSpecialites();
          this.loadStats();
        },
        error: (error) => {
          console.error('❌ Erreur suppression spécialité:', error);
          alert('Erreur lors de la suppression de la spécialité');
        }
      });
    }
  }

  // FORMATAGE DES NOMBRES
  formatNumber(num: number | undefined | null): string {
    if (num === undefined || num === null || isNaN(num)) {
      return '0';
    }
    
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    
    return num.toString();
  }
}