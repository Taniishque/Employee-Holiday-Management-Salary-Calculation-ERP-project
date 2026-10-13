export interface Holiday {
  holidayId: number;
  holidayName: string;
  holidayDate: string;
  description?: string;
  createdAt?: string;
}

export interface CreateHolidayRequest {
  holidayName: string;
  holidayDate: string;
  description?: string;
}
