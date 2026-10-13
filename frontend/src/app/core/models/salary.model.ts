export interface SalaryCalculationResult {
  userId: number;
  employeeName: string;
  month: number;
  year: number;
  monthName: string;
  monthlySalary: number;
  totalDays: number;
  saturdays: number;
  sundays: number;
  totalWeekends: number;
  holidaysCount: number;
  workingDays: number;
  approvedLeaveDays: number;
  perDaySalary: number;
  payableDays: number;
  payableSalary: number;
}
