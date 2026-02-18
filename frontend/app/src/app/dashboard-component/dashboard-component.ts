import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Auth, User } from '../services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard-component',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './dashboard-component.html',
  styleUrl: './dashboard-component.scss',
})
export class DashboardComponent implements OnInit {
  isAdmin = false;

  constructor(
    public auth: Auth,
    private router: Router
  ) { }

  async ngOnInit() {
    // If not authenticated, redirect to login
    const authenticated = await this.auth.isAuthenticated();
    if (!authenticated) {
      this.router.navigate(['/login']);
      return;
    }

    // Ensure user data is loaded
    if (!this.auth.currentUser()) {
      await this.auth.getCurrentUser();
    }

    // Check if user is admin
    this.isAdmin = this.auth.isAdmin();
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }
}