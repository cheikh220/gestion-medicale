import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-admin-stats',
  templateUrl: './admin-stats.component.html',
  styleUrls: ['./admin-stats.component.css']
})
export class AdminStatsComponent implements OnInit {
  stats: any = {
    total_appointments: 0,
    confirmed_appointments: 0,
    revenue: 0,
    active_doctors: 0,
    registered_patients: 0,
    generated_certificates: 0
  };
  
  appointmentsBySpecialty: any[] = [];
  revenueByMonth: any[] = [];
  isLoading = true;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadAppointmentsBySpecialty();
    this.loadRevenueByMonth();
  }

  loadStats(): void {
    this.adminService.getStats().subscribe({
      next: (stats) => {
        this.stats = stats;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading stats:', error);
        this.isLoading = false;
      }
    });
  }

  loadAppointmentsBySpecialty(): void {
    this.adminService.getSpecialitesStats().subscribe({
      next: (data) => {
        this.appointmentsBySpecialty = data;
      },
      error: (error) => {
        console.error('Error loading specialty stats:', error);
      }
    });
  }

  loadRevenueByMonth(): void {
    this.adminService.getPaiements().subscribe({
      next: (data) => {
        this.revenueByMonth = data;
      },
      error: (error) => {
        console.error('Error loading revenue stats:', error);
      }
    });
  }

  exportReports(): void {
    // Exporter les rapports en PDF ou Excel
    console.log('Exporting reports...');
  }
}