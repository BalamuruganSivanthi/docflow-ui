import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { NotificationService, NotificationHistory, NotificationTemplate } from '../../core/services/notification.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatDividerModule
  ],
  template: `
    <div class="notifications-page">
      <div class="page-header">
        <h1 class="page-title">Notifications</h1>
        <p class="page-subtitle">Monitor notification history, templates, and delivery queue</p>
      </div>

      <!-- Summary cards -->
      <div class="notif-stats">
        <div class="notif-stat-card glass-card">
          <mat-icon>mail</mat-icon>
          <div class="stat-info">
            <div class="stat-num">{{ history.length }}</div>
            <div class="stat-label">Total Sent</div>
          </div>
        </div>
        <div class="notif-stat-card glass-card">
          <mat-icon>check_circle</mat-icon>
          <div class="stat-info">
            <div class="stat-num">{{ deliveredCount }}</div>
            <div class="stat-label">Delivered</div>
          </div>
        </div>
        <div class="notif-stat-card glass-card">
          <mat-icon>code</mat-icon>
          <div class="stat-info">
            <div class="stat-num">{{ templates.length }}</div>
            <div class="stat-label">Templates</div>
          </div>
        </div>
      </div>

      <!-- Templates -->
      <div class="glass-card">
        <h2 class="section-title"><mat-icon>code</mat-icon> Notification Templates</h2>
        <mat-divider style="margin:12px 0; border-color:rgba(255,255,255,0.08);"></mat-divider>
        <div *ngIf="loadingTemplates" class="loading-center"><mat-spinner diameter="36"></mat-spinner></div>
        <div class="template-list" *ngIf="!loadingTemplates">
          <div class="template-card" *ngFor="let t of templates">
            <div class="template-code">{{ t.templateCode }}</div>
            <div class="template-subject">{{ t.subjectPattern }}</div>
            <div class="template-body">{{ t.bodyPattern }}</div>
          </div>
          <div *ngIf="templates.length === 0" class="empty-state">
            <mat-icon>code_off</mat-icon><p>No templates found.</p>
          </div>
        </div>
      </div>

      <!-- History -->
      <div class="glass-card">
        <h2 class="section-title"><mat-icon>history</mat-icon> Notification History</h2>
        <mat-divider style="margin:12px 0; border-color:rgba(255,255,255,0.08);"></mat-divider>
        <div *ngIf="loadingHistory" class="loading-center"><mat-spinner diameter="36"></mat-spinner></div>
        <table mat-table [dataSource]="history" class="history-table" *ngIf="!loadingHistory">
          <ng-container matColumnDef="recipient">
            <th mat-header-cell *matHeaderCellDef>Recipient</th>
            <td mat-cell *matCellDef="let h">{{ h.recipientEmail }}</td>
          </ng-container>
          <ng-container matColumnDef="subject">
            <th mat-header-cell *matHeaderCellDef>Subject</th>
            <td mat-cell *matCellDef="let h" class="subject-cell">{{ h.subject }}</td>
          </ng-container>
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let h">
              <span class="status-chip" [class.approved]="h.deliveryStatus === 'DELIVERED'" [class.rejected]="h.deliveryStatus === 'FAILED'">
                {{ h.deliveryStatus }}
              </span>
            </td>
          </ng-container>
          <ng-container matColumnDef="sentAt">
            <th mat-header-cell *matHeaderCellDef>Sent At</th>
            <td mat-cell *matCellDef="let h">{{ h.sentAt | date:'medium' }}</td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="historyColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: historyColumns;"></tr>
        </table>
        <div *ngIf="history.length === 0 && !loadingHistory" class="empty-state">
          <mat-icon>notifications_none</mat-icon><p>No notifications have been sent yet.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .notifications-page { animation: fadeIn 0.4s ease; }
    @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
    .page-header { margin-bottom:24px; }

    .notif-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; margin-bottom:24px; }
    .notif-stat-card {
      display:flex; align-items:center; gap:16px; padding:20px;
      mat-icon { font-size:36px; width:36px; height:36px; color:#818cf8; }
    }
    .stat-num { font-size:2rem; font-weight:700; color:#f1f5f9; }
    .stat-label { font-size:.78rem; color:#64748b; text-transform:uppercase; letter-spacing:.05em; }

    .section-title { font-size:.95rem; font-weight:600; color:#94a3b8; display:flex; align-items:center; gap:8px; margin:0; text-transform:uppercase; letter-spacing:.05em; mat-icon { font-size:18px; width:18px; height:18px; } }
    .loading-center { display:flex; justify-content:center; padding:32px; }

    .template-list { display:flex; flex-direction:column; gap:12px; }
    .template-card {
      background:rgba(0,0,0,0.2); border-radius:10px; padding:16px;
      border:1px solid rgba(255,255,255,0.06);
    }
    .template-code { font-size:.75rem; font-weight:700; color:#38bdf8; font-family:'Roboto Mono',monospace; text-transform:uppercase; margin-bottom:4px; }
    .template-subject { font-size:.9rem; color:#e2e8f0; font-weight:500; margin-bottom:6px; }
    .template-body { font-size:.8rem; color:#64748b; white-space:pre-wrap; line-height:1.5; }

    .history-table { width:100%; }
    .subject-cell { max-width:300px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }

    .empty-state { display:flex; flex-direction:column; align-items:center; padding:40px; color:#475569; mat-icon { font-size:40px; width:40px; height:40px; margin-bottom:12px; } }
  `]
})
export class NotificationsComponent implements OnInit {
  history: NotificationHistory[] = [];
  templates: NotificationTemplate[] = [];
  historyColumns = ['recipient', 'subject', 'status', 'sentAt'];
  loadingHistory = false;
  loadingTemplates = false;
  deliveredCount = 0;

  constructor(private notificationService: NotificationService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadingTemplates = true;
    this.notificationService.getTemplates().subscribe({
      next: t => { this.templates = t; this.loadingTemplates = false; },
      error: () => { this.loadingTemplates = false; }
    });

    this.loadingHistory = true;
    this.notificationService.getHistory().subscribe({
      next: h => {
        this.history = h;
        this.deliveredCount = h.filter(n => n.deliveryStatus === 'DELIVERED').length;
        this.loadingHistory = false;
      },
      error: () => { this.loadingHistory = false; }
    });
  }
}
