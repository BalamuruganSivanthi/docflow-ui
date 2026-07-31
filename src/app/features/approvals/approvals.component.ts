import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialogModule } from '@angular/material/dialog';
import { ApprovalService, ApprovalRequest, ApprovalDecision } from '../../core/services/approval.service';
import { SecurityModeService } from '../../core/services/security-mode.service';

@Component({
  selector: 'app-approvals',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatTableModule, MatButtonModule, MatIconModule,
    MatInputModule, MatFormFieldModule, MatChipsModule,
    MatProgressSpinnerModule, MatSnackBarModule,
    MatDividerModule, MatDialogModule
  ],
  template: `
    <div class="approvals-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Approvals</h1>
          <p class="page-subtitle">Review, approve, and reject document workflow requests</p>
        </div>
        <div class="mode-indicator" [class.secure]="isSecure" [class.vulnerable]="!isSecure">
          <mat-icon>{{ isSecure ? 'shield' : 'bug_report' }}</mat-icon>
          {{ isSecure ? 'SECURE' : 'VULNERABLE' }} API
        </div>
      </div>

      <!-- Create Request Form -->
      <div class="glass-card">
        <h2 class="section-title"><mat-icon>add_task</mat-icon> Submit Approval Request</h2>
        <mat-divider style="margin: 12px 0; border-color: rgba(255,255,255,0.08);"></mat-divider>
        <form [formGroup]="createForm" (ngSubmit)="submitRequest()" class="create-form">
          <mat-form-field appearance="outline">
            <mat-label>Document Title</mat-label>
            <input matInput formControlName="documentTitle" id="approval-doc-title-input">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Requester Email</mat-label>
            <input matInput formControlName="requester" id="approval-requester-input">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Priority (1-3)</mat-label>
            <input matInput type="number" formControlName="priority" min="1" max="3" id="approval-priority-input">
          </mat-form-field>
          <button mat-raised-button type="submit" [disabled]="createForm.invalid" id="submit-approval-btn">
            <mat-icon>send</mat-icon> Submit Request
          </button>
        </form>
      </div>

      <!-- Pending Approvals Table -->
      <div class="glass-card">
        <div class="section-header-row">
          <h2 class="section-title"><mat-icon>pending_actions</mat-icon> All Requests</h2>
          <div class="filter-tabs">
            <button mat-button [class.active-filter]="statusFilter === 'ALL'" (click)="setFilter('ALL')" id="filter-all">All</button>
            <button mat-button [class.active-filter]="statusFilter === 'PENDING'" (click)="setFilter('PENDING')" id="filter-pending">Pending</button>
            <button mat-button [class.active-filter]="statusFilter === 'APPROVED'" (click)="setFilter('APPROVED')" id="filter-approved">Approved</button>
            <button mat-button [class.active-filter]="statusFilter === 'REJECTED'" (click)="setFilter('REJECTED')" id="filter-rejected">Rejected</button>
          </div>
        </div>
        <mat-divider style="margin: 12px 0; border-color: rgba(255,255,255,0.08);"></mat-divider>

        <div *ngIf="loading" class="loading-center"><mat-spinner diameter="40"></mat-spinner></div>

        <table mat-table [dataSource]="filteredApprovals" class="approvals-table" *ngIf="!loading">
          <ng-container matColumnDef="title">
            <th mat-header-cell *matHeaderCellDef>Document</th>
            <td mat-cell *matCellDef="let req">
              <div class="req-title">{{ req.documentTitle }}</div>
              <div class="req-meta">{{ req.requester }}</div>
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let req">
              <span class="status-chip" [ngClass]="req.status.toLowerCase()">{{ req.status }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="priority">
            <th mat-header-cell *matHeaderCellDef>Priority</th>
            <td mat-cell *matCellDef="let req">
              <span class="priority-badge" [class.high]="req.priority >= 2">P{{ req.priority }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="created">
            <th mat-header-cell *matHeaderCellDef>Created</th>
            <td mat-cell *matCellDef="let req">{{ req.createdAt | date:'mediumDate' }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let req">
              <button mat-icon-button color="accent" [disabled]="req.status !== 'PENDING'"
                (click)="takeDecision(req, 'APPROVED')" matTooltip="Approve" id="approve-btn-{{req.id}}">
                <mat-icon>check_circle</mat-icon>
              </button>
              <button mat-icon-button color="warn" [disabled]="req.status !== 'PENDING'"
                (click)="takeDecision(req, 'REJECTED')" matTooltip="Reject" id="reject-btn-{{req.id}}">
                <mat-icon>cancel</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>

        <div *ngIf="filteredApprovals.length === 0 && !loading" class="empty-table">
          <mat-icon>task_alt</mat-icon>
          <p>No approval requests match the current filter.</p>
        </div>
      </div>

      <!-- XSS Comment Section -->
      <div class="glass-card vuln-section" *ngIf="!isSecure">
        <h2 class="section-title">
          <mat-icon style="color:#f87171">bug_report</mat-icon>
          Stored XSS Comment Demo (VULNERABLE endpoint)
          <span class="badge-vulnerable" style="margin-left:8px">CWE-79</span>
        </h2>
        <mat-divider style="margin: 12px 0; border-color: rgba(244,63,94,0.2);"></mat-divider>
        <form [formGroup]="xssForm" (ngSubmit)="submitXssComment()" class="xss-form">
          <mat-form-field appearance="outline" style="width:280px">
            <mat-label>Request ID</mat-label>
            <input matInput formControlName="requestId" id="xss-request-id-input">
          </mat-form-field>
          <mat-form-field appearance="outline" style="flex:1">
            <mat-label>XSS Payload (e.g. &lt;script&gt;alert(1)&lt;/script&gt;)</mat-label>
            <input matInput formControlName="comment" id="xss-comment-input">
          </mat-form-field>
          <button mat-raised-button color="warn" type="submit" id="xss-submit-btn">
            <mat-icon>send</mat-icon> Inject Comment
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .approvals-page { animation: fadeIn 0.4s ease; }
    @keyframes fadeIn { from { opacity:0; transform: translateY(10px); } to { opacity:1; transform: translateY(0); } }

    .page-header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:24px; }

    .mode-indicator {
      display:flex; align-items:center; gap:6px; font-size:.75rem; font-weight:700;
      padding:8px 14px; border-radius:8px; border:1px solid;
      mat-icon { font-size:16px; width:16px; height:16px; }
      &.secure { background:rgba(16,185,129,.1); color:#34d399; border-color:rgba(16,185,129,.3); }
      &.vulnerable { background:rgba(244,63,94,.1); color:#f87171; border-color:rgba(244,63,94,.3); }
    }

    .create-form {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      align-items: flex-start;
      mat-form-field { flex: 1; min-width: 200px; }
      button { margin-top: 4px; }
    }

    .section-header-row { display:flex; justify-content:space-between; align-items:center; }
    .section-title { font-size:.95rem; font-weight:600; color:#94a3b8; display:flex; align-items:center; gap:8px; margin:0; text-transform:uppercase; letter-spacing:.05em; mat-icon { font-size:18px; width:18px; height:18px; } }

    .filter-tabs { display:flex; gap:4px; }
    .active-filter { color:#38bdf8 !important; border-bottom:2px solid #38bdf8 !important; }

    .loading-center { display:flex; justify-content:center; padding:32px; }
    .approvals-table { width:100%; }

    .req-title { font-size:.9rem; color:#e2e8f0; font-weight:500; }
    .req-meta { font-size:.76rem; color:#64748b; margin-top:2px; }

    .priority-badge { font-size:.72rem; font-weight:700; padding:3px 8px; border-radius:6px; background:rgba(100,116,139,.2); color:#94a3b8; &.high { background:rgba(245,158,11,.2); color:#fbbf24; } }

    .empty-table { display:flex; flex-direction:column; align-items:center; padding:40px; color:#475569; mat-icon { font-size:40px; width:40px; height:40px; margin-bottom:12px; } }

    .vuln-section { border-color:rgba(244,63,94,.25) !important; }
    .xss-form { display:flex; gap:12px; align-items:flex-start; flex-wrap:wrap; }
  `]
})
export class ApprovalsComponent implements OnInit {
  approvals: ApprovalRequest[] = [];
  filteredApprovals: ApprovalRequest[] = [];
  displayedColumns = ['title', 'status', 'priority', 'created', 'actions'];
  loading = false;
  isSecure = true;
  statusFilter = 'ALL';
  createForm: FormGroup;
  xssForm: FormGroup;

  constructor(
    private approvalService: ApprovalService,
    private securityModeService: SecurityModeService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.createForm = this.fb.group({
      documentTitle: ['', Validators.required],
      requester: ['', [Validators.required, Validators.email]],
      priority: [1, [Validators.min(1), Validators.max(3)]]
    });
    this.xssForm = this.fb.group({
      requestId: ['', Validators.required],
      comment: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.securityModeService.mode$.subscribe(m => this.isSecure = m === 'secure');
    this.loadApprovals();
  }

  loadApprovals(): void {
    this.loading = true;
    this.approvalService.getApprovals().subscribe({
      next: reqs => {
        this.approvals = reqs;
        this.applyFilter();
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  setFilter(f: string): void {
    this.statusFilter = f;
    this.applyFilter();
  }

  applyFilter(): void {
    this.filteredApprovals = this.statusFilter === 'ALL'
      ? this.approvals
      : this.approvals.filter(a => a.status === this.statusFilter);
  }

  submitRequest(): void {
    if (this.createForm.invalid) return;
    this.approvalService.createApprovalRequest({ ...this.createForm.value, documentId: crypto.randomUUID() }).subscribe({
      next: () => { this.snackBar.open('Approval request submitted', 'Close', { duration: 3000 }); this.createForm.reset({ priority: 1 }); this.loadApprovals(); },
      error: () => this.snackBar.open('Failed to submit request', 'Close', { duration: 3000 })
    });
  }

  takeDecision(req: ApprovalRequest, decision: 'APPROVED' | 'REJECTED'): void {
    const d: ApprovalDecision = { reviewer: 'admin@docflow.internal', decision };
    const call = decision === 'APPROVED'
      ? this.approvalService.approveRequest(req.id, d)
      : this.approvalService.rejectRequest(req.id, d);
    call.subscribe({
      next: () => { this.snackBar.open(`Request ${decision}`, 'Close', { duration: 3000 }); this.loadApprovals(); },
      error: () => this.snackBar.open('Action failed', 'Close', { duration: 3000 })
    });
  }

  submitXssComment(): void {
    const { requestId, comment } = this.xssForm.value;
    this.approvalService.addComment(requestId, 'attacker@evil.com', comment).subscribe({
      next: () => { this.snackBar.open('Comment stored (check for XSS in VULNERABLE mode)', 'Close', { duration: 4000 }); this.xssForm.reset(); },
      error: () => this.snackBar.open('Request failed', 'Close', { duration: 3000 })
    });
  }
}
