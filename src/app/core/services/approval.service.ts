import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SecurityModeService } from './security-mode.service';

export interface ApprovalRequest {
  id: string;
  documentId: string;
  documentTitle: string;
  requester: string;
  status: string;
  priority: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalDecision {
  reviewer: string;
  decision: string;
  comment?: string;
}

export interface ApprovalComment {
  id: string;
  requestId: string;
  author: string;
  commentText: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApprovalService {
  private baseUrl = '/api/v1/approvals';

  constructor(
    private http: HttpClient,
    private securityModeService: SecurityModeService
  ) {}

  getApprovals(): Observable<ApprovalRequest[]> {
    return this.http.get<ApprovalRequest[]>(this.baseUrl);
  }

  getPendingApprovals(): Observable<ApprovalRequest[]> {
    return this.http.get<ApprovalRequest[]>(`${this.baseUrl}/pending`);
  }

  createApprovalRequest(dto: Partial<ApprovalRequest>): Observable<ApprovalRequest> {
    return this.http.post<ApprovalRequest>(this.baseUrl, dto);
  }

  approveRequest(id: string, decision: ApprovalDecision): Observable<ApprovalRequest> {
    return this.http.post<ApprovalRequest>(`${this.baseUrl}/${id}/approve`, decision);
  }

  rejectRequest(id: string, decision: ApprovalDecision): Observable<ApprovalRequest> {
    return this.http.post<ApprovalRequest>(`${this.baseUrl}/${id}/reject`, decision);
  }

  getComments(requestId: string): Observable<ApprovalComment[]> {
    return this.http.get<ApprovalComment[]>(`${this.baseUrl}/${requestId}/comments`);
  }

  addCommentSecure(requestId: string, author: string, comment: string): Observable<ApprovalComment> {
    const params = new HttpParams().set('author', author).set('comment', comment);
    return this.http.post<ApprovalComment>(`${this.baseUrl}/secure/${requestId}/comment`, null, { params });
  }

  addCommentVulnerable(requestId: string, author: string, comment: string): Observable<ApprovalComment> {
    const params = new HttpParams().set('author', author).set('comment', comment);
    return this.http.post<ApprovalComment>(`${this.baseUrl}/vulnerable/${requestId}/comment`, null, { params });
  }

  addComment(requestId: string, author: string, comment: string): Observable<ApprovalComment> {
    const isSecure = this.securityModeService.isSecure();
    return isSecure
      ? this.addCommentSecure(requestId, author, comment)
      : this.addCommentVulnerable(requestId, author, comment);
  }

  getHistory(requestId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${requestId}/history`);
  }
}
