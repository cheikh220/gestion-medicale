import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { PatientDashboardComponent } from './patient-dashboard.component';
import { AppointmentsService } from '../../services/appointments.service';
import { DoctorsService } from '../../services/doctors.service';
import { PaymentService } from '../../services/payment.service';
import { JustificatifService } from '../../services/justificatif.service';

@NgModule({
  declarations: [PatientDashboardComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild([
      { path: '', component: PatientDashboardComponent }
    ])
  ],
  providers: [
    AppointmentsService,
    DoctorsService,
    PaymentService,
    JustificatifService
  ]
})
export class PatientDashboardModule { }