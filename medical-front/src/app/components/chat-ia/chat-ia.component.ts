import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { ChatIaService } from '../../services/chat-ia.service';

interface ChatMessage {
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

@Component({
  selector: 'app-chat-ia',
  templateUrl: './chat-ia.component.html',
  styleUrls: ['./chat-ia.component.css']
})
export class ChatIaComponent implements OnInit {
  @ViewChild('chatMessages') private chatMessagesContainer!: ElementRef;
  @ViewChild('chatInput') private chatInput!: ElementRef;

  messages: ChatMessage[] = [
    {
      type: 'ai',
      content: 'Bonjour ! Je suis votre assistant IA médical. Je peux vous aider avec des questions générales sur la santé et vous guider dans l\'utilisation de la plateforme. Comment puis-je vous aider aujourd\'hui ?',
      timestamp: new Date()
    }
  ];
  userMessage = '';
  isLoading = false;

  constructor(private chatIaService: ChatIaService) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.scrollToBottom();
  }

  sendMessage(): void {
    if (!this.userMessage.trim()) return;

    // Ajouter le message de l'utilisateur
    this.messages.push({
      type: 'user',
      content: this.userMessage,
      timestamp: new Date()
    });

    const userMessage = this.userMessage;
    this.userMessage = '';
    this.isLoading = true;

    // Faire défiler vers le bas
    this.scrollToBottom();

    // Envoyer la question à l'API
    this.chatIaService.askQuestion(userMessage).subscribe({
      next: (response) => {
        this.isLoading = false;
        // Ajouter la réponse de l'IA
        this.messages.push({
          type: 'ai',
          content: response.reponse || 'Je ne peux pas répondre à cette question pour le moment.',
          timestamp: new Date()
        });
        this.scrollToBottom();
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error getting AI response:', error);
        // Message d'erreur
        this.messages.push({
          type: 'ai',
          content: 'Désolé, je rencontre un problème technique. Veuillez réessayer plus tard.',
          timestamp: new Date()
        });
        this.scrollToBottom();
      }
    });
  }

  askSuggestedQuestion(question: string): void {
    this.userMessage = question;
    this.sendMessage();
  }

  scrollToBottom(): void {
    try {
      setTimeout(() => {
        this.chatMessagesContainer.nativeElement.scrollTop = this.chatMessagesContainer.nativeElement.scrollHeight;
      }, 100);
    } catch (err) {
      console.error('Error scrolling to bottom:', err);
    }
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}