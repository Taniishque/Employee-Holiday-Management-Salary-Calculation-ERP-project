# Employee Holiday Management & Salary Calculation ERP

A full-stack enterprise web application designed to streamline company holiday scheduling, employee leave tracking, and automated payroll/salary computation. Built using **ASP.NET Core Web API**, **Entity Framework Core**, **Microsoft SQL Server**, and **Angular**.

---

## 🚀 Key Features

### 1. Holiday Management Module
- View company-wide paid holidays and regional festival calendars.
- Admin management for creating, updating, and removing holiday schedules.
- Automatic holiday conflict detection preventing duplicate scheduling.

### 2. Employee Leave Tracking & Management
- Interactive leave application interface powered by Angular Reactive Forms.
- Cross-field validation ensuring date consistency (`ToDate >= FromDate`).
- Real-time leave status dashboard with status badges (`Pending`, `Approved`, `Rejected`).
- Multi-tier role authorization (Admin, Supervisor, Employee).

### 3. Automated Payroll & Salary Calculation Engine
- Automated gross-to-net salary computation based on:
  - Base monthly salary
  - Working days in the selected calendar month
  - Configured company holidays & weekends (Saturdays/Sundays)
  - Approved paid leave balances vs. unpaid absences
- Precise per-day rate computation with financial rounding standards.
- Instant breakdown summary for payroll review and reporting.

---

## 🛠️ Architecture & Tech Stack

- **Backend:**
  - **Framework:** ASP.NET Core Web API (.NET 10)
  - **Language:** C# (Object-Oriented Design, Dependency Injection)
  - **ORM & Data Access:** Entity Framework Core with Repository Pattern
  - **Security:** JWT (JSON Web Tokens) Authentication & Role-Based Authorization, Password Hashing
  - **API Documentation:** Swagger OpenAPI with automated endpoint testing

- **Frontend:**
  - **Framework:** Angular
  - **State Management:** Reactive Forms & RxJS Observables
  - **Styling:** Responsive UI components with Bootstrap 5

- **Database:**
  - **RDBMS:** Microsoft SQL Server (LocalDB / SSMS)
  - **Data Modeling:** Normalized schema design (3NF), code-first migrations, foreign key cascading constraints

---

## 📁 Project Structure

```
├── backend/
│   ├── Controllers/            # API Controllers (Holidays, Leaves, Salary, Auth)
│   ├── Data/                   # AppDbContext, DbInitializer (Seed data)
│   ├── DTOs/                   # Data Transfer Objects
│   ├── Models/                 # Domain Entities (User, Holiday, Leave)
│   ├── Repositories/           # Repository Pattern (Interfaces & Implementations)
│   ├── Program.cs              # DI container, Middleware pipeline, JWT setup
│   └── appsettings.json        # Database Connection Strings & App Configuration
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/     # Holiday list & shared UI components
│   │   │   ├── core/           # Auth, guards, HTTP interceptors
│   │   │   ├── features/       # Modules: Auth, Holidays, Leaves, Salary
│   │   │   └── services/       # Angular services communicating via REST APIs
│   │   └── styles.css
│   └── angular.json
│
└── .gitignore                  # Clean build artifact filtering
```

---

## ⚙️ Getting Started

### Prerequisites
- [.NET SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) & npm
- [Angular CLI](https://angular.dev/) (`npm install -g @angular/cli`)
- [SQL Server](https://www.microsoft.com/sql-server/) / LocalDB

### 1. Run the Backend API
```bash
cd backend
dotnet restore
dotnet run
```
The API server will start on `http://localhost:5000` (or `https://localhost:7000`).  
Swagger documentation is accessible at `http://localhost:5000/swagger`.

### 2. Run the Angular Frontend
```bash
cd frontend
npm install
ng serve
```
Open your browser and navigate to `http://localhost:4200`.

---

## 📄 License
This project is developed for educational and portfolio demonstration purposes.
