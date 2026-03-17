import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Auth } from '../services/auth';
import { Router } from '@angular/router';
import { Users, UserData } from '../services/users';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

@Component({
  selector: 'app-dashboard-component',
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatTooltipModule,
    MatSlideToggleModule,
    FormsModule
  ],
  standalone: true,
  templateUrl: './dashboard-component.html',
  styleUrl: './dashboard-component.scss',
})
export class DashboardComponent implements OnInit {
  isAdmin = false;
  displayedColumns: string[] = ['user_name', 'user_type', 'status', 'actions'];
  searchTerm: string = '';

  constructor(
    public auth: Auth,
    private router: Router,
    public users: Users
  ) { }

  async ngOnInit() {
    if (!this.auth.currentUser()) {
      await this.auth.getCurrentUser();
    }

    this.isAdmin = this.auth.isAdmin();

    if (this.isAdmin) {
      await this.users.listUsers();
    }
  }

  isUserAdmin(userType: string): boolean {
    return userType === 'app_sys_admin' || userType === 'app_gro_admin';
  }

  getFilteredUsers(): UserData[] {
    let filtered = this.users.allUsers();

    // Filter by search term
    if (this.searchTerm) {
      filtered = filtered.filter(user =>
        user.user_name.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    // Sort alphabetically by username
    return filtered.sort((a, b) => a.user_name.localeCompare(b.user_name));
  }

  async toggleUserLock(user: UserData) {
    if (user.is_locked) {
      await this.users.unlockUser(user.user_id);
    } else {
      await this.users.lockUser(user.user_id);
    }
  }

  getUserTypeDisplay(userType: string): string {
    switch (userType) {
      case 'app_sys_admin':
        return 'System Admin';
      case 'app_gro_admin':
        return 'Grocery Admin';
      case 'app_user':
        return 'User';
      default:
        return userType;
    }
  }
}