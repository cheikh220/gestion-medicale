import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ChatIaService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  askQuestion(question: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/chat-ia`, { question });
  }

  getHistory(): Observable<any> {
    return this.http.get(`${this.apiUrl}/chat-ia/history`);
  }
}