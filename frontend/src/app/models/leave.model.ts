export interface Leave {
  leaveId: number;
  userId: number;
  employeeName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedOn: string;
}

export interface ApplyLeaveRequest {
  userId: number;
  startDate: string;
  endDate: string;
  reason: string;
}
