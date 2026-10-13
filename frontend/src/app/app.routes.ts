import { Routes } from '@angular/router';
import { HolidayListComponent } from './features/holidays/holiday-list/holiday-list.component';
import { ApplyLeaveComponent } from './features/leaves/apply-leave/apply-leave.component';
import { SalaryCalculationComponent } from './features/salary/salary-calculation/salary-calculation.component';
import { LoginComponent } from './features/auth/login/login.component';

export const routes: Routes = [
  { path: '', redirectTo: 'holidays', pathMatch: 'full' },
  { path: 'holidays', component: HolidayListComponent },
  { path: 'apply-leave', component: ApplyLeaveComponent },
  { path: 'salary-calculation', component: SalaryCalculationComponent },
  { path: 'login', component: LoginComponent },
  { path: '**', redirectTo: 'holidays' }
];
