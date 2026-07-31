import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormsModule } from '@angular/forms';
import { SecurityModeService, SecurityMode } from '../../core/services/security-mode.service';
import { Observable } from 'rxjs';

interface VulnerabilityEntry {
  cwe: string;
  title: string;
  service: string;
  endpoint: string;
  description: string;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatButtonModule, MatIconModule,
    MatDividerModule, MatSlideToggleModule, MatSnackBarModule
  ],
  template: `
    <div class="settings-page">
      <div class="page-header">
        <h1 class="page-title">Settings</h1>
        <p class="page-subtitle">Platform configuration and security mode management</p>
      </div>

      <!-- Security Mode Panel -->
      <div class="glass-card security-panel" [class.vuln-mode]="(mode$ | async) === 'vulnerable'">
        <div class="panel-header">
          <mat-icon class="panel-icon" [style.color]="(mode$ | async) === 'secure' ? '#34d399' : '#f87171'">
            {{ (mode$ | async) === 'secure' ? 'verified_user' : 'gpp_bad' }}
          </mat-icon>
          <div>
            <h2 class="panel-title">Security Mode</h2>
            <p class="panel-desc">Switch between secure and vulnerable API endpoint profiles for SAST training and benchmarking.</p>
          </div>
          <mat-slide-toggle
            [checked]="(mode$ | async) === 'vulnerable'"
            (change)="toggleMode($event.checked)"
            color="warn"
            id="settings-mode-toggle">
          </mat-slide-toggle>
        </div>
        <mat-divider style="margin:16px 0; border-color:rgba(255,255,255,0.08);"></mat-divider>
        <div class="mode-status" [class.secure-bg]="(mode$ | async) === 'secure'" [class.vuln-bg]="(mode$ | async) === 'vulnerable'">
          <mat-icon>{{ (mode$ | async) === 'secure' ? 'shield' : 'warning' }}</mat-icon>
          <div>
            <strong>{{ (mode$ | async) === 'secure' ? 'SECURE MODE ACTIVE' : 'VULNERABLE MODE ACTIVE' }}</strong>
            <p>{{ (mode$ | async) === 'secure'
              ? 'All API calls use hardened endpoints. Path normalization, parameterized queries, and input sanitization are active.'
              : 'Vulnerable endpoints are active. SQL Injection, XSS, Path Traversal, and other flaws are exposed for SAST scanning.' }}</p>
          </div>
        </div>
      </div>

      <!-- Vulnerability Reference Table -->
      <div class="glass-card">
        <h2 class="section-title"><mat-icon>security</mat-icon> Vulnerability Reference</h2>
        <mat-divider style="margin:12px 0; border-color:rgba(255,255,255,0.08);"></mat-divider>
        <p class="ref-intro">This platform intentionally includes the following vulnerabilities for SAST/SCA scanner evaluation.</p>
        <div class="vuln-table">
          <div class="vuln-header">
            <span>CWE</span><span>Vulnerability</span><span>Service</span><span>Endpoint</span>
          </div>
          <div class="vuln-row" *ngFor="let v of vulnerabilities">
            <span class="cwe-badge">{{ v.cwe }}</span>
            <span class="vuln-title">{{ v.title }}</span>
            <span class="vuln-service">{{ v.service }}</span>
            <code class="vuln-endpoint">{{ v.endpoint }}</code>
          </div>
        </div>
      </div>

      <!-- Swagger URLs -->
      <div class="glass-card">
        <h2 class="section-title"><mat-icon>api</mat-icon> Swagger UI Endpoints</h2>
        <mat-divider style="margin:12px 0; border-color:rgba(255,255,255,0.08);"></mat-divider>
        <div class="swagger-links">
          <a class="swagger-link" href="http://localhost:8080/swagger-ui.html" target="_blank" id="swagger-gateway">
            <mat-icon>hub</mat-icon>
            <span>API Gateway (Port 8080)</span>
            <mat-icon class="ext-icon">open_in_new</mat-icon>
          </a>
          <a class="swagger-link" href="http://localhost:8081/swagger-ui.html" target="_blank" id="swagger-document">
            <mat-icon>description</mat-icon>
            <span>Document Service (Port 8081)</span>
            <mat-icon class="ext-icon">open_in_new</mat-icon>
          </a>
          <a class="swagger-link" href="http://localhost:8082/swagger-ui.html" target="_blank" id="swagger-approval">
            <mat-icon>task_alt</mat-icon>
            <span>Approval Service (Port 8082)</span>
            <mat-icon class="ext-icon">open_in_new</mat-icon>
          </a>
          <a class="swagger-link" href="http://localhost:8083/swagger-ui.html" target="_blank" id="swagger-notification">
            <mat-icon>notifications</mat-icon>
            <span>Notification Service (Port 8083)</span>
            <mat-icon class="ext-icon">open_in_new</mat-icon>
          </a>
          <a class="swagger-link" href="http://localhost:8084/swagger-ui.html" target="_blank" id="swagger-reporting">
            <mat-icon>bar_chart</mat-icon>
            <span>Reporting Service (Port 8084)</span>
            <mat-icon class="ext-icon">open_in_new</mat-icon>
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-page { animation: fadeIn 0.4s ease; }
    @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
    .page-header { margin-bottom:24px; }

    .security-panel.vuln-mode { border-color:rgba(244,63,94,0.35) !important; }
    .panel-header { display:flex; align-items:flex-start; gap:16px; }
    .panel-icon { font-size:36px; width:36px; height:36px; margin-top:4px; }
    .panel-title { font-size:1.1rem; font-weight:700; color:#f1f5f9; margin:0 0 4px; }
    .panel-desc { font-size:.88rem; color:#64748b; margin:0; flex:1; }

    .mode-status {
      display:flex; align-items:flex-start; gap:14px; padding:16px;
      border-radius:10px; border:1px solid;
      mat-icon { font-size:24px; width:24px; height:24px; margin-top:2px; }
      strong { font-size:.9rem; display:block; margin-bottom:4px; }
      p { margin:0; font-size:.84rem; line-height:1.5; }
      &.secure-bg { background:rgba(16,185,129,0.08); border-color:rgba(16,185,129,0.2); color:#34d399; p { color:#64748b; } }
      &.vuln-bg { background:rgba(244,63,94,0.08); border-color:rgba(244,63,94,0.2); color:#f87171; p { color:#64748b; } }
    }

    .section-title { font-size:.95rem; font-weight:600; color:#94a3b8; display:flex; align-items:center; gap:8px; margin:0; text-transform:uppercase; letter-spacing:.05em; mat-icon { font-size:18px; width:18px; height:18px; } }

    .ref-intro { font-size:.88rem; color:#64748b; margin-bottom:16px; }

    .vuln-table { border-radius:10px; overflow:hidden; border:1px solid rgba(255,255,255,0.06); }
    .vuln-header {
      display:grid; grid-template-columns:90px 220px 160px 1fr;
      background:rgba(0,0,0,0.3); padding:10px 16px;
      font-size:.75rem; font-weight:700; color:#64748b; text-transform:uppercase; letter-spacing:.05em;
    }
    .vuln-row {
      display:grid; grid-template-columns:90px 220px 160px 1fr;
      padding:10px 16px; border-top:1px solid rgba(255,255,255,0.04);
      font-size:.85rem; align-items:center;
      &:hover { background:rgba(255,255,255,0.03); }
    }

    .cwe-badge { font-size:.72rem; font-weight:700; font-family:'Roboto Mono',monospace; color:#f59e0b; background:rgba(245,158,11,.1); padding:3px 8px; border-radius:6px; width:fit-content; }
    .vuln-title { color:#e2e8f0; font-weight:500; }
    .vuln-service { color:#94a3b8; font-size:.8rem; }
    .vuln-endpoint { font-family:'Roboto Mono',monospace; font-size:.75rem; color:#38bdf8; background:rgba(6,182,212,.06); padding:3px 8px; border-radius:4px; }

    .swagger-links { display:flex; flex-direction:column; gap:10px; }
    .swagger-link {
      display:flex; align-items:center; gap:12px; padding:14px 16px;
      background:rgba(0,0,0,0.2); border:1px solid rgba(255,255,255,0.06);
      border-radius:10px; text-decoration:none; color:#e2e8f0; font-size:.9rem;
      transition:all .2s;
      mat-icon { color:#38bdf8; }
      .ext-icon { margin-left:auto; color:#475569; font-size:16px; width:16px; height:16px; }
      &:hover { background:rgba(6,182,212,0.08); border-color:rgba(6,182,212,0.3); color:#38bdf8; }
    }
  `]
})
export class SettingsComponent implements OnInit {
  mode$: Observable<SecurityMode>;

  vulnerabilities: VulnerabilityEntry[] = [
    { cwe: 'CWE-89', title: 'SQL Injection', service: 'document-service', endpoint: '/api/v1/documents/vulnerable/search' },
    { cwe: 'CWE-22', title: 'Path Traversal', service: 'document-service', endpoint: '/api/v1/documents/vulnerable/download' },
    { cwe: 'CWE-22', title: 'Zip Slip', service: 'document-service', endpoint: '/api/v1/documents/vulnerable/upload-zip' },
    { cwe: 'CWE-611', title: 'XXE Injection', service: 'document-service', endpoint: '/api/v1/documents/vulnerable/parse-xml' },
    { cwe: 'CWE-78', title: 'Command Injection', service: 'approval-service', endpoint: '/api/v1/approvals/vulnerable/evaluate' },
    { cwe: 'CWE-79', title: 'Stored XSS', service: 'approval-service', endpoint: '/api/v1/approvals/vulnerable/comment' },
    { cwe: 'CWE-639', title: 'IDOR', service: 'approval-service', endpoint: '/api/v1/approvals/vulnerable/status' },
    { cwe: 'CWE-918', title: 'SSRF', service: 'notification-service', endpoint: '/api/v1/notifications/vulnerable/webhook' },
    { cwe: 'CWE-113', title: 'CRLF Injection', service: 'notification-service', endpoint: '/api/v1/notifications/vulnerable/header' },
    { cwe: 'CWE-1236', title: 'CSV Injection', service: 'reporting-service', endpoint: '/api/v1/reports/vulnerable/export-csv' },
    { cwe: 'CWE-502', title: 'Unsafe Deserialization', service: 'reporting-service', endpoint: '/api/v1/reports/vulnerable/import-state' },
    { cwe: 'CWE-942', title: 'Insecure CORS', service: 'api-gateway', endpoint: 'CORS Config (app property)' }
  ];

  constructor(
    private securityModeService: SecurityModeService,
    private snackBar: MatSnackBar
  ) {
    this.mode$ = this.securityModeService.mode$;
  }

  ngOnInit(): void {}

  toggleMode(isVulnerable: boolean): void {
    const mode = isVulnerable ? 'vulnerable' : 'secure';
    this.securityModeService.setSecurityMode(mode);
    this.snackBar.open(
      isVulnerable ? '⚠ Switched to VULNERABLE mode — for SAST scanning only' : '✓ Switched to SECURE mode',
      'Close',
      { duration: 4000 }
    );
  }
}
