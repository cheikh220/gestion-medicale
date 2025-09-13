// models/doctor.model.ts
import { Specialty } from './specialty.model';

export interface Doctor {
  id: number;
  user_id: number;
  specialite_id: number;
  numero_ordre: string;
  adresse_cabinet: string;
  ville: string;
  code_postal: string;
  tarif_consultation: number;
  horaires_travail?: string;
  created_at: string;
  updated_at: string;
  user?: {
    nom: string;
    prenom: string;
    email: string;
  };
  specialite?: Specialty;
}