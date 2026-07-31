import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Observable } from 'rxjs';
import { SecurityModeService, SecurityMode } from './core/services/security-mode.service';
import { FormsModule } from '@angular/forms';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    FormsModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatTooltipModule,
    MatSlideToggleModule
  ],
  template: `
    <div class="app-shell">
      <!-- Top Toolbar -->
      <mat-toolbar class="app-toolbar">
        <div class="toolbar-left">
          <div class="brand-logo">
            <mat-icon class="brand-icon">security</mat-icon>
            <span class="brand-name">DocFlow <span class="brand-highlight">Enterprise</span></span>
          </div>
        </div>
        <div class="toolbar-center">
          <span class="version-chip">v1.0.0 · Security Training Platform</span>
        </div>
        <div class="toolbar-right">
          <div class="security-mode-toggle">
            <span class="mode-label" [class.active-secure]="(mode$ | async) === 'secure'">
              <mat-icon>shield</mat-icon> SECURE
            </span>
            <mat-slide-toggle
              [checked]="(mode$ | async) === 'vulnerable'"
              (change)="toggleMode($event.checked)"
              color="warn"
              id="security-mode-toggle">
            </mat-slide-toggle>
            <span class="mode-label" [class.active-vuln]="(mode$ | async) === 'vulnerable'">
              <mat-icon>bug_report</mat-icon> VULNERABLE
            </span>
          </div>
        </div>
      </mat-toolbar>

      <div class="app-body">
        <!-- Sidebar Navigation -->
        <nav class="sidebar">
          <div class="sidebar-inner">
            <a
              *ngFor="let item of navItems"
              [routerLink]="item.route"
              routerLinkActive="nav-active"
              class="nav-link"
              [matTooltip]="item.label"
              matTooltipPosition="right"
              [id]="'nav-' + item.route.slice(1)">
              <mat-icon>{{ item.icon }}</mat-icon>
              <span class="nav-label">{{ item.label }}</span>
            </a>
          </div>
          <div class="sidebar-footer">
            <div class="current-mode-badge" [class.mode-secure]="(mode$ | async) === 'secure'" [class.mode-vuln]="(mode$ | async) === 'vulnerable'">
              <mat-icon>{{ (mode$ | async) === 'secure' ? 'verified_user' : 'gpp_bad' }}</mat-icon>
              <span>{{ (mode$ | async) === 'secure' ? 'Secure Mode' : 'Vulnerable Mode' }}</span>
            </div>
          </div>
        </nav>

        <!-- Main Content -->
        <main class="main-content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .app-shell {
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
    }

    .app-toolbar {
      background: rgba(15, 23, 42, 0.95) !important;
      border-bottom: 1px solid rgba(255,255,255,0.08);
      backdrop-filter: blur(20px);
      z-index: 100;
      height: 64px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 24px;
    }

    .toolbar-left { display: flex; align-items: center; }
    .toolbar-center { flex: 1; display: flex; justify-content: center; }
    .toolbar-right { display: flex; align-items: center; gap: 16px; }

    .brand-logo {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .brand-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      color: #06b6d4;
    }

    .brand-name {
      font-family: 'Outfit', sans-serif;
      font-size: 1.4rem;
      font-weight: 700;
      color: #f8fafc;
      letter-spacing: -0.02em;
    }

    .brand-highlight {
      color: #06b6d4;
    }

    .version-chip {
      font-size: 0.75rem;
      color: #475569;
      background: rgba(255,255,255,0.04);
      padding: 4px 12px;
      border-radius: 20px;
      border: 1px solid rgba(255,255,255,0.06);
    }

    .security-mode-toggle {
      display: flex;
      align-items: center;
      gap: 12px;
      background: rgba(255,255,255,0.04);
      padding: 8px 16px;
      border-radius: 12px;
      border: 1px solid rgba(255,255,255,0.08);
    }

    .mode-label {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      color: #475569;
      transition: color 0.3s;

      mat-icon { font-size: 16px; width: 16px; height: 16px; }

      &.active-secure { color: #34d399; }
      &.active-vuln { color: #f87171; }
    }

    .app-body {
      display: flex;
      flex: 1;
      overflow: hidden;
    }

    .sidebar {
      width: 240px;
      min-width: 240px;
      background: rgba(15, 23, 42, 0.9);
      border-right: 1px solid rgba(255,255,255,0.06);
      display: flex;
      flex-direction: column;
      padding: 16px 12px;
      overflow-y: auto;
    }

    .sidebar-inner {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 12px;
      color: #64748b;
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
      transition: all 0.2s ease;

      mat-icon { font-size: 20px; width: 20px; height: 20px; }

      &:hover {
        background: rgba(255,255,255,0.06);
        color: #e2e8f0;
      }

      &.nav-active {
        background: linear-gradient(135deg, rgba(6, 182, 212, 0.2), rgba(129, 140, 248, 0.15));
        color: #38bdf8;
        border: 1px solid rgba(6, 182, 212, 0.3);
      }
    }

    .nav-label { font-family: 'Outfit', sans-serif; }

    .sidebar-footer {
      margin-top: auto;
      padding-top: 16px;
      border-top: 1px solid rgba(255,255,255,0.06);
    }

    .current-mode-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      border-radius: 10px;
      font-size: 0.8rem;
      font-weight: 600;
      transition: all 0.3s;

      mat-icon { font-size: 18px; width: 18px; height: 18px; }

      &.mode-secure {
        background: rgba(16, 185, 129, 0.12);
        color: #34d399;
        border: 1px solid rgba(16, 185, 129, 0.25);
      }

      &.mode-vuln {
        background: rgba(244, 63, 94, 0.12);
        color: #f87171;
        border: 1px solid rgba(244, 63, 94, 0.25);
      }
    }

    .main-content {
      flex: 1;
      overflow-y: auto;
      padding: 32px;
      background: transparent;
    }
  `]
})
export class AppComponent implements OnInit {
  mode$: Observable<SecurityMode>;

  navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Documents', icon: 'description', route: '/documents' },
    { label: 'Approvals', icon: 'task_alt', route: '/approvals' },
    { label: 'Reports', icon: 'bar_chart', route: '/reports' },
    { label: 'Notifications', icon: 'notifications', route: '/notifications' },
    { label: 'Settings', icon: 'settings', route: '/settings' }
  ];

  constructor(private securityModeService: SecurityModeService) {
    this.mode$ = this.securityModeService.mode$;
  }

  ngOnInit(): void {}

  toggleMode(isVulnerable: boolean): void {
    this.securityModeService.setSecurityMode(isVulnerable ? 'vulnerable' : 'secure');
  }
}
