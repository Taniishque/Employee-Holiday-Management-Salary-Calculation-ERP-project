export interface Holiday {
  holidayId: number;
  holidayName: string;
  holidayDate: string; // ISO String format (YYYY-MM-DD)
  description?: string;
  createdAt?: string;
}

export interface CreateHolidayRequest {
  holidayName: string;
  holidayDate: string;
  description?: string;
}
