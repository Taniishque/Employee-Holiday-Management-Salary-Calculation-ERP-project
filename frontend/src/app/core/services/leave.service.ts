import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApplyLeaveRequest, Leave } from '../models/leave.model';

@Injectable({
  providedIn: 'root'
})
export class LeaveService {
  private readonly apiUrl = 'http://localhost:5000/api/leaves';

  constructor(private http: HttpClient) {}

  getLeaves(userId?: number): Observable<Leave[]> {
    const url = userId ? `${this.apiUrl}?userId=${userId}` : this.apiUrl;
    return this.http.get<Leave[]>(url);
  }

  applyLeave(request: ApplyLeaveRequest): Observable<any> {
    return this.http.post<any>(this.apiUrl, request);
  }

  updateLeaveStatus(leaveId: number, status: 'Approved' | 'Rejected' | 'Pending'): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${leaveId}/status`, { status });
  }
}
