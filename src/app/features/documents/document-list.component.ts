import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DocumentService, DocumentItem } from '../../core/services/document.service';
import { SecurityModeService } from '../../core/services/security-mode.service';

@Component({
  selector: 'app-document-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatDialogModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatSnackBarModule
  ],
  template: `
    <div class="documents-page">
      <div class="page-header">
        <div class="header-left">
          <h1 class="page-title">Documents</h1>
          <p class="page-subtitle">Upload, search, and manage enterprise documents</p>
        </div>
        <div class="header-actions">
          <div class="mode-indicator" [class.secure]="isSecure" [class.vulnerable]="!isSecure">
            <mat-icon>{{ isSecure ? 'shield' : 'bug_report' }}</mat-icon>
            {{ isSecure ? 'SECURE' : 'VULNERABLE' }} API
          </div>
        </div>
      </div>

      <!-- Upload + Search Row -->
      <div class="action-row glass-card">
        <form [formGroup]="searchForm" class="search-form" (ngSubmit)="onSearch()">
          <mat-form-field appearance="outline" class="search-field">
            <mat-label>Search documents</mat-label>
            <mat-icon matPrefix>search</mat-icon>
            <input matInput formControlName="query" placeholder="Title, description..." id="doc-search-input">
            <mat-hint *ngIf="!isSecure" align="end" style="color:#f87171">
              ⚠ Vulnerable: SQL Injection endpoint active
            </mat-hint>
          </mat-form-field>
          <button mat-raised-button type="submit" id="doc-search-btn">
            <mat-icon>search</mat-icon> Search
          </button>
        </form>

        <div class="upload-section">
          <label class="upload-btn" for="doc-upload-input">
            <mat-icon>upload_file</mat-icon> Upload Document
          </label>
          <input type="file" id="doc-upload-input" (change)="onFileUpload($event)" style="display:none"
            accept=".pdf,.docx,.xlsx,.pptx,.txt,.zip">

          <label class="upload-btn zip-btn" for="zip-upload-input" [matTooltip]="!isSecure ? 'VULNERABLE: Zip Slip endpoint' : 'SECURE: Path-validated extraction'">
            <mat-icon>folder_zip</mat-icon> Upload ZIP
          </label>
          <input type="file" id="zip-upload-input" (change)="onZipUpload($event)" style="display:none" accept=".zip">
        </div>
      </div>

      <!-- Loading Spinner -->
      <div *ngIf="loading" class="loading-center">
        <mat-spinner diameter="48"></mat-spinner>
      </div>

      <!-- Documents Table -->
      <div class="glass-card" *ngIf="!loading">
        <table mat-table [dataSource]="documents" class="docs-table">
          <ng-container matColumnDef="icon">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let doc">
              <mat-icon class="file-type-icon">{{ getFileIcon(doc.fileType) }}</mat-icon>
            </td>
          </ng-container>

          <ng-container matColumnDef="title">
            <th mat-header-cell *matHeaderCellDef>Title</th>
            <td mat-cell *matCellDef="let doc">
              <a [routerLink]="['/documents', doc.id]" class="doc-title-link">{{ doc.title }}</a>
              <div class="doc-category" *ngIf="doc.categoryName">{{ doc.categoryName }}</div>
            </td>
          </ng-container>

          <ng-container matColumnDef="fileType">
            <th mat-header-cell *matHeaderCellDef>Type</th>
            <td mat-cell *matCellDef="let doc">
              <span class="type-chip">{{ doc.fileType.toUpperCase() }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="version">
            <th mat-header-cell *matHeaderCellDef>Version</th>
            <td mat-cell *matCellDef="let doc">v{{ doc.currentVersion }}</td>
          </ng-container>

          <ng-container matColumnDef="size">
            <th mat-header-cell *matHeaderCellDef>Size</th>
            <td mat-cell *matCellDef="let doc">{{ formatBytes(doc.sizeBytes) }}</td>
          </ng-container>

          <ng-container matColumnDef="created">
            <th mat-header-cell *matHeaderCellDef>Created</th>
            <td mat-cell *matCellDef="let doc">{{ doc.createdAt | date:'mediumDate' }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let doc">
              <button mat-icon-button [routerLink]="['/documents', doc.id]" matTooltip="View">
                <mat-icon>visibility</mat-icon>
              </button>
              <button mat-icon-button (click)="onDownload(doc)" matTooltip="Download">
                <mat-icon>download</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>

        <div *ngIf="documents.length === 0" class="empty-table">
          <mat-icon>folder_open</mat-icon>
          <p>No documents found. Upload your first document.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .documents-page { animation: fadeIn 0.4s ease; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
    }

    .header-actions { display: flex; align-items: center; gap: 12px; }

    .mode-indicator {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.75rem;
      font-weight: 700;
      padding: 8px 14px;
      border-radius: 8px;
      border: 1px solid;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
      &.secure { background: rgba(16,185,129,0.1); color: #34d399; border-color: rgba(16,185,129,0.3); }
      &.vulnerable { background: rgba(244,63,94,0.1); color: #f87171; border-color: rgba(244,63,94,0.3); }
    }

    .action-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 24px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }

    .search-form {
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 1;
    }

    .search-field { flex: 1; }

    .upload-section {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .upload-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 10px 18px;
      border-radius: 8px;
      font-size: 0.88rem;
      font-weight: 600;
      cursor: pointer;
      background: linear-gradient(135deg, rgba(6,182,212,0.2), rgba(129,140,248,0.15));
      border: 1px solid rgba(6,182,212,0.3);
      color: #38bdf8;
      transition: all 0.2s;
      mat-icon { font-size: 18px; width: 18px; height: 18px; }
      &:hover { background: linear-gradient(135deg, rgba(6,182,212,0.35), rgba(129,140,248,0.25)); }
    }

    .zip-btn { background: rgba(245,158,11,0.1) !important; border-color: rgba(245,158,11,0.3) !important; color: #fbbf24 !important; }

    .loading-center { display: flex; justify-content: center; padding: 48px; }

    .docs-table { width: 100%; }

    .file-type-icon { color: #38bdf8; font-size: 22px; }

    .doc-title-link {
      color: #e2e8f0;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.15s;
      &:hover { color: #38bdf8; }
    }

    .doc-category { font-size: 0.75rem; color: #64748b; margin-top: 2px; }

    .type-chip {
      font-size: 0.72rem;
      font-weight: 700;
      padding: 3px 8px;
      background: rgba(6,182,212,0.1);
      color: #38bdf8;
      border-radius: 6px;
      border: 1px solid rgba(6,182,212,0.2);
    }

    .empty-table {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 48px;
      color: #475569;
      mat-icon { font-size: 48px; width: 48px; height: 48px; margin-bottom: 12px; }
    }
  `]
})
export class DocumentListComponent implements OnInit {
  documents: DocumentItem[] = [];
  displayedColumns = ['icon', 'title', 'fileType', 'version', 'size', 'created', 'actions'];
  loading = false;
  isSecure = true;
  searchForm: FormGroup;

  constructor(
    private documentService: DocumentService,
    private securityModeService: SecurityModeService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.searchForm = this.fb.group({ query: [''] });
  }

  ngOnInit(): void {
    this.securityModeService.mode$.subscribe(m => this.isSecure = m === 'secure');
    this.loadDocuments();
  }

  loadDocuments(): void {
    this.loading = true;
    this.documentService.getDocuments().subscribe({
      next: docs => { this.documents = docs; this.loading = false; },
      error: () => { this.loading = false; this.snackBar.open('Failed to load documents', 'Close', { duration: 3000 }); }
    });
  }

  onSearch(): void {
    const query = this.searchForm.value.query;
    if (!query) { this.loadDocuments(); return; }
    this.loading = true;
    this.documentService.searchDocuments(query).subscribe({
      next: results => { this.documents = results; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  onFileUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    const file = input.files[0];
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name);
    this.documentService.uploadDocument(formData).subscribe({
      next: () => { this.snackBar.open('Document uploaded successfully', 'Close', { duration: 3000 }); this.loadDocuments(); },
      error: () => this.snackBar.open('Upload failed', 'Close', { duration: 3000 })
    });
  }

  onZipUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    const file = input.files[0];
    this.documentService.uploadZipArchive(file).subscribe({
      next: files => this.snackBar.open(`Extracted ${files.length} file(s)`, 'Close', { duration: 4000 }),
      error: err => this.snackBar.open(`Extraction blocked: ${err.error?.message || 'Error'}`, 'Close', { duration: 5000 })
    });
  }

  onDownload(doc: DocumentItem): void {
    this.documentService.downloadDocument(doc.storagePath).subscribe({
      next: blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = doc.title;
        a.click(); URL.revokeObjectURL(url);
      },
      error: err => this.snackBar.open(`Download blocked: ${err.error?.message || 'Error'}`, 'Close', { duration: 4000 })
    });
  }

  getFileIcon(type: string): string {
    const m: Record<string, string> = { pdf: 'picture_as_pdf', docx: 'article', xlsx: 'table_chart', pptx: 'slideshow', txt: 'text_snippet', zip: 'folder_zip' };
    return m[type] || 'insert_drive_file';
  }

  formatBytes(b: number): string {
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
    return (b / 1048576).toFixed(1) + ' MB';
  }
}
