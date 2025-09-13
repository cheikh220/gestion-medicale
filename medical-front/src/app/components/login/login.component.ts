import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  credentials = {
    email: '',
    password: ''
  };
  rememberMe = false;
  isLoading = false;
  errorMessage = '';
  showPassword = false;

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.credentials.email, this.credentials.password).subscribe({
      next: (response) => {
        this.isLoading = false;

   
        if (this.rememberMe) {
          localStorage.setItem('token', response.access_token); 
          localStorage.setItem('user', JSON.stringify(response.user));
        } else {
          sessionStorage.setItem('token', response.access_token);
          sessionStorage.setItem('user', JSON.stringify(response.user));
        }

  
        this.authService.redirectBasedOnUserType(response.user);
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Erreur de connexion';
        console.error('Login error:', error);
      }
    });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
    const passwordField = document.getElementById('password') as HTMLInputElement;
    if (passwordField) {
      passwordField.type = this.showPassword ? 'text' : 'password';
    }
  }
}