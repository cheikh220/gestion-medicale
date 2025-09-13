import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DoctorsService} from '../../services/doctors.service';
import { Specialty } from '../../models/specialty.model';
import { Doctor } from '../../models/doctor.model';

@Component({
  selector: 'app-doctors',
  templateUrl: './doctors.component.html',
  styleUrls: ['./doctors.component.css']
})
export class DoctorsComponent implements OnInit {
  doctors: Doctor[] = [];
  filteredDoctors: Doctor[] = [];
  specialties: Specialty[] = [];
  searchTerm = {
    specialite: '',
    lieu: '',
    nom: ''
  };
  isLoading = true;
  hasSearched = false;

  constructor(
    private doctorsService: DoctorsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    //this.loadDoctors();
    this.loadSpecialties();
  }

  loadDoctors(): void {
    this.isLoading = true;
    this.doctorsService.getDoctors().subscribe({
      next: (response: any) => {
        let doctorsData = [];
        
        if (Array.isArray(response)) {
          doctorsData = response;
        } else if (response && Array.isArray(response.data)) {
          doctorsData = response.data;
        } else if (response && response.doctors && Array.isArray(response.doctors)) {
          doctorsData = response.doctors;
        } else if (response && response.medecins && Array.isArray(response.medecins)) {
          doctorsData = response.medecins;
        }
        
        this.doctors = doctorsData;
        this.filteredDoctors = doctorsData;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading doctors:', error);
        this.isLoading = false;
      }
    });
  }

  loadSpecialties(): void {
    this.doctorsService.getSpecialties().subscribe({
      next: (response: any) => {
        let specialtiesData = [];
        
        if (Array.isArray(response)) {
          specialtiesData = response;
        } else if (response && Array.isArray(response.data)) {
          specialtiesData = response.data;
        } else if (response && response.specialties && Array.isArray(response.specialties)) {
          specialtiesData = response.specialties;
        } else if (response && response.specialites && Array.isArray(response.specialites)) {
          specialtiesData = response.specialites;
        }
        
        this.specialties = specialtiesData;
      },
      error: (error) => console.error('Error loading specialties:', error)
    });
  }

// Correction dans doctors.component.ts
searchDoctors(): void {
  this.hasSearched = true;
  this.isLoading = true;

  const searchParams: any = {};

  if (this.searchTerm.specialite) {
    searchParams.specialite_id = this.searchTerm.specialite;
  }

  if (this.searchTerm.lieu) {
    searchParams.ville = this.searchTerm.lieu;
  }

  if (this.searchTerm.nom) {
    searchParams.nom = this.searchTerm.nom;
  }

  this.doctorsService.searchDoctors(searchParams).subscribe({
    next: (response: any) => {
      let doctorsData = [];

      if (Array.isArray(response)) {
        doctorsData = response;
      } else if (response && Array.isArray(response.data)) {
        doctorsData = response.data;
      } else if (response && response.doctors && Array.isArray(response.doctors)) {
        doctorsData = response.doctors;
      } else if (response && response.medecins && Array.isArray(response.medecins)) {
        doctorsData = response.medecins;
      }

      this.filteredDoctors = doctorsData;
      this.isLoading = false;
    },
    error: (error) => {
      console.error('Error searching doctors:', error);
      this.isLoading = false;
    }
  });
}



clearSearch(): void {
  this.searchTerm = {
    specialite: '',
    lieu: '',
    nom: ''
  };
  this.hasSearched = false;
  this.isLoading = true;
  
  // Recharger tous les médecins depuis l'API
  this.doctorsService.getDoctors().subscribe({
    next: (response: any) => {
      let doctorsData = [];
      
      if (Array.isArray(response)) {
        doctorsData = response;
      } else if (response && Array.isArray(response.data)) {
        doctorsData = response.data;
      } else if (response && response.doctors && Array.isArray(response.doctors)) {
        doctorsData = response.doctors;
      } else if (response && response.medecins && Array.isArray(response.medecins)) {
        doctorsData = response.medecins;
      }
      
      this.doctors = doctorsData;
      this.filteredDoctors = doctorsData;
      this.isLoading = false;
    },
    error: (error) => {
      console.error('Error loading doctors:', error);
      this.isLoading = false;
    }
  });
}

  takeAppointment(doctor: Doctor): void {
    this.router.navigate(['/book-appointment', doctor.id]);
  }

  getDoctorDisplayName(doctor: Doctor): string {
    if (!doctor.user) return 'Médecin';
    return `Dr. ${doctor.user.prenom} ${doctor.user.nom}`;
  }

  getSpecialtyName(doctor: Doctor): string {
    return doctor.specialite?.nom || 'Spécialité non spécifiée';
  }

  getLocation(doctor: Doctor): string {
    if (!doctor.ville && !doctor.adresse_cabinet) return 'Adresse non spécifiée';
    return `${doctor.ville || ''}${doctor.ville && doctor.adresse_cabinet ? ', ' : ''}${doctor.adresse_cabinet || ''}`;
  }


}