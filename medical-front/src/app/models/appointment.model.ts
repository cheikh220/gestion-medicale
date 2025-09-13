// models/appointment.model.ts
export interface Appointment {
  id: number;
  patient_id: number;
  medecin_id: number;
  plage_horaire_id: number;
  date_rdv: string;
  heure_rdv: string;
  statut: 'en_attente' | 'confirme' | 'annule' | 'termine';
  mode_paiement: 'en_ligne' | 'au_cabinet';
  statut_paiement: 'en_attente' | 'paye' | 'rembourse';
  montant: number;
  reference_paiement?: string;
  motif?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
  
  // CORRECTION: Alignez avec ce que retourne réellement l'API
  medecin?: {
    user?: {
      nom: string;
      prenom: string;
    };
    specialite?: {
      nom: string;
    };
    adresse_cabinet?: string;
    ville?: string;
  };
  
  // CORRECTION: Simplifiez pour correspondre à l'API
  patient?: {
    nom: string;
    prenom: string;
    email?: string;    // ← Rendez optionnel
    telephone?: string; // ← Rendez optionnel
  };
}