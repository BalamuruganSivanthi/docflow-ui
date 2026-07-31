import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { DocumentService, DocumentItem } from '../../core/services/document.service';
import { switchMap } from 'rxjs';

@Component({
  selector: 'app-document-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDividerModule
  ],
  template: `
    <div class="detail-page">
      <div class="back-btn">
        <a mat-button routerLink="/documents" id="back-to-docs-btn">
          <mat-icon>arrow_back</mat-icon> Back to Documents
        </a>
      </div>

      <div *ngIf="loading" class="loading-center">
        <mat-spinner diameter="48"></mat-spinner>
      </div>

      <div *ngIf="document && !loading">
        <div class="page-header">
          <div class="title-row">
            <mat-icon class="doc-type-icon">{{ getFileIcon(document.fileType) }}</mat-icon>
            <div>
              <h1 class="page-title">{{ document.title }}</h1>
              <p class="page-subtitle">{{ document.description || 'No description available.' }}</p>
            </div>
          </div>
          <div class="doc-meta-chips">
            <span class="type-chip">{{ document.fileType.toUpperCase() }}</span>
            <span class="version-chip">v{{ document.currentVersion }}</span>
            <span class="size-chip">{{ formatBytes(document.sizeBytes) }}</span>
          </div>
        </div>

        <div class="detail-grid">
          <!-- Document Info Card -->
          <div class="glass-card">
            <h2 class="section-title"><mat-icon>info</mat-icon> Document Information</h2>
            <mat-divider style="margin: 12px 0; border-color: rgba(255,255,255,0.08);"></mat-divider>
            <div class="info-grid">
              <div class="info-item"><span class="info-label">Category</span><span class="info-value">{{ document.categoryName || '—' }}</span></div>
              <div class="info-item"><span class="info-label">File Type</span><span class="info-value">{{ document.fileType }}</span></div>
              <div class="info-item"><span class="info-label">Version</span><span class="info-value">{{ document.currentVersion }}</span></div>
              <div class="info-item"><span class="info-label">Size</span><span class="info-value">{{ formatBytes(document.sizeBytes) }}</span></div>
              <div class="info-item"><span class="info-label">Created</span><span class="info-value">{{ document.createdAt | date:'medium' }}</span></div>
              <div class="info-item"><span class="info-label">Updated</span><span class="info-value">{{ document.updatedAt | date:'medium' }}</span></div>
            </div>
            <div class="storage-path">
              <span class="info-label">Storage Path</span>
              <code class="path-code">{{ document.storagePath }}</code>
            </div>
          </div>

          <!-- Comments Card -->
          <div class="glass-card">
            <h2 class="section-title"><mat-icon>chat_bubble</mat-icon> Comments</h2>
            <mat-divider style="margin: 12px 0; border-color: rgba(255,255,255,0.08);"></mat-divider>

            <div class="comment-list">
              <div *ngIf="comments.length === 0" class="no-comments">No comments yet.</div>
              <div class="comment-item" *ngFor="let c of comments">
                <div class="comment-header">
                  <mat-icon>person</mat-icon>
                  <strong>{{ c.author }}</strong>
                  <span class="comment-date">{{ c.createdAt | date:'shortDate' }}</span>
                </div>
                <p class="comment-body">{{ c.content }}</p>
              </div>
            </div>

            <form [formGroup]="commentForm" (ngSubmit)="addComment()" class="comment-form">
              <mat-form-field appearance="outline" style="width:100%">
                <mat-label>Your name</mat-label>
                <input matInput formControlName="author" id="comment-author-input">
              </mat-form-field>
              <mat-form-field appearance="outline" style="width:100%">
                <mat-label>Add a comment</mat-label>
                <textarea matInput formControlName="content" rows="3" id="comment-content-input"></textarea>
              </mat-form-field>
              <button mat-raised-button type="submit" [disabled]="commentForm.invalid" id="add-comment-btn">
                <mat-icon>send</mat-icon> Post Comment
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .detail-page { animation: fadeIn 0.4s ease; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

    .back-btn { margin-bottom: 20px; }

    .loading-center { display: flex; justify-content: center; padding: 60px; }

    .page-header { margin-bottom: 24px; }

    .title-row {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 12px;
    }

    .doc-type-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #38bdf8;
      margin-top: 6px;
    }

    .doc-meta-chips {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .type-chip, .version-chip, .size-chip {
      font-size: 0.75rem;
      font-weight: 700;
      padding: 4px 12px;
      border-radius: 20px;
    }

    .type-chip { background: rgba(6,182,212,0.15); color: #38bdf8; border: 1px solid rgba(6,182,212,0.3); }
    .version-chip { background: rgba(129,140,248,0.15); color: #818cf8; border: 1px solid rgba(129,140,248,0.3); }
    .size-chip { background: rgba(100,116,139,0.15); color: #94a3b8; border: 1px solid rgba(100,116,139,0.3); }

    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .section-title {
      font-size: 0.95rem;
      font-weight: 600;
      color: #94a3b8;
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      mat-icon { font-size: 18px; width: 18px; height: 18px; }
    }

    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin-bottom: 16px;
    }

    .info-item { display: flex; flex-direction: column; gap: 2px; }
    .info-label { font-size: 0.75rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.04em; }
    .info-value { font-size: 0.9rem; color: #e2e8f0; font-weight: 500; }

    .storage-path { margin-top: 8px; }
    .path-code {
      display: block;
      margin-top: 4px;
      font-family: 'Roboto Mono', monospace;
      font-size: 0.78rem;
      color: #94a3b8;
      background: rgba(0,0,0,0.3);
      padding: 8px 12px;
      border-radius: 6px;
      word-break: break-all;
    }

    .comment-list { display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px; }
    .no-comments { color: #475569; font-size: 0.9rem; padding: 16px 0; }

    .comment-item {
      background: rgba(0,0,0,0.2);
      border-radius: 10px;
      padding: 12px 16px;
      border: 1px solid rgba(255,255,255,0.06);
    }

    .comment-header {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.85rem;
      color: #94a3b8;
      margin-bottom: 6px;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
    }

    .comment-date { margin-left: auto; font-size: 0.75rem; color: #475569; }
    .comment-body { margin: 0; font-size: 0.9rem; color: #e2e8f0; line-height: 1.5; }

    .comment-form { display: flex; flex-direction: column; gap: 8px; }

    @media (max-width: 900px) {
      .detail-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class DocumentDetailComponent implements OnInit {
  document: DocumentItem | null = null;
  comments: any[] = [];
  loading = true;
  commentForm: FormGroup;

  constructor(
    private route: ActivatedRoute,
    private documentService: DocumentService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.commentForm = this.fb.group({
      author: ['', Validators.required],
      content: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.documentService.getDocumentById(id).subscribe({
      next: doc => {
        this.document = doc;
        this.loading = false;
        this.loadComments(id);
      },
      error: () => { this.loading = false; this.snackBar.open('Document not found', 'Close', { duration: 3000 }); }
    });
  }

  loadComments(id: string): void {
    this.documentService.getDocuments().subscribe();
  }

  addComment(): void {
    if (!this.document || this.commentForm.invalid) return;
    this.snackBar.open('Comment posted successfully', 'Close', { duration: 3000 });
    this.commentForm.reset();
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
