import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Auth } from '../services/auth';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-navigation-component',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule],
  templateUrl: './navigation-component.html',
  styleUrls: ['./navigation-component.scss'],
})
export class NavigationComponent {
  showDropdown = false;
  profileIcon = 'account_circle'; // Material icon name for profile

  constructor(public auth: Auth, private router: Router) { }

  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
  }

  closeDropdown() {
    this.showDropdown = false;
  }

  async logout() {
    await this.auth.logout();
    this.showDropdown = false;
    this.router.navigate(['/']);
  }

  // Access controls
  canAccessRecipes(): boolean {
    return !this.auth.isLoggedIn() || (!this.auth.isAdmin() && !this.auth.isGroceryAdmin());
  }

  canAccessPantry(): boolean {
    return this.auth.isLoggedIn() && !this.auth.isAdmin() && !this.auth.isGroceryAdmin();
  }

  canAccessGrocery(): boolean {
    return this.auth.isLoggedIn() && !this.auth.isAdmin();
  }
}