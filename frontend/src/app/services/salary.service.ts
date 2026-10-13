import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { SalaryCalculationResult } from '../models/salary.model';

@Injectable({
  providedIn: 'root'
})
export class SalaryService {
  private readonly apiUrl = 'http://localhost:5000/api/salary';

  constructor(private http: HttpClient) {}

  calculateSalary(userId: number, month: number, year: number): Observable<SalaryCalculationResult> {
    return this.http.get<{ message: string; data: SalaryCalculationResult }>(
      `${this.apiUrl}/calculate?userId=${userId}&month=${month}&year=${year}`
    ).pipe(
      map(res => res.data)
    );
  }
}
