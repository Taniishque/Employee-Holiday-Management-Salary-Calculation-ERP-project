import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-5">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
          <div class="card shadow border-0">
            <div class="card-header bg-primary text-white text-center py-4">
              <h4 class="fw-bold mb-1"><i class="bi bi-person-circle me-2"></i>System Login</h4>
              <p class="mb-0 text-white-50 small">Holiday, Leave & Salary Management</p>
            </div>
            <div class="card-body p-4">
              <!-- Error Alert -->
              <div *ngIf="errorMessage" class="alert alert-danger p-2 small mb-3">
                <i class="bi bi-exclamation-circle-fill me-1"></i>{{ errorMessage }}
              </div>

              <form (ngSubmit)="onLogin()">
                <div class="mb-3">
                  <label class="form-label fw-semibold">Username</label>
                  <input
                    type="text"
                    class="form-control"
                    [(ngModel)]="username"
                    name="username"
                    placeholder="Enter username..."
                    required
                  />
                </div>

                <div class="mb-4">
                  <label class="form-label fw-semibold">Password</label>
                  <input
                    type="password"
                    class="form-control"
                    [(ngModel)]="password"
                    name="password"
                    placeholder="Enter password..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  class="btn btn-primary w-100 fw-semibold py-2 mb-3"
                  [disabled]="isLoading || !username || !password"
                >
                  <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                  <i *ngIf="!isLoading" class="bi bi-box-arrow-in-right me-1"></i> Sign In
                </button>
              </form>

              <hr class="my-4" />

              <h6 class="text-muted text-center small fw-bold mb-3">Quick Demo Test Accounts:</h6>
              <div class="d-grid gap-2">
                <button type="button" class="btn btn-outline-danger btn-sm text-start" (click)="quickLogin('admin')">
                  <i class="bi bi-shield-lock-fill me-2"></i> <strong>Admin:</strong> admin / Password123!
                </button>
                <button type="button" class="btn btn-outline-warning btn-sm text-start text-dark" (click)="quickLogin('supervisor')">
                  <i class="bi bi-person-badge-fill me-2"></i> <strong>Supervisor:</strong> supervisor / Password123!
                </button>
                <button type="button" class="btn btn-outline-info btn-sm text-start text-dark" (click)="quickLogin('employee1')">
                  <i class="bi bi-person-fill me-2"></i> <strong>Employee (John):</strong> employee1 / Password123!
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  username = '';
  password = '';
  isLoading = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onLogin(): void {
    if (!this.username || !this.password) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login({ username: this.username, password: this.password }).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/holidays']);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Invalid username or password.';
      }
    });
  }

  quickLogin(userType: string): void {
    this.username = userType;
    this.password = 'Password123!';
    this.onLogin();
  }
}
