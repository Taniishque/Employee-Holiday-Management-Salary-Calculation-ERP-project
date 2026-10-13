import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LeaveService } from '../../../core/services/leave.service';
import { HolidayService } from '../../../core/services/holiday.service';
import { AuthService } from '../../../core/services/auth.service';
import { ApplyLeaveRequest, Leave } from '../../../core/models/leave.model';
import { Holiday } from '../../../core/models/holiday.model';

@Component({
  selector: 'app-apply-leave',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <div class="row mb-4 align-items-center">
        <div class="col">
          <h2 class="fw-bold mb-1"><i class="bi bi-calendar-check text-success me-2"></i>Apply Employee Leave</h2>
          <p class="text-muted mb-0">Submit leave applications for working days. Weekends and holidays are restricted.</p>
        </div>
      </div>

      <!-- Messages -->
      <div *ngIf="successMessage" class="alert alert-success alert-dismissible fade show" role="alert">
        <i class="bi bi-check-circle-fill me-2"></i>{{ successMessage }}
        <button type="button" class="btn-close" (click)="successMessage = ''"></button>
      </div>
      <div *ngIf="errorMessage" class="alert alert-danger alert-dismissible fade show" role="alert">
        <i class="bi bi-exclamation-triangle-fill me-2"></i><strong>Validation Error:</strong> {{ errorMessage }}
        <button type="button" class="btn-close" (click)="errorMessage = ''"></button>
      </div>

      <div class="row g-4 mb-4">
        <!-- Leave Application Form Card -->
        <div class="col-lg-5">
          <div class="card shadow-sm border-0">
            <div class="card-header bg-white py-3">
              <h5 class="card-title mb-0 fw-bold text-dark">
                <i class="bi bi-pencil-square text-primary me-2"></i>New Leave Application
              </h5>
            </div>
            <div class="card-body">
              <form (ngSubmit)="onApplyLeave()">
                <div class="mb-3">
                  <label class="form-label fw-semibold">Logged-in Employee</label>
                  <input
                    type="text"
                    class="form-control bg-light"
                    [value]="(authService.currentUser()?.fullName || 'John Doe') + ' (' + (authService.currentUser()?.role || 'Employee') + ')'"
                    readonly
                  />
                </div>

                <div class="row g-2 mb-3">
                  <div class="col-6">
                    <label class="form-label fw-semibold">Start Date <span class="text-danger">*</span></label>
                    <input
                      type="date"
                      class="form-control"
                      [(ngModel)]="leaveRequest.startDate"
                      name="startDate"
                      (change)="validateSelectedDates()"
                      required
                    />
                  </div>
                  <div class="col-6">
                    <label class="form-label fw-semibold">End Date <span class="text-danger">*</span></label>
                    <input
                      type="date"
                      class="form-control"
                      [(ngModel)]="leaveRequest.endDate"
                      name="endDate"
                      (change)="validateSelectedDates()"
                      required
                    />
                  </div>
                </div>

                <!-- Live Frontend Validation Warning Banner -->
                <div *ngIf="invalidDateWarning" class="alert alert-warning p-2 small mb-3 border-warning">
                  <i class="bi bi-exclamation-triangle-fill me-1 text-warning"></i>
                  <span>{{ invalidDateWarning }}</span>
                </div>

                <div class="mb-3">
                  <label class="form-label fw-semibold">Reason for Leave</label>
                  <textarea
                    class="form-control"
                    [(ngModel)]="leaveRequest.reason"
                    name="reason"
                    rows="3"
                    placeholder="Enter reason for leave..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  class="btn btn-primary w-100 fw-semibold py-2"
                  [disabled]="isSubmitting || !leaveRequest.startDate || !leaveRequest.endDate || invalidDateWarning !== ''"
                >
                  <span *ngIf="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                  <i *ngIf="!isSubmitting" class="bi bi-send me-1"></i> Submit Leave Application
                </button>
              </form>
            </div>
          </div>
        </div>

        <!-- Holidays Reference Quick View -->
        <div class="col-lg-7">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-header bg-white py-3">
              <h5 class="card-title mb-0 fw-bold text-dark">
                <i class="bi bi-calendar-x text-danger me-2"></i>Restricted Holidays & Weekend Rules
              </h5>
            </div>
            <div class="card-body">
              <div class="alert alert-info border-info mb-3">
                <i class="bi bi-info-circle-fill me-2"></i>
                <strong>Rules:</strong> Saturdays, Sundays, and configured Holidays are strictly non-working days. Leave applications covering any of these dates will be automatically blocked.
              </div>

              <h6 class="fw-bold text-dark mb-2">Configured Holidays Calendar:</h6>
              <div class="list-group list-group-flush border rounded overflow-auto" style="max-height: 250px;">
                <div *ngFor="let h of holidays" class="list-group-item d-flex justify-content-between align-items-center py-2">
                  <div>
                    <span class="fw-semibold text-dark">{{ h.holidayName }}</span>
                    <span class="text-muted d-block small">{{ h.description || 'Company Holiday' }}</span>
                  </div>
                  <span class="badge bg-primary rounded-pill">{{ h.holidayDate | date:'mediumDate' }}</span>
                </div>
                <div *ngIf="holidays.length === 0" class="list-group-item text-center text-muted py-3">
                  No configured holidays found.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Leave Records Table Card -->
      <div class="card shadow-sm border-0">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 class="card-title mb-0 fw-bold text-dark">
            <i class="bi bi-clock-history text-primary me-2"></i>Leave History & Status
          </h5>
          <span class="badge bg-secondary rounded-pill fs-6">{{ leaves.length }} Total Request(s)</span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-4">#</th>
                  <th>Employee Name</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Applied On</th>
                  <th *ngIf="authService.isAdminOrSupervisor()" class="text-end pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let l of leaves; let i = index">
                  <td class="ps-4 text-muted fw-bold">{{ i + 1 }}</td>
                  <td class="fw-semibold">{{ l.employeeName }}</td>
                  <td><span class="badge bg-light text-dark border">{{ l.startDate | date:'mediumDate' }}</span></td>
                  <td><span class="badge bg-light text-dark border">{{ l.endDate | date:'mediumDate' }}</span></td>
                  <td>{{ l.reason || '-' }}</td>
                  <td>
                    <span class="badge" [ngClass]="{
                      'bg-warning text-dark': l.status === 'Pending',
                      'bg-success': l.status === 'Approved',
                      'bg-danger': l.status === 'Rejected'
                    }">
                      <i class="bi me-1" [ngClass]="{
                        'bi-hourglass-split': l.status === 'Pending',
                        'bi-check-circle': l.status === 'Approved',
                        'bi-x-circle': l.status === 'Rejected'
                      }"></i>{{ l.status }}
                    </span>
                  </td>
                  <td class="text-muted small">{{ l.appliedOn | date:'mediumDate' }}</td>
                  <td *ngIf="authService.isAdminOrSupervisor()" class="text-end pe-4">
                    <div class="btn-group btn-group-sm">
                      <button
                        type="button"
                        class="btn btn-outline-success"
                        (click)="onUpdateStatus(l.leaveId, 'Approved')"
                        [disabled]="l.status === 'Approved'"
                        title="Approve Leave"
                      >
                        <i class="bi bi-check-lg"></i> Approve
                      </button>
                      <button
                        type="button"
                        class="btn btn-outline-danger"
                        (click)="onUpdateStatus(l.leaveId, 'Rejected')"
                        [disabled]="l.status === 'Rejected'"
                        title="Reject Leave"
                      >
                        <i class="bi bi-x-lg"></i> Reject
                      </button>
                    </div>
                  </td>
                </tr>
                <tr *ngIf="leaves.length === 0">
                  <td [attr.colspan]="authService.isAdminOrSupervisor() ? 8 : 7" class="text-center py-4 text-muted">
                    <i class="bi bi-inbox fs-2 d-block mb-2"></i>
                    No leave requests found.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ApplyLeaveComponent implements OnInit {
  leaves: Leave[] = [];
  holidays: Holiday[] = [];
  holidayDateSet: Set<string> = new Set();

  leaveRequest: ApplyLeaveRequest = {
    userId: 0,
    startDate: '',
    endDate: '',
    reason: ''
  };

  invalidDateWarning = '';
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private leaveService: LeaveService,
    private holidayService: HolidayService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.leaveRequest.userId = user.userId;
    } else {
      this.leaveRequest.userId = 3; // Default Employee John Doe
    }
    this.loadHolidays();
    this.loadLeaves();
  }

  loadHolidays(): void {
    this.holidayService.getHolidays().subscribe({
      next: (data) => {
        this.holidays = data;
        this.holidayDateSet = new Set(data.map(h => new Date(h.holidayDate).toISOString().split('T')[0]));
      }
    });
  }

  loadLeaves(): void {
    const user = this.authService.currentUser();
    const userIdQuery = this.authService.isAdminOrSupervisor() ? undefined : user?.userId;

    this.leaveService.getLeaves(userIdQuery).subscribe({
      next: (data) => {
        this.leaves = data;
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to load leaves.';
      }
    });
  }

  validateSelectedDates(): void {
    this.invalidDateWarning = '';

    if (!this.leaveRequest.startDate || !this.leaveRequest.endDate) return;

    const start = new Date(this.leaveRequest.startDate);
    const end = new Date(this.leaveRequest.endDate);

    if (start > end) {
      this.invalidDateWarning = 'Start date cannot be after end date.';
      return;
    }

    const current = new Date(start);
    while (current <= end) {
      const dayOfWeek = current.getDay();
      const dateIsoStr = current.toISOString().split('T')[0];

      // Check Saturday (6) or Sunday (0)
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        this.invalidDateWarning = 'Leave cannot be applied on weekend or holiday.';
        return;
      }

      // Check Holiday List
      if (this.holidayDateSet.has(dateIsoStr)) {
        this.invalidDateWarning = 'Leave cannot be applied on weekend or holiday.';
        return;
      }

      current.setDate(current.getDate() + 1);
    }
  }

  onApplyLeave(): void {
    this.validateSelectedDates();
    if (this.invalidDateWarning !== '') {
      this.errorMessage = this.invalidDateWarning;
      return;
    }

    const user = this.authService.currentUser();
    if (user) {
      this.leaveRequest.userId = user.userId;
    } else {
      this.leaveRequest.userId = 3;
    }

    this.isSubmitting = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.leaveService.applyLeave(this.leaveRequest).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.successMessage = res.message || 'Leave applied successfully.';
        this.leaveRequest.startDate = '';
        this.leaveRequest.endDate = '';
        this.leaveRequest.reason = '';
        this.invalidDateWarning = '';
        this.loadLeaves();
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = err.error?.message || 'Leave cannot be applied on weekend or holiday.';
      }
    });
  }

  onUpdateStatus(leaveId: number, status: 'Approved' | 'Rejected'): void {
    this.leaveService.updateLeaveStatus(leaveId, status).subscribe({
      next: (res) => {
        this.successMessage = res.message || `Leave status updated to ${status}.`;
        this.loadLeaves();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to update leave status.';
      }
    });
  }
}
