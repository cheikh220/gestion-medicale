import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-access-denied',
  templateUrl: './access-denied.component.html',
  styleUrls: ['./access-denied.component.css']
})
export class AccessDeniedComponent {
  constructor(private authService: AuthService, private router: Router) {}

  goToDashboard(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      switch (user.type) {
        case 'patient':
          this.router.navigate(['/patient/dashboard']);
          break;
        case 'medecin':
          this.router.navigate(['/doctor/dashboard']);
          break;
        case 'admin':
          this.router.navigate(['/admin/dashboard']);
          break;
        default:
          this.router.navigate(['/']);
      }
    } else {
      this.router.navigate(['/login']);
    }
  }
}