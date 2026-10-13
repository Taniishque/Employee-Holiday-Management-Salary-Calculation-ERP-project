export interface User {
  userId: number;
  username: string;
  fullName: string;
  role: string;
  monthlySalary: number;
  email?: string;
}

export interface AuthResponse {
  token: string;
  userId: number;
  username: string;
  fullName: string;
  role: string;
  monthlySalary: number;
}
