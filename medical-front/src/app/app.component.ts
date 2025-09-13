import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { AuthService } from './services/auth.service';
import { ParticlesService } from './services/particles.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements AfterViewInit, OnDestroy {
  title = 'MediPlatform';
  private particlesInterval: any;
  
  constructor(
    public authService: AuthService,
    private particlesService: ParticlesService
  ) {}
  
  ngAfterViewInit() {
    console.log('Initialisation des particules...');
    
    // Première tentative après un court délai
    setTimeout(() => {
      this.particlesService.createParticles();
    }, 300);
    
    // Recréer les particules périodiquement pour éviter qu'elles ne disparaissent
    this.particlesInterval = setInterval(() => {
      this.particlesService.createParticles();
    }, 30000); // Toutes les 30 secondes
  }
  
  ngOnDestroy() {
    // Nettoyer l'intervalle lorsque le composant est détruit
    if (this.particlesInterval) {
      clearInterval(this.particlesInterval);
    }
  }
}