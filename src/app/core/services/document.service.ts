import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SecurityModeService } from './security-mode.service';

export interface DocumentItem {
  id: string;
  title: string;
  description: string;
  folderId?: string;
  categoryId?: string;
  categoryName?: string;
  currentVersion: string;
  fileType: string;
  sizeBytes: number;
  storagePath: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Folder {
  id: string;
  name: string;
  parentId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  private baseUrl = '/api/v1/documents';

  constructor(
    private http: HttpClient,
    private securityModeService: SecurityModeService
  ) {}

  getDocuments(): Observable<DocumentItem[]> {
    return this.http.get<DocumentItem[]>(this.baseUrl);
  }

  getDocumentById(id: string): Observable<DocumentItem> {
    return this.http.get<DocumentItem>(`${this.baseUrl}/${id}`);
  }

  searchDocuments(query: string): Observable<any[]> {
    const isSecure = this.securityModeService.isSecure();
    const endpoint = isSecure ? `${this.baseUrl}/secure/search` : `${this.baseUrl}/vulnerable/search`;
    const params = new HttpParams().set('query', query);
    return this.http.get<any[]>(endpoint, { params });
  }

  downloadDocument(filename: string): Observable<Blob> {
    const isSecure = this.securityModeService.isSecure();
    const endpoint = isSecure ? `${this.baseUrl}/secure/download` : `${this.baseUrl}/vulnerable/download`;
    const params = new HttpParams().set('filename', filename);
    return this.http.get(endpoint, { params, responseType: 'blob' });
  }

  uploadDocument(formData: FormData): Observable<DocumentItem> {
    return this.http.post<DocumentItem>(this.baseUrl, formData);
  }

  uploadZipArchive(file: File): Observable<string[]> {
    const isSecure = this.securityModeService.isSecure();
    const endpoint = isSecure ? `${this.baseUrl}/secure/upload-zip` : `${this.baseUrl}/vulnerable/upload-zip`;
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<string[]>(endpoint, formData);
  }

  parseXmlMetadata(xmlString: string): Observable<Record<string, string>> {
    const isSecure = this.securityModeService.isSecure();
    const endpoint = isSecure ? `${this.baseUrl}/secure/parse-xml` : `${this.baseUrl}/vulnerable/parse-xml`;
    return this.http.post<Record<string, string>>(endpoint, xmlString, {
      headers: { 'Content-Type': 'application/xml' }
    });
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/categories`);
  }

  getFolders(): Observable<Folder[]> {
    return this.http.get<Folder[]>(`${this.baseUrl}/folders`);
  }
}
