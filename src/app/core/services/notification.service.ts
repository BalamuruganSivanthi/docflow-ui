import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface NotificationHistory {
  id: string;
  queueId: string;
  recipientEmail: string;
  subject: string;
  body: string;
  deliveryStatus: string;
  sentAt: string;
}

export interface NotificationTemplate {
  id: string;
  templateCode: string;
  subjectPattern: string;
  bodyPattern: string;
}

export interface NotificationSend {
  recipientEmail: string;
  templateCode: string;
  payloadJson?: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private baseUrl = '/api/v1/notifications';

  constructor(private http: HttpClient) {}

  sendNotification(dto: NotificationSend): Observable<NotificationHistory> {
    return this.http.post<NotificationHistory>(`${this.baseUrl}/send`, dto);
  }

  getTemplates(): Observable<NotificationTemplate[]> {
    return this.http.get<NotificationTemplate[]>(`${this.baseUrl}/templates`);
  }

  getQueue(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/queue`);
  }

  getHistory(email?: string): Observable<NotificationHistory[]> {
    let params = new HttpParams();
    if (email) {
      params = params.set('email', email);
    }
    return this.http.get<NotificationHistory[]>(`${this.baseUrl}/history`, { params });
  }
}
