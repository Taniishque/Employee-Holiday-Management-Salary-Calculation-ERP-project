import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SalaryService } from '../../../core/services/salary.service';
import { AuthService } from '../../../core/services/auth.service';
import { SalaryCalculationResult } from '../../../core/models/salary.model';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-salary-calculation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <div class="row mb-4 align-items-center">
        <div class="col">
          <h2 class="fw-bold mb-1"><i class="bi bi-calculator-fill text-primary me-2"></i>Monthly Salary Calculation</h2>
          <p class="text-muted mb-0">Calculate working days, approved leave deductions, and final payable salary.</p>
        </div>
      </div>

      <!-- Selection & Calculation Filter Card -->
      <div class="card shadow-sm border-0 mb-4">
        <div class="card-header bg-white py-3">
          <h5 class="card-title mb-0 fw-bold text-dark">
            <i class="bi bi-sliders text-secondary me-2"></i>Select Employee & Salary Period
          </h5>
        </div>
        <div class="card-body">
          <form (ngSubmit)="onCalculateSalary()" class="row g-3 align-items-end">
            <!-- Employee Dropdown -->
            <div class="col-md-5">
              <label class="form-label fw-semibold">Employee <span class="text-danger">*</span></label>
              <select class="form-select" [(ngModel)]="selectedUserId" name="selectedUserId" required>
                <option [value]="0" disabled>-- Select Employee --</option>
                <option *ngFor="let u of employees" [value]="u.userId">
                  {{ u.fullName }} ({{ u.role }}) - Monthly: ₹{{ u.monthlySalary | number:'1.0-2' }}
                </option>
              </select>
            </div>

            <!-- Month Dropdown -->
            <div class="col-md-3">
              <label class="form-label fw-semibold">Salary Month <span class="text-danger">*</span></label>
              <select class="form-select" [(ngModel)]="selectedMonth" name="selectedMonth" required>
                <option *ngFor="let m of months" [value]="m.value">{{ m.name }}</option>
              </select>
            </div>

            <!-- Year Input -->
            <div class="col-md-2">
              <label class="form-label fw-semibold">Year <span class="text-danger">*</span></label>
              <input type="number" class="form-control" [(ngModel)]="selectedYear" name="selectedYear" min="2020" max="2030" required />
            </div>

            <!-- Calculate Button -->
            <div class="col-md-2">
              <button
                type="submit"
                class="btn btn-primary w-100 fw-semibold py-2"
                [disabled]="isCalculating || !selectedUserId || selectedUserId === 0"
              >
                <span *ngIf="isCalculating" class="spinner-border spinner-border-sm me-2"></span>
                <i *ngIf="!isCalculating" class="bi bi-calculator me-1"></i> Calculate
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Error Alert -->
      <div *ngIf="errorMessage" class="alert alert-danger alert-dismissible fade show" role="alert">
        <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ errorMessage }}
        <button type="button" class="btn-close" (click)="errorMessage = ''"></button>
      </div>

      <!-- Salary Calculation Results -->
      <div *ngIf="salaryResult" class="row g-4">
        <!-- Main Summary Cards Grid -->
        <div class="col-12">
          <div class="card border-primary shadow-sm mb-4">
            <div class="card-body bg-primary text-white rounded p-4 d-flex justify-content-between align-items-center flex-wrap">
              <div>
                <span class="badge bg-white text-primary mb-2 uppercase fw-bold">{{ salaryResult.monthName }} {{ salaryResult.year }} Statement</span>
                <h3 class="fw-bold mb-0">{{ salaryResult.employeeName }}</h3>
                <p class="mb-0 text-white-50">Base Monthly Salary: ₹{{ salaryResult.monthlySalary | number:'1.2-2' }}</p>
              </div>
              <div class="text-end mt-3 mt-md-0">
                <span class="d-block text-white-50 text-uppercase small font-weight-bold">Final Payable Salary</span>
                <h1 class="display-5 fw-bold mb-0">₹{{ salaryResult.payableSalary | number:'1.2-2' }}</h1>
              </div>
            </div>
          </div>
        </div>

        <!-- 6 Stat Breakdown Cards -->
        <div class="col-md-4 col-sm-6">
          <div class="card stat-card shadow-sm border-0 h-100">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-muted fw-semibold">Total Days in Month</span>
                <div class="p-2 bg-light rounded-circle text-secondary"><i class="bi bi-calendar3 fs-4"></i></div>
              </div>
              <h3 class="fw-bold mb-0 text-dark">{{ salaryResult.totalDays }} Days</h3>
              <small class="text-muted">Full calendar month span</small>
            </div>
          </div>
        </div>

        <div class="col-md-4 col-sm-6">
          <div class="card stat-card shadow-sm border-0 h-100">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-muted fw-semibold">Weekend Days (Sat/Sun)</span>
                <div class="p-2 bg-warning-subtle text-warning rounded-circle"><i class="bi bi-calendar-range fs-4"></i></div>
              </div>
              <h3 class="fw-bold mb-0 text-dark">{{ salaryResult.totalWeekends }} Days</h3>
              <small class="text-muted">{{ salaryResult.saturdays }} Saturdays + {{ salaryResult.sundays }} Sundays</small>
            </div>
          </div>
        </div>

        <div class="col-md-4 col-sm-6">
          <div class="card stat-card shadow-sm border-0 h-100">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-muted fw-semibold">Configured Holidays</span>
                <div class="p-2 bg-danger-subtle text-danger rounded-circle"><i class="bi bi-calendar-x fs-4"></i></div>
              </div>
              <h3 class="fw-bold mb-0 text-dark">{{ salaryResult.holidaysCount }} Days</h3>
              <small class="text-muted">Excludes weekend overlaps</small>
            </div>
          </div>
        </div>

        <div class="col-md-4 col-sm-6">
          <div class="card stat-card shadow-sm border-0 h-100">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-muted fw-semibold">Total Working Days</span>
                <div class="p-2 bg-info-subtle text-info rounded-circle"><i class="bi bi-briefcase fs-4"></i></div>
              </div>
              <h3 class="fw-bold mb-0 text-primary">{{ salaryResult.workingDays }} Days</h3>
              <small class="text-muted">Total - Weekends - Holidays</small>
            </div>
          </div>
        </div>

        <div class="col-md-4 col-sm-6">
          <div class="card stat-card shadow-sm border-0 h-100">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-muted fw-semibold">Approved Leave Days</span>
                <div class="p-2 bg-secondary-subtle text-secondary rounded-circle"><i class="bi bi-file-earmark-minus fs-4"></i></div>
              </div>
              <h3 class="fw-bold mb-0 text-danger">{{ salaryResult.approvedLeaveDays }} Days</h3>
              <small class="text-muted">Only approved leave deducted</small>
            </div>
          </div>
        </div>

        <div class="col-md-4 col-sm-6">
          <div class="card stat-card shadow-sm border-0 h-100">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-muted fw-semibold">Net Payable Days</span>
                <div class="p-2 bg-success-subtle text-success rounded-circle"><i class="bi bi-check-circle fs-4"></i></div>
              </div>
              <h3 class="fw-bold mb-0 text-success">{{ salaryResult.payableDays }} Days</h3>
              <small class="text-muted">Working Days - Approved Leaves</small>
            </div>
          </div>
        </div>

        <!-- Formula Calculation Card -->
        <div class="col-12">
          <div class="card shadow-sm border-0">
            <div class="card-header bg-white py-3">
              <h5 class="card-title mb-0 fw-bold text-dark">
                <i class="bi bi-journal-check text-success me-2"></i>Salary Calculation Breakdown & Formula
              </h5>
            </div>
            <div class="card-body">
              <div class="row g-3">
                <div class="col-md-6">
                  <div class="p-3 bg-light rounded border">
                    <h6 class="fw-bold text-primary mb-2">1. Per Day Salary Formula:</h6>
                    <p class="mb-1 code">Per Day Salary = Monthly Salary / Working Days</p>
                    <p class="fw-semibold mb-0 text-dark">
                      ₹{{ salaryResult.monthlySalary | number:'1.2-2' }} / {{ salaryResult.workingDays }} =
                      <span class="text-primary">₹{{ salaryResult.perDaySalary | number:'1.2-2' }} per day</span>
                    </p>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="p-3 bg-light rounded border">
                    <h6 class="fw-bold text-success mb-2">2. Payable Salary Formula:</h6>
                    <p class="mb-1 code">Payable Salary = Per Day Salary × Payable Days</p>
                    <p class="fw-semibold mb-0 text-dark">
                      ₹{{ salaryResult.perDaySalary | number:'1.2-2' }} × {{ salaryResult.payableDays }} =
                      <span class="text-success fw-bold">₹{{ salaryResult.payableSalary | number:'1.2-2' }}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class SalaryCalculationComponent implements OnInit {
  employees: User[] = [];
  selectedUserId: number = 0;
  selectedMonth: number = 8; // Default August
  selectedYear: number = 2026;

  salaryResult: SalaryCalculationResult | null = null;
  isCalculating = false;
  errorMessage = '';

  months = [
    { value: 1, name: 'January' },
    { value: 2, name: 'February' },
    { value: 3, name: 'March' },
    { value: 4, name: 'April' },
    { value: 5, name: 'May' },
    { value: 6, name: 'June' },
    { value: 7, name: 'July' },
    { value: 8, name: 'August' },
    { value: 9, name: 'September' },
    { value: 10, name: 'October' },
    { value: 11, name: 'November' },
    { value: 12, name: 'December' }
  ];

  constructor(
    private salaryService: SalaryService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.authService.getUsers().subscribe({
      next: (users) => {
        this.employees = users;
        const loggedUser = this.authService.currentUser();
        if (loggedUser) {
          this.selectedUserId = loggedUser.userId;
        } else if (users.length > 0) {
          this.selectedUserId = users[0].userId;
        }
        // Auto calculate initial view for August 2026
        this.onCalculateSalary();
      },
      error: () => {
        // Fallback default list if backend user fetch fails
        this.selectedUserId = 3; // employee1
        this.onCalculateSalary();
      }
    });
  }

  onCalculateSalary(): void {
    if (!this.selectedUserId || this.selectedUserId === 0) return;

    this.isCalculating = true;
    this.errorMessage = '';

    this.salaryService.calculateSalary(this.selectedUserId, this.selectedMonth, this.selectedYear).subscribe({
      next: (result) => {
        this.salaryResult = result;
        this.isCalculating = false;
      },
      error: (err) => {
        this.isCalculating = false;
        this.errorMessage = err.error?.message || 'Failed to calculate salary.';
      }
    });
  }
}
