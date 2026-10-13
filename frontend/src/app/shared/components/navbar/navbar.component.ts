import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div class="container">
        <a class="navbar-brand d-flex align-items-center" routerLink="/">
          <i class="bi bi-calendar2-check-fill text-primary me-2 fs-4"></i>
          <span>Holiday & Salary Management</span>
        </a>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <a class="nav-link px-3" routerLink="/holidays" routerLinkActive="active">
                <i class="bi bi-calendar-event me-1"></i> Holiday List
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link px-3" routerLink="/apply-leave" routerLinkActive="active">
                <i class="bi bi-calendar-minus me-1"></i> Apply Leave
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link px-3" routerLink="/salary-calculation" routerLinkActive="active">
                <i class="bi bi-calculator me-1"></i> Salary Calculation
              </a>
            </li>
          </ul>

          <div class="d-flex align-items-center">
            <ng-container *ngIf="authService.currentUser() as user; else loginBtn">
              <div class="me-3 text-end text-light">
                <div class="fw-semibold text-white mb-0" style="font-size: 0.9rem;">{{ user.fullName }}</div>
                <span class="badge" [ngClass]="user.role === 'Admin' ? 'bg-danger' : user.role === 'Supervisor' ? 'bg-warning text-dark' : 'bg-info text-dark'">
                  {{ user.role }}
                </span>
              </div>
              <button class="btn btn-outline-light btn-sm fw-semibold" (click)="onLogout()">
                <i class="bi bi-box-arrow-right me-1"></i> Logout
              </button>
            </ng-container>

            <ng-template #loginBtn>
              <a routerLink="/login" class="btn btn-primary btn-sm px-3 fw-semibold">
                <i class="bi bi-box-arrow-in-right me-1"></i> Login
              </a>
            </ng-template>
          </div>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  constructor(public authService: AuthService) {}

  onLogout(): void {
    this.authService.logout();
  }
}
