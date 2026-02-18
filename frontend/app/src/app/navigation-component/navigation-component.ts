import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Auth } from '../services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navigation-component',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navigation-component.html',
  styleUrls: ['./navigation-component.scss'],
})
export class NavigationComponent  {
  showDropdown = false;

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
}