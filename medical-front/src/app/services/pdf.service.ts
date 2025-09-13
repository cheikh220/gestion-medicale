import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

@Injectable({
  providedIn: 'root'
})
export class PdfService {

  generateAppointmentCertificate(appointment: any): jsPDF {
    const doc = new jsPDF();
    
    // En-tête
    this.addHeader(doc);
    
    // Titre
    this.addTitle(doc, 'JUSTIFICATIF DE RENDEZ-VOUS MÉDICAL');
    
    // Informations de référence
    this.addReferenceInfo(doc, appointment);
    
    // Informations du patient
    this.addPatientInfo(doc, appointment);
    
    // Informations du médecin
    this.addDoctorInfo(doc, appointment);
    
    // Détails du rendez-vous
    this.addAppointmentDetails(doc, appointment);
    
    // Informations de paiement
    this.addPaymentInfo(doc, appointment);
    
    // QR Code (simulé)
    this.addQrCodeSection(doc, appointment);
    
    // Pied de page
    this.addFooter(doc);
    
    return doc;
  }

  private addHeader(doc: jsPDF): void {
    doc.setFontSize(20);
    doc.setTextColor(40, 53, 147);
    doc.text('MEDIPLATFORM', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text('Plateforme de rendez-vous médicaux en ligne', 105, 27, { align: 'center' });
  }

  private addTitle(doc: jsPDF, title: string): void {
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text(title, 105, 40, { align: 'center' });
    
    // Ligne de séparation
    doc.line(20, 45, 190, 45);
  }

  private addReferenceInfo(doc: jsPDF, appointment: any): void {
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Référence: ${appointment.reference_paiement || 'N/A'}`, 20, 55);
    doc.text(`Date d'émission: ${new Date().toLocaleDateString()}`, 20, 60);
  }

  private addPatientInfo(doc: jsPDF, appointment: any): void {
    const yStart = 75;
    
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold'); // ← Corrigé
    doc.text('INFORMATIONS DU PATIENT:', 20, yStart);
    
    doc.setFont('helvetica', 'normal'); // ← Corrigé
    doc.text(`Nom: ${appointment.patient?.nom || 'N/A'} ${appointment.patient?.prenom || 'N/A'}`, 20, yStart + 10);
    doc.text(`Email: ${appointment.patient?.email || 'N/A'}`, 20, yStart + 16);
    doc.text(`Téléphone: ${appointment.patient?.telephone || 'N/A'}`, 20, yStart + 22);
  }

  private addDoctorInfo(doc: jsPDF, appointment: any): void {
    const yStart = 110;
    
    doc.setFont('helvetica', 'bold'); // ← Corrigé
    doc.text('INFORMATIONS DU MÉDECIN:', 20, yStart);
    
    doc.setFont('helvetica', 'normal'); // ← Corrigé
    doc.text(`Dr. ${appointment.medecin?.user?.prenom || 'N/A'} ${appointment.medecin?.user?.nom || 'N/A'}`, 20, yStart + 10);
    doc.text(`Spécialité: ${appointment.medecin?.specialite?.nom || 'N/A'}`, 20, yStart + 16);
    doc.text(`Lieu: ${appointment.medecin?.adresse_cabinet || 'N/A'}, ${appointment.medecin?.ville || 'N/A'}`, 20, yStart + 22);
  }

  private addAppointmentDetails(doc: jsPDF, appointment: any): void {
    const yStart = 145;
    
    doc.setFont('helvetica', 'bold'); // ← Corrigé
    doc.text('DÉTAILS DU RENDEZ-VOUS:', 20, yStart);
    
    doc.setFont('helvetica', 'normal'); // ← Corrigé
    doc.text(`Date: ${new Date(appointment.date_rdv).toLocaleDateString()}`, 20, yStart + 10);
    doc.text(`Heure: ${appointment.heure_rdv}`, 20, yStart + 16);
    doc.text(`Statut: ${appointment.statut}`, 20, yStart + 22);
  }

  private addPaymentInfo(doc: jsPDF, appointment: any): void {
    const yStart = 175;
    
    doc.setFont('helvetica', 'bold'); // ← Corrigé
    doc.text('INFORMATIONS DE PAIEMENT:', 20, yStart);
    
    doc.setFont('helvetica', 'normal'); // ← Corrigé
    doc.text(`Montant: ${appointment.montant} FCFA`, 20, yStart + 10);
    doc.text(`Mode de paiement: ${appointment.mode_paiement === 'en_ligne' ? 'En ligne' : 'Au cabinet'}`, 20, yStart + 16);
    doc.text(`Statut paiement: ${appointment.statut_paiement}`, 20, yStart + 22);
  }

  private addQrCodeSection(doc: jsPDF, appointment: any): void {
    const yStart = 205;
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'normal'); // ← Corrigé
    doc.text('QR Code de vérification (simulé):', 20, yStart);
    doc.text(appointment.reference_paiement || 'REFERENCE', 20, yStart + 5);
  }

  private addFooter(doc: jsPDF): void {
    const pageHeight = doc.internal.pageSize.height;
    
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'normal'); // ← Corrigé
    doc.text('Ce document est un justificatif officiel de rendez-vous médical.', 105, pageHeight - 25, { align: 'center' });
    doc.text('MediPlatform © ' + new Date().getFullYear(), 105, pageHeight - 15, { align: 'center' });
  }

  downloadCertificate(appointment: any): void {
    const doc = this.generateAppointmentCertificate(appointment);
    const fileName = `justificatif-rdv-${appointment.reference_paiement || appointment.id}.pdf`;
    doc.save(fileName);
  }

  generateStatsReport(stats: any): void {
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold'); // ← Corrigé
    doc.text('RAPPORT STATISTIQUES - MEDIPLATFORM', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal'); // ← Corrigé
    doc.text(`Période: ${new Date().toLocaleDateString()}`, 105, 30, { align: 'center' });
    
    // Tableau des statistiques
    autoTable(doc, {
      startY: 40,
      head: [['Statistique', 'Valeur']],
      body: [
        ['Rendez-vous total', stats.total_appointments],
        ['Rendez-vous confirmés', stats.confirmed_appointments],
        ['Revenus totaux', stats.revenue + ' FCFA'],
        ['Médecins actifs', stats.active_doctors],
        ['Patients inscrits', stats.registered_patients],
        ['Justificatifs générés', stats.generated_certificates]
      ],
      theme: 'grid'
    });
    
    doc.save(`rapport-statistiques-${new Date().toISOString().split('T')[0]}.pdf`);
  }
}