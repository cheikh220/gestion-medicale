// models/user.model.ts
export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  adresse?: string;
  date_naissance?: string;
  type: 'patient' | 'medecin' | 'admin';
  created_at: string;
  updated_at: string;
}