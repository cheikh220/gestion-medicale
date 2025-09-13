import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  
  constructor(private router: Router, public authService: AuthService) {}

  navigateToDoctors(): void {
    this.router.navigate(['/doctors']);
  }

  navigateToChat(): void {
    this.router.navigate(['/chat-ia']);
  }

navigateToAppointments(): void {
  if (this.authService.getCurrentUser()) { 
    this.router.navigate(['/appointments']);
  } else {
    this.router.navigate(['/login']);
  }
}
}