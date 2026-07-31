import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AggregateMetric {
  id: string;
  metricKey: string;
  metricValue: string;
  recordedAt: string;
}

export interface ReportExecution {
  id: string;
  reportType: string;
  format: string;
  executedBy: string;
  queryParamsJson: string;
  outputFilePath: string;
  executedAt: string;
}

export interface ReportExportRequest {
  reportTitle: string;
  headers: string[];
  rows: string[][];
}

@Injectable({
  providedIn: 'root'
})
export class ReportingService {
  private baseUrl = '/api/v1/reports';

  constructor(private http: HttpClient) {}

  getMetrics(): Observable<AggregateMetric[]> {
    return this.http.get<AggregateMetric[]>(`${this.baseUrl}/metrics`);
  }

  getDocumentsByStatus(): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.baseUrl}/documents-by-status`);
  }

  getUploadsByDay(): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.baseUrl}/uploads-by-day`);
  }

  getTopReviewers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/top-reviewers`);
  }

  getHistory(): Observable<ReportExecution[]> {
    return this.http.get<ReportExecution[]>(`${this.baseUrl}/history`);
  }

  exportCsvSecure(req: ReportExportRequest): Observable<Blob> {
    return this.http.post(`${this.baseUrl}/secure/export-csv`, req, { responseType: 'blob' });
  }

  exportCsvVulnerable(req: ReportExportRequest): Observable<Blob> {
    return this.http.post(`${this.baseUrl}/vulnerable/export-csv`, req, { responseType: 'blob' });
  }
}
