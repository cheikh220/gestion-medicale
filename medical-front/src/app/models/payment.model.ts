export interface Payment {
  id: number;
  rendez_vous_id: number;
  reference: string;
  montant: number;
  methode: string;
  statut: 'en_attente' | 'succes' | 'echec' | 'rembourse';
  details_paiement?: any;
  date_paiement?: string;
  created_at: string;
  updated_at: string;
}