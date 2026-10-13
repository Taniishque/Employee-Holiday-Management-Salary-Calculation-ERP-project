import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <main class="py-3">
      <router-outlet></router-outlet>
    </main>
    <footer class="bg-white border-top py-3 mt-5 text-center text-muted small">
      <div class="container">
        Holiday, Leave & Salary Management System &copy; 2026 | Built with ASP.NET Core & Angular
      </div>
    </footer>
  `
})
export class App {
  title = 'frontend';
}
