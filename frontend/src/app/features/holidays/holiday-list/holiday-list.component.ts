import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HolidayService } from '../../../core/services/holiday.service';
import { AuthService } from '../../../core/services/auth.service';
import { CreateHolidayRequest, Holiday } from '../../../core/models/holiday.model';

@Component({
  selector: 'app-holiday-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <div class="row mb-4 align-items-center">
        <div class="col">
          <h2 class="fw-bold mb-1"><i class="bi bi-calendar-event text-primary me-2"></i>Holiday List Management</h2>
          <p class="text-muted mb-0">Supervisor and Admin holiday management workspace. Employees cannot apply leave on configured dates.</p>
        </div>
      </div>

      <!-- Alert Messages -->
      <div *ngIf="successMessage" class="alert alert-success alert-dismissible fade show" role="alert">
        <i class="bi bi-check-circle-fill me-2"></i>{{ successMessage }}
        <button type="button" class="btn-close" (click)="successMessage = ''"></button>
      </div>
      <div *ngIf="errorMessage" class="alert alert-danger alert-dismissible fade show" role="alert">
        <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ errorMessage }}
        <button type="button" class="btn-close" (click)="errorMessage = ''"></button>
      </div>

      <!-- Add / Upload Forms Card -->
      <div class="row g-4 mb-4">
        <!-- Add Holiday Form -->
        <div class="col-md-7">
          <div class="card h-100 shadow-sm border-0">
            <div class="card-header bg-white py-3">
              <h5 class="card-title mb-0 fw-bold text-dark">
                <i class="bi bi-plus-circle text-primary me-2"></i>Add New Holiday
              </h5>
            </div>
            <div class="card-body">
              <form (ngSubmit)="onAddHoliday()">
                <div class="mb-3">
                  <label class="form-label fw-semibold">Holiday Name <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    class="form-control"
                    [(ngModel)]="newHoliday.holidayName"
                    name="holidayName"
                    placeholder="e.g. Independence Day"
                    required
                    minlength="3"
                  />
                  <small class="text-muted">Minimum 3 characters required.</small>
                </div>

                <div class="mb-3">
                  <label class="form-label fw-semibold">Holiday Date <span class="text-danger">*</span></label>
                  <input
                    type="date"
                    class="form-control"
                    [(ngModel)]="newHoliday.holidayDate"
                    name="holidayDate"
                    required
                  />
                </div>

                <div class="mb-3">
                  <label class="form-label fw-semibold">Description</label>
                  <textarea
                    class="form-control"
                    [(ngModel)]="newHoliday.description"
                    name="description"
                    rows="2"
                    placeholder="e.g. National Holiday"
                    maxlength="250"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  class="btn btn-primary px-4 fw-semibold"
                  [disabled]="isSubmitting || !newHoliday.holidayName || newHoliday.holidayName.length < 3 || !newHoliday.holidayDate"
                >
                  <span *ngIf="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                  <i *ngIf="!isSubmitting" class="bi bi-check2-circle me-1"></i> Save Holiday
                </button>
              </form>
            </div>
          </div>
        </div>

        <!-- CSV Batch Upload Form -->
        <div class="col-md-5">
          <div class="card h-100 shadow-sm border-0">
            <div class="card-header bg-white py-3">
              <h5 class="card-title mb-0 fw-bold text-dark">
                <i class="bi bi-file-earmark-spreadsheet text-success me-2"></i>Upload Holiday List (CSV)
              </h5>
            </div>
            <div class="card-body d-flex flex-column justify-content-between">
              <div>
                <p class="text-muted small">
                  Upload a CSV file with headers <strong>HolidayName, HolidayDate, Description</strong> to populate holidays in SQL Server.
                </p>
                <div class="mb-3">
                  <input
                    type="file"
                    class="form-control"
                    (change)="onFileSelected($event)"
                    accept=".csv"
                  />
                </div>
                <div class="p-3 bg-light rounded border text-muted small mb-3">
                  <strong>Sample CSV Format:</strong>
                  <pre class="mb-0 mt-1" style="font-size: 0.8rem;">HolidayName,HolidayDate,Description
Independence Day,2026-08-15,National Holiday
Gandhi Jayanti,2026-10-02,National Holiday</pre>
                </div>
              </div>

              <button
                type="button"
                class="btn btn-success w-100 fw-semibold"
                (click)="onUploadHolidays()"
                [disabled]="isUploading || !selectedFile"
              >
                <span *ngIf="isUploading" class="spinner-border spinner-border-sm me-2"></span>
                <i *ngIf="!isUploading" class="bi bi-upload me-1"></i> Upload Holiday CSV
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Holidays Table Card -->
      <div class="card shadow-sm border-0">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 class="card-title mb-0 fw-bold text-dark">
            <i class="bi bi-list-stars text-info me-2"></i>Configured Holidays List
          </h5>
          <span class="badge bg-primary rounded-pill fs-6">{{ holidays.length }} Holiday(s)</span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-4">#</th>
                  <th>Holiday Name</th>
                  <th>Holiday Date</th>
                  <th>Day of Week</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let h of holidays; let i = index">
                  <td class="ps-4 text-muted fw-bold">{{ i + 1 }}</td>
                  <td class="fw-semibold text-primary">{{ h.holidayName }}</td>
                  <td>
                    <span class="badge bg-light text-dark border">
                      <i class="bi bi-calendar3 me-1"></i>{{ h.holidayDate | date:'fullDate' }}
                    </span>
                  </td>
                  <td>
                    <span class="badge" [ngClass]="isWeekend(h.holidayDate) ? 'bg-warning text-dark' : 'bg-info text-dark'">
                      {{ getDayOfWeek(h.holidayDate) }}
                    </span>
                  </td>
                  <td class="text-secondary">{{ h.description || '-' }}</td>
                </tr>
                <tr *ngIf="holidays.length === 0">
                  <td colspan="5" class="text-center py-4 text-muted">
                    <i class="bi bi-calendar-x fs-2 d-block mb-2"></i>
                    No holidays configured yet. Add or upload holidays above.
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
export class HolidayListComponent implements OnInit {
  holidays: Holiday[] = [];
  newHoliday: CreateHolidayRequest = {
    holidayName: '',
    holidayDate: '',
    description: ''
  };

  selectedFile: File | null = null;
  isSubmitting = false;
  isUploading = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private holidayService: HolidayService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadHolidays();
  }

  loadHolidays(): void {
    this.holidayService.getHolidays().subscribe({
      next: (data) => {
        this.holidays = data;
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to load holidays.';
      }
    });
  }

  onAddHoliday(): void {
    if (!this.newHoliday.holidayName || this.newHoliday.holidayName.length < 3 || !this.newHoliday.holidayDate) {
      this.errorMessage = 'Holiday Name must be at least 3 characters and date is required.';
      return;
    }

    this.isSubmitting = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.holidayService.addHoliday(this.newHoliday).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.successMessage = res.message || 'Holiday added successfully.';
        this.newHoliday = { holidayName: '', holidayDate: '', description: '' };
        this.loadHolidays();
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err.status === 409) {
          this.errorMessage = 'Holiday already exists for this date.';
        } else {
          this.errorMessage = err.error?.message || 'Failed to add holiday.';
        }
      }
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  onUploadHolidays(): void {
    if (!this.selectedFile) return;

    this.isUploading = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.holidayService.uploadHolidays(this.selectedFile).subscribe({
      next: (res) => {
        this.isUploading = false;
        this.successMessage = res.message || 'Holidays uploaded successfully.';
        this.selectedFile = null;
        this.loadHolidays();
      },
      error: (err) => {
        this.isUploading = false;
        this.errorMessage = err.error?.message || 'Failed to upload holiday CSV.';
      }
    });
  }

  getDayOfWeek(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'long' });
  }

  isWeekend(dateStr: string): boolean {
    const d = new Date(dateStr);
    const day = d.getDay();
    return day === 0 || day === 6;
  }
}
