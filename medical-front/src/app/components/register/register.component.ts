import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  userData = {
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    date_naissance: '',
    password: '',
    password_confirmation: '', // ← Gardez le même nom ici pour le template
    type: ''
  };
  isLoading = false;
  errorMessage = '';
  validationErrors: any = {};

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.validationErrors = {};

    if (this.userData.password !== this.userData.password_confirmation) {
      this.errorMessage = 'Les mots de passe ne correspondent pas';
      this.isLoading = false;
      return;
    }

    // Préparer les données pour l'API
    const requestData = {
      nom: this.userData.nom,
      prenom: this.userData.prenom,
      email: this.userData.email,
      telephone: this.userData.telephone,
      date_naissance: this.userData.date_naissance,
      password: this.userData.password,
      password_confirmation: this.userData.password_confirmation, // ← Nom correct pour l'API
      type: this.userData.type
    };

    this.authService.register(requestData).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.router.navigate(['/login'], { 
          queryParams: { message: 'Inscription réussie! Vous pouvez maintenant vous connecter.' } 
        });
      },
      error: (error) => {
        this.isLoading = false;
        
        if (error.error && error.error.errors) {
          this.validationErrors = error.error.errors;
          this.errorMessage = 'Veuillez corriger les erreurs dans le formulaire';
        } else {
          this.errorMessage = error.error?.message || 'Erreur lors de l\'inscription';
        }
        
        console.error('Registration error:', error);
      }
    });
  }

  hasError(fieldName: string): boolean {
    return !!this.validationErrors[fieldName];
  }

  getError(fieldName: string): string {
    return this.validationErrors[fieldName] ? this.validationErrors[fieldName][0] : '';
  }
}