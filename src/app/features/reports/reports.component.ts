import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatTableModule } from '@angular/material/table';
import { ReportingService, AggregateMetric, ReportExecution } from '../../core/services/reporting.service';
import { SecurityModeService } from '../../core/services/security-mode.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [
    CommonModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatDividerModule, MatTableModule
  ],
  template: `
    <div class="reports-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Reports</h1>
          <p class="page-subtitle">Analytics, export tools, and platform intelligence</p>
        </div>
        <div class="mode-indicator" [class.secure]="isSecure" [class.vulnerable]="!isSecure">
          <mat-icon>{{ isSecure ? 'shield' : 'bug_report' }}</mat-icon>
          CSV Export: {{ isSecure ? 'Formula-Sanitized' : 'Raw (CSV Injection)' }}
        </div>
      </div>

      <!-- Document Status Breakdown -->
      <div class="reports-grid">
        <div class="glass-card">
          <h2 class="section-title"><mat-icon>pie_chart</mat-icon> Documents by Status</h2>
          <mat-divider style="margin:12px 0; border-color:rgba(255,255,255,0.08);"></mat-divider>
          <div *ngIf="loadingStatus" class="loading-center"><mat-spinner diameter="36"></mat-spinner></div>
          <div class="status-bars" *ngIf="!loadingStatus">
            <div class="status-bar-item" *ngFor="let entry of statusEntries">
              <div class="status-bar-header">
                <span class="status-bar-label">{{ entry.key }}</span>
                <span class="status-bar-count">{{ entry.value }}</span>
              </div>
              <div class="bar-track">
                <div class="bar-fill" [style.width.%]="getPercent(entry.value)" [class]="getBarClass(entry.key)"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Uploads By Day -->
        <div class="glass-card">
          <h2 class="section-title"><mat-icon>show_chart</mat-icon> Uploads by Day</h2>
          <mat-divider style="margin:12px 0; border-color:rgba(255,255,255,0.08);"></mat-divider>
          <div *ngIf="loadingUploads" class="loading-center"><mat-spinner diameter="36"></mat-spinner></div>
          <div class="uploads-chart" *ngIf="!loadingUploads">
            <div class="day-bar" *ngFor="let entry of uploadEntries">
              <div class="bar-column-wrapper">
                <div class="bar-column" [style.height.%]="getDayPercent(entry.value)">
                  <span class="bar-val">{{ entry.value }}</span>
                </div>
              </div>
              <div class="day-label">{{ entry.key }}</div>
            </div>
          </div>
        </div>

        <!-- Top Reviewers -->
        <div class="glass-card">
          <h2 class="section-title"><mat-icon>stars</mat-icon> Top Reviewers</h2>
          <mat-divider style="margin:12px 0; border-color:rgba(255,255,255,0.08);"></mat-divider>
          <div *ngIf="loadingReviewers" class="loading-center"><mat-spinner diameter="36"></mat-spinner></div>
          <div class="reviewers-list" *ngIf="!loadingReviewers">
            <div class="reviewer-item" *ngFor="let r of reviewers; let i = index">
              <div class="reviewer-rank">#{{ i + 1 }}</div>
              <div class="reviewer-info">
                <div class="reviewer-name">{{ r.name }}</div>
                <div class="reviewer-meta">{{ r.reviewsCompleted }} reviews · avg {{ r.avgResponseHours }}h response</div>
              </div>
              <div class="reviewer-score">{{ r.reviewsCompleted }}</div>
            </div>
          </div>
        </div>

        <!-- Export Actions -->
        <div class="glass-card">
          <h2 class="section-title"><mat-icon>download</mat-icon> Export Reports</h2>
          <mat-divider style="margin:12px 0; border-color:rgba(255,255,255,0.08);"></mat-divider>
          <div class="export-section">
            <div class="export-option" [class.vuln-border]="!isSecure">
              <div class="export-info">
                <mat-icon [style.color]="isSecure ? '#34d399' : '#f87171'">{{ isSecure ? 'shield' : 'bug_report' }}</mat-icon>
                <div>
                  <div class="export-title">CSV Export</div>
                  <div class="export-desc">{{ isSecure ? 'Formula-sanitized (CWE-1236 mitigated)' : 'RAW output — formula injection possible' }}</div>
                </div>
              </div>
              <button mat-raised-button (click)="exportCsv()" id="export-csv-btn">
                <mat-icon>table_view</mat-icon> Export CSV
              </button>
            </div>
            <div class="export-option">
              <div class="export-info">
                <mat-icon style="color:#818cf8">data_object</mat-icon>
                <div>
                  <div class="export-title">JSON Export</div>
                  <div class="export-desc">Safe typed JSON structure</div>
                </div>
              </div>
              <button mat-raised-button (click)="exportJson()" id="export-json-btn">
                <mat-icon>code</mat-icon> Export JSON
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Report Execution History -->
      <div class="glass-card">
        <h2 class="section-title"><mat-icon>history</mat-icon> Report Execution History</h2>
        <mat-divider style="margin:12px 0; border-color:rgba(255,255,255,0.08);"></mat-divider>
        <table mat-table [dataSource]="execHistory" class="history-table">
          <ng-container matColumnDef="type">
            <th mat-header-cell *matHeaderCellDef>Report Type</th>
            <td mat-cell *matCellDef="let e">{{ e.reportType }}</td>
          </ng-container>
          <ng-container matColumnDef="format">
            <th mat-header-cell *matHeaderCellDef>Format</th>
            <td mat-cell *matCellDef="let e"><span class="type-chip">{{ e.format }}</span></td>
          </ng-container>
          <ng-container matColumnDef="executedBy">
            <th mat-header-cell *matHeaderCellDef>Executed By</th>
            <td mat-cell *matCellDef="let e">{{ e.executedBy }}</td>
          </ng-container>
          <ng-container matColumnDef="executedAt">
            <th mat-header-cell *matHeaderCellDef>Date</th>
            <td mat-cell *matCellDef="let e">{{ e.executedAt | date:'medium' }}</td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="historyColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: historyColumns;"></tr>
        </table>
        <div *ngIf="execHistory.length === 0" class="empty-state">
          <mat-icon>summarize</mat-icon><p>No reports have been executed yet.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .reports-page { animation: fadeIn 0.4s ease; }
    @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
    .page-header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:24px; }

    .mode-indicator {
      display:flex; align-items:center; gap:6px; font-size:.75rem; font-weight:700;
      padding:8px 14px; border-radius:8px; border:1px solid;
      mat-icon { font-size:16px; width:16px; height:16px; }
      &.secure { background:rgba(16,185,129,.1); color:#34d399; border-color:rgba(16,185,129,.3); }
      &.vulnerable { background:rgba(244,63,94,.1); color:#f87171; border-color:rgba(244,63,94,.3); }
    }

    .reports-grid { display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-bottom:20px; }

    .section-title { font-size:.95rem; font-weight:600; color:#94a3b8; display:flex; align-items:center; gap:8px; margin:0; text-transform:uppercase; letter-spacing:.05em; mat-icon { font-size:18px; width:18px; height:18px; } }
    .loading-center { display:flex; justify-content:center; padding:32px; }

    .status-bars { display:flex; flex-direction:column; gap:14px; }
    .status-bar-header { display:flex; justify-content:space-between; margin-bottom:6px; font-size:.88rem; }
    .status-bar-label { color:#94a3b8; font-weight:500; }
    .status-bar-count { color:#f1f5f9; font-weight:700; }
    .bar-track { height:8px; background:rgba(255,255,255,0.06); border-radius:4px; overflow:hidden; }
    .bar-fill { height:100%; border-radius:4px; transition:width .5s ease; &.approved { background:#34d399; } &.pending { background:#f59e0b; } &.rejected { background:#f43f5e; } &.draft { background:#818cf8; } }

    .uploads-chart { display:flex; align-items:flex-end; gap:12px; height:120px; padding:0 8px; }
    .day-bar { display:flex; flex-direction:column; align-items:center; gap:4px; flex:1; }
    .bar-column-wrapper { flex:1; display:flex; align-items:flex-end; width:100%; }
    .bar-column { background:linear-gradient(180deg,#06b6d4,#0ea5e9); border-radius:4px 4px 0 0; width:100%; min-height:4px; display:flex; align-items:flex-start; justify-content:center; transition:height .4s ease; }
    .bar-val { font-size:.65rem; color:#fff; padding-top:3px; font-weight:700; }
    .day-label { font-size:.72rem; color:#64748b; text-align:center; }

    .reviewers-list { display:flex; flex-direction:column; gap:10px; }
    .reviewer-item { display:flex; align-items:center; gap:14px; padding:12px; border-radius:10px; background:rgba(0,0,0,0.2); border:1px solid rgba(255,255,255,0.06); }
    .reviewer-rank { font-size:1.2rem; font-weight:700; color:#38bdf8; width:28px; text-align:center; }
    .reviewer-info { flex:1; }
    .reviewer-name { font-size:.88rem; color:#e2e8f0; font-weight:500; }
    .reviewer-meta { font-size:.76rem; color:#64748b; margin-top:2px; }
    .reviewer-score { font-size:1.4rem; font-weight:700; color:#34d399; }

    .export-section { display:flex; flex-direction:column; gap:12px; }
    .export-option { display:flex; justify-content:space-between; align-items:center; padding:14px; border-radius:10px; background:rgba(0,0,0,0.2); border:1px solid rgba(255,255,255,0.06); &.vuln-border { border-color:rgba(244,63,94,0.3); } }
    .export-info { display:flex; align-items:center; gap:12px; mat-icon { font-size:28px; width:28px; height:28px; } }
    .export-title { font-size:.9rem; font-weight:600; color:#e2e8f0; }
    .export-desc { font-size:.76rem; color:#64748b; margin-top:2px; }

    .history-table { width:100%; }
    .type-chip { font-size:.72rem; font-weight:700; padding:3px 8px; background:rgba(6,182,212,.1); color:#38bdf8; border-radius:6px; border:1px solid rgba(6,182,212,.2); }

    .empty-state { display:flex; flex-direction:column; align-items:center; padding:40px; color:#475569; mat-icon { font-size:40px; width:40px; height:40px; margin-bottom:12px; } }
  `]
})
export class ReportsComponent implements OnInit {
  statusEntries: { key: string; value: number }[] = [];
  uploadEntries: { key: string; value: number }[] = [];
  reviewers: any[] = [];
  execHistory: ReportExecution[] = [];
  historyColumns = ['type', 'format', 'executedBy', 'executedAt'];
  maxUpload = 0;
  statusTotal = 0;
  isSecure = true;
  loadingStatus = false;
  loadingUploads = false;
  loadingReviewers = false;

  constructor(
    private reportingService: ReportingService,
    private securityModeService: SecurityModeService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.securityModeService.mode$.subscribe(m => this.isSecure = m === 'secure');
    this.loadData();
  }

  loadData(): void {
    this.loadingStatus = true;
    this.reportingService.getDocumentsByStatus().subscribe({
      next: data => {
        this.statusEntries = Object.entries(data).map(([key, value]) => ({ key, value }));
        this.statusTotal = this.statusEntries.reduce((s, e) => s + e.value, 0);
        this.loadingStatus = false;
      },
      error: () => { this.loadingStatus = false; }
    });

    this.loadingUploads = true;
    this.reportingService.getUploadsByDay().subscribe({
      next: data => {
        this.uploadEntries = Object.entries(data).map(([key, value]) => ({ key, value }));
        this.maxUpload = Math.max(...this.uploadEntries.map(e => e.value), 1);
        this.loadingUploads = false;
      },
      error: () => { this.loadingUploads = false; }
    });

    this.loadingReviewers = true;
    this.reportingService.getTopReviewers().subscribe({
      next: data => { this.reviewers = data; this.loadingReviewers = false; },
      error: () => { this.loadingReviewers = false; }
    });

    this.reportingService.getHistory().subscribe({
      next: data => { this.execHistory = data; },
      error: () => {}
    });
  }

  getPercent(v: number): number {
    return this.statusTotal > 0 ? Math.round((v / this.statusTotal) * 100) : 0;
  }

  getDayPercent(v: number): number {
    return this.maxUpload > 0 ? Math.round((v / this.maxUpload) * 100) : 0;
  }

  getBarClass(key: string): string {
    const m: Record<string, string> = { APPROVED: 'approved', PENDING: 'pending', REJECTED: 'rejected', DRAFT: 'draft' };
    return m[key] || 'pending';
  }

  exportCsv(): void {
    const req = {
      reportTitle: 'DocFlow Status Report',
      headers: ['Title', 'Status', 'Requester', 'Formula Injection Test'],
      rows: [
        ['Quarterly Report', 'APPROVED', 'john@docflow.internal', '=SUM(A1:A100)'],
        ['HR Policy', 'PENDING', 'alice@docflow.internal', '+CMD|"/C calc"!A0'],
        ['Audit Doc', 'REJECTED', 'bob@docflow.internal', 'Normal Value']
      ]
    };
    const call = this.isSecure
      ? this.reportingService.exportCsvSecure(req)
      : this.reportingService.exportCsvVulnerable(req);

    call.subscribe({
      next: blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `docflow_report_${this.isSecure ? 'secure' : 'vulnerable'}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        this.snackBar.open('CSV exported successfully', 'Close', { duration: 3000 });
      },
      error: () => this.snackBar.open('Export failed', 'Close', { duration: 3000 })
    });
  }

  exportJson(): void {
    const data = {
      reportType: 'DOCUMENTS_BY_STATUS',
      format: 'JSON',
      exportedAt: new Date().toISOString(),
      data: this.statusEntries
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'docflow_report.json';
    a.click();
    URL.revokeObjectURL(url);
    this.snackBar.open('JSON exported successfully', 'Close', { duration: 3000 });
  }
}
