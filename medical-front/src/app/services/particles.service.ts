import { Injectable, Renderer2, RendererFactory2 } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ParticlesService {
  private renderer: Renderer2;

  constructor(rendererFactory: RendererFactory2) {
    this.renderer = rendererFactory.createRenderer(null, null);
  }

  createParticles(): void {
    // Donner un peu de temps pour que le DOM se charge complètement
    setTimeout(() => {
      const container = document.getElementById('particlesContainer');
      
      if (!container) {
        console.warn('Container particlesContainer non trouvé, nouvelle tentative dans 500ms...');
        setTimeout(() => this.createParticles(), 500);
        return;
      }

      console.log('Création des particules...');
      
      // Nettoyer les particules existantes
      container.innerHTML = '';
      
      // Créer plus de particules pour un meilleur effet
      const particleCount = 25;
      
      for (let i = 0; i < particleCount; i++) {
        this.createParticle(container, i);
      }
      
      console.log(`${particleCount} particules créées avec succès`);
    }, 100);
  }

  private createParticle(container: HTMLElement, index: number): void {
    const particle = this.renderer.createElement('div');
    this.renderer.addClass(particle, 'particle');
    
    // Types d'animation et couleurs
    const types = ['float', 'drift', 'spin'];
    const colors = ['blue', 'purple', 'white'];
    
    const animationType = types[Math.floor(Math.random() * types.length)];
    const colorClass = colors[Math.floor(Math.random() * colors.length)];
    
    this.renderer.addClass(particle, animationType);
    this.renderer.addClass(particle, colorClass);
    
    // Propriétés aléatoires
    const size = 5 + Math.random() * 10;
    const left = Math.random() * 100;
    const top = Math.random() * 100;
    const duration = 5 + Math.random() * 10;
    const delay = Math.random() * 5;
    
    // Appliquer les styles
    this.renderer.setStyle(particle, 'width', `${size}px`);
    this.renderer.setStyle(particle, 'height', `${size}px`);
    this.renderer.setStyle(particle, 'left', `${left}%`);
    this.renderer.setStyle(particle, 'top', `${top}%`);
    this.renderer.setStyle(particle, 'animation-duration', `${duration}s`);
    this.renderer.setStyle(particle, 'animation-delay', `${delay}s`);
    
    this.renderer.appendChild(container, particle);
  }

  destroyParticles(): void {
    const container = document.getElementById('particlesContainer');
    if (container) {
      container.innerHTML = '';
    }
  }
}