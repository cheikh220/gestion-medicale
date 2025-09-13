import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { DoctorDashboardComponent } from './components/doctor-dashboard/doctor-dashboard.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { DoctorsComponent } from './components/doctors/doctors.component';
import { AppointmentsComponent } from './components/appointments/appointments.component';
import { PaymentComponent } from './components/payment/payment.component';
import { AppointmentConfirmationComponent } from './components/appointment-confirmation/appointment-confirmation.component';
import { AppointmentBookingComponent } from './components/appointment-booking/appointment-booking.component';
import { ChatIaComponent } from './components/chat-ia/chat-ia.component';
import { AuthGuard } from './guards/auth.guard';
import { PatientGuard } from './guards/patient.guard';
import { DoctorGuard } from './guards/doctor.guard';
import { AdminGuard } from './guards/admin.guard';
import { AccessDeniedComponent } from './components/access-denied/access-denied.component';

const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'access-denied', component: AccessDeniedComponent },
  
  // Lazy loading pour le dashboard patient
  { 
    path: 'patient/dashboard', 
    loadChildren: () => import('./components/patient-dashboard/patient-dashboard.module').then(m => m.PatientDashboardModule),
    canActivate: [AuthGuard, PatientGuard] 
  },
  
  // Autres routes...
  { path: 'doctor/dashboard', component: DoctorDashboardComponent, canActivate: [AuthGuard, DoctorGuard] },
  { path: 'admin/dashboard', component: AdminDashboardComponent, canActivate: [AuthGuard, AdminGuard] },
  { path: 'doctors', component: DoctorsComponent, canActivate: [AuthGuard] },
  { path: 'appointments', component: AppointmentsComponent, canActivate: [AuthGuard] },
  { path: 'chat-ia', component: ChatIaComponent, canActivate: [AuthGuard] },
  { path: 'book-appointment/:id', component: AppointmentBookingComponent, canActivate: [AuthGuard] },
  { path: 'payment/:id', component: PaymentComponent, canActivate: [AuthGuard] },
  { path: 'appointment-confirmation/:id', component: AppointmentConfirmationComponent, canActivate: [AuthGuard] },
  
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }