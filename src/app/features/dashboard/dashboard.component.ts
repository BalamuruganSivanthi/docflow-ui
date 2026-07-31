import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { forkJoin } from 'rxjs';
import { ReportingService, AggregateMetric } from '../../core/services/reporting.service';
import { ApprovalService, ApprovalRequest } from '../../core/services/approval.service';
import { DocumentService, DocumentItem } from '../../core/services/document.service';
import { SecurityModeService } from '../../core/services/security-mode.service';

interface StatCard {
  label: string;
  value: string | number;
  icon: string;
  color: string;
  route: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    MatDividerModule
  ],
  template: `
    <div class="dashboard-page">
      <div class="page-header">
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">DocFlow Enterprise · Real-time workflow intelligence platform</p>
        <div class="security-mode-alert" [class.secure-alert]="isSecure" [class.vuln-alert]="!isSecure">
          <mat-icon>{{ isSecure ? 'verified_user' : 'gpp_bad' }}</mat-icon>
          <span>Currently operating in <strong>{{ isSecure ? 'SECURE' : 'VULNERABLE' }} mode</strong>.
            {{ isSecure ? 'All endpoints use hardened implementations.' : 'Vulnerable endpoints active — ideal for SAST scanning.' }}
          </span>
        </div>
      </div>

      <!-- KPI Stat Cards -->
      <div class="stats-grid">
        <div class="stat-card glass-card" *ngFor="let card of statCards" [routerLink]="card.route">
          <div class="stat-icon" [style.background]="card.color + '22'">
            <mat-icon [style.color]="card.color">{{ card.icon }}</mat-icon>
          </div>
          <div class="stat-body">
            <div class="stat-value">{{ card.value }}</div>
            <div class="stat-label">{{ card.label }}</div>
          </div>
        </div>
      </div>

      <!-- Two-column layout -->
      <div class="dashboard-grid">

        <!-- Recent Pending Approvals -->
        <div class="glass-card">
          <div class="section-header">
            <h2 class="section-title"><mat-icon>task_alt</mat-icon> Pending Approvals</h2>
            <a mat-button [routerLink]="'/approvals'" class="view-all-link">View All</a>
          </div>
          <div *ngIf="pendingApprovals.length === 0" class="empty-state">
            <mat-icon>check_circle</mat-icon>
            <p>No pending approvals</p>
          </div>
          <div class="approval-list">
            <div class="approval-item" *ngFor="let req of pendingApprovals">
              <div class="approval-info">
                <div class="approval-title">{{ req.documentTitle }}</div>
                <div class="approval-meta">By {{ req.requester }}</div>
              </div>
              <div class="priority-badge" [class.high]="req.priority >= 2">
                P{{ req.priority }}
              </div>
            </div>
          </div>
        </div>

        <!-- Document Status Breakdown -->
        <div class="glass-card">
          <div class="section-header">
            <h2 class="section-title"><mat-icon>pie_chart</mat-icon> Documents by Status</h2>
          </div>
          <div class="status-breakdown">
            <div class="status-item" *ngFor="let entry of statusEntries">
              <div class="status-row">
                <span class="status-label">{{ entry.key }}</span>
                <span class="status-count">{{ entry.value }}</span>
              </div>
              <mat-progress-bar
                mode="determinate"
                [value]="getStatusPercent(entry.value)"
                [color]="getProgressColor(entry.key)">
              </mat-progress-bar>
            </div>
          </div>
        </div>

        <!-- Recent Documents -->
        <div class="glass-card">
          <div class="section-header">
            <h2 class="section-title"><mat-icon>description</mat-icon> Recent Documents</h2>
            <a mat-button [routerLink]="'/documents'" class="view-all-link">View All</a>
          </div>
          <div class="doc-list">
            <div class="doc-item" *ngFor="let doc of recentDocuments" [routerLink]="['/documents', doc.id]">
              <mat-icon class="file-icon">{{ getFileIcon(doc.fileType) }}</mat-icon>
              <div class="doc-info">
                <div class="doc-title">{{ doc.title }}</div>
                <div class="doc-meta">{{ doc.fileType.toUpperCase() }} · v{{ doc.currentVersion }} · {{ formatBytes(doc.sizeBytes) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Platform Metrics -->
        <div class="glass-card">
          <div class="section-header">
            <h2 class="section-title"><mat-icon>analytics</mat-icon> Platform Metrics</h2>
          </div>
          <div class="metrics-list">
            <div class="metric-item" *ngFor="let m of metrics">
              <span class="metric-key">{{ formatMetricKey(m.metricKey) }}</span>
              <span class="metric-value">{{ m.metricValue }}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .dashboard-page { animation: fadeIn 0.4s ease; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

    .page-header { margin-bottom: 28px; }

    .security-mode-alert {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 20px;
      border-radius: 10px;
      font-size: 0.9rem;
      margin-top: 12px;
      border: 1px solid;

      mat-icon { font-size: 20px; }

      &.secure-alert {
        background: rgba(16,185,129,0.08);
        color: #34d399;
        border-color: rgba(16,185,129,0.25);
      }
      &.vuln-alert {
        background: rgba(244,63,94,0.08);
        color: #f87171;
        border-color: rgba(244,63,94,0.25);
        animation: pulse-border 2s infinite;
      }
    }

    @keyframes pulse-border {
      0%, 100% { border-color: rgba(244,63,94,0.25); }
      50% { border-color: rgba(244,63,94,0.7); }
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      cursor: pointer;
      transition: transform 0.2s ease, box-shadow 0.2s ease;

      &:hover { transform: translateY(-3px); }
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      mat-icon { font-size: 26px; width: 26px; height: 26px; }
    }

    .stat-value {
      font-size: 2rem;
      font-weight: 700;
      line-height: 1;
      color: #f1f5f9;
    }

    .stat-label {
      font-size: 0.8rem;
      color: #64748b;
      margin-top: 4px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    .section-title {
      font-size: 1rem;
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

    .view-all-link { color: #38bdf8 !important; font-size: 0.85rem !important; }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px;
      color: #475569;

      mat-icon { font-size: 36px; width: 36px; height: 36px; margin-bottom: 8px; }
    }

    .approval-list { display: flex; flex-direction: column; gap: 10px; }
    .approval-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px;
      border-radius: 10px;
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.05);
    }

    .approval-title { font-size: 0.9rem; color: #e2e8f0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 240px; }
    .approval-meta { font-size: 0.78rem; color: #64748b; margin-top: 2px; }

    .priority-badge {
      font-size: 0.72rem;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 6px;
      background: rgba(100,116,139,0.2);
      color: #94a3b8;
      &.high { background: rgba(245,158,11,0.2); color: #fbbf24; }
    }

    .status-breakdown { display: flex; flex-direction: column; gap: 14px; }
    .status-row { display: flex; justify-content: space-between; margin-bottom: 6px; }
    .status-label { font-size: 0.88rem; color: #94a3b8; font-weight: 500; }
    .status-count { font-size: 0.88rem; color: #f1f5f9; font-weight: 700; }

    .doc-list { display: flex; flex-direction: column; gap: 10px; }
    .doc-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 10px;
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.05);
      cursor: pointer;
      transition: background 0.15s;
      &:hover { background: rgba(255,255,255,0.07); }
    }

    .file-icon { color: #38bdf8; }
    .doc-title { font-size: 0.88rem; color: #e2e8f0; }
    .doc-meta { font-size: 0.76rem; color: #64748b; margin-top: 2px; }

    .metrics-list { display: flex; flex-direction: column; gap: 12px; }
    .metric-item {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid rgba(255,255,255,0.05);
    }
    .metric-key { font-size: 0.88rem; color: #94a3b8; }
    .metric-value { font-size: 0.88rem; font-weight: 700; color: #38bdf8; }

    @media (max-width: 1200px) {
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
    }

    @media (max-width: 800px) {
      .dashboard-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  statCards: StatCard[] = [];
  pendingApprovals: ApprovalRequest[] = [];
  recentDocuments: DocumentItem[] = [];
  metrics: AggregateMetric[] = [];
  statusEntries: { key: string; value: number }[] = [];
  statusTotal = 0;
  isSecure = true;

  constructor(
    private reportingService: ReportingService,
    private approvalService: ApprovalService,
    private documentService: DocumentService,
    private securityModeService: SecurityModeService
  ) {}

  ngOnInit(): void {
    this.isSecure = this.securityModeService.isSecure();
    this.securityModeService.mode$.subscribe(mode => this.isSecure = mode === 'secure');

    forkJoin({
      metrics: this.reportingService.getMetrics(),
      pending: this.approvalService.getPendingApprovals(),
      docs: this.documentService.getDocuments(),
      status: this.reportingService.getDocumentsByStatus()
    }).subscribe({
      next: ({ metrics, pending, docs, status }) => {
        this.metrics = metrics;
        this.pendingApprovals = pending.slice(0, 5);
        this.recentDocuments = docs.slice(0, 5);

        this.statusEntries = Object.entries(status).map(([key, value]) => ({ key, value }));
        this.statusTotal = this.statusEntries.reduce((s, e) => s + e.value, 0);

        this.statCards = [
          { label: 'Total Documents', value: docs.length, icon: 'description', color: '#38bdf8', route: '/documents' },
          { label: 'Pending Approvals', value: pending.length, icon: 'pending_actions', color: '#f59e0b', route: '/approvals' },
          { label: 'Notifications', value: '—', icon: 'notifications', color: '#818cf8', route: '/notifications' },
          { label: 'Reports Run', value: metrics.length, icon: 'bar_chart', color: '#34d399', route: '/reports' }
        ];
      }
    });
  }

  getStatusPercent(value: number): number {
    return this.statusTotal > 0 ? Math.round((value / this.statusTotal) * 100) : 0;
  }

  getProgressColor(key: string): 'primary' | 'accent' | 'warn' {
    const map: Record<string, 'primary' | 'accent' | 'warn'> = {
      APPROVED: 'accent',
      PENDING: 'primary',
      REJECTED: 'warn',
      DRAFT: 'primary'
    };
    return map[key] || 'primary';
  }

  getFileIcon(fileType: string): string {
    const map: Record<string, string> = {
      pdf: 'picture_as_pdf',
      docx: 'article',
      xlsx: 'table_chart',
      pptx: 'slideshow',
      txt: 'text_snippet',
      zip: 'folder_zip'
    };
    return map[fileType] || 'insert_drive_file';
  }

  formatBytes(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  formatMetricKey(key: string): string {
    return key.replace(/_/g, ' ');
  }
}
