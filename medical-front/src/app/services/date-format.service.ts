import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DateFormatService {
  
  // Noms des mois en français
  private months = [
    'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 
    'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'
  ];

  private fullMonths = [
    'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
    'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'
  ];

  private days = [
    'dimanche', 'lundi', 'mardi', 'mercredi', 
    'jeudi', 'vendredi', 'samedi'
  ];

  // Convertir une date Laravel (YYYY-MM-DD) en format d'affichage (dd MMM yyyy)
  formatDisplayDate(dateString: string): string {
  if (!dateString) return 'Date invalide';

  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch (error) {
    return 'Date invalide';
  }
}


  // Convertir une date Laravel en format complet (lundi 12 janvier 2024)
formatFullDate(dateString: string): string {
  if (!dateString) return 'Date invalide';

  try {
    const date = new Date(dateString);
    const dayName = this.days[date.getDay()];
    const day = date.getDate();
    const month = this.fullMonths[date.getMonth()];
    const year = date.getFullYear();

    return `${dayName} ${day} ${month} ${year}`;
  } catch (error) {
    return 'Date invalide';
  }
}


  // Formater l'heure (de "HH:MM:SS" à "HH:MM")
  formatDisplayTime(timeString: string): string {
    if (!timeString) return '';
    
    // Si l'heure contient des secondes, on les enlève
    if (timeString.includes(':')) {
      const parts = timeString.split(':');
      return `${parts[0]}:${parts[1]}`;
    }
    
    return timeString;
  }

  // Convertir une date JavaScript en format Laravel (YYYY-MM-DD)
  toLaravelDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  }

  // Convertir une heure en format Laravel (HH:MM:SS)
  toLaravelTime(time: string): string {
    if (!time) return '00:00:00';
    
    if (time && !time.includes(':')) {
      return time + ':00';
    }
    
    // Si on a déjà HH:MM, ajouter :00
    if (time.split(':').length === 2) {
      return time + ':00';
    }
    
    return time;
  }

  // Vérifier si une date est au format valide (YYYY-MM-DD)
  isValidDate(dateString: string): boolean {
    return /^\d{4}-\d{2}-\d{2}$/.test(dateString);
  }

  // Obtenir la date du lendemain au format Laravel
  getTomorrowDate(): string {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return this.toLaravelDate(tomorrow);
  }

  // Obtenir la date dans un mois au format Laravel
  getNextMonthDate(): string {
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    return this.toLaravelDate(nextMonth);
  }
}