import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Auth } from '../services/auth';
import { Router } from '@angular/router';
import { Users } from '../services/users';

@Component({
  selector: 'app-login-component',
  imports: [CommonModule, FormsModule],
  standalone: true,
  templateUrl: './login-component.html',
  styleUrls: ['./login-component.scss'],
})
export class LoginComponent {
  @Output() closeLoginModal = new EventEmitter<void>();

  isRegisterMode = false;
  username = '';
  password = '';
  errorMessage = '';
  isLoading = false;

  constructor(
    private auth: Auth,
    private router: Router,
    private users: Users
  ) { }

  toggleMode() {
    this.isRegisterMode = !this.isRegisterMode;
    this.errorMessage = '';
    this.username = '';
    this.password = '';
  }

  validateUsername(): boolean {
    const usernameRegex = /^[a-z]{8}$/;
    return usernameRegex.test(this.username);
  }

  validatePassword(): boolean {
    if (this.password.length !== 12) return false;

    const hasUppercase = /[A-Z]/.test(this.password);
    const hasLowercase = /[a-z]/.test(this.password);
    const hasNumeric = /\d/.test(this.password);
    const hasSymbol = /[@$!%*?&]/.test(this.password);

    return hasUppercase && hasLowercase && hasNumeric && hasSymbol;
  }

  async onSubmit() {
    this.errorMessage = '';

    // Validate username
    if (!this.validateUsername()) {
      this.errorMessage = 'Username must be exactly 8 lowercase letters';
      return;
    }

    // Validate password for registration
    if (this.isRegisterMode && !this.validatePassword()) {
      this.errorMessage = 'Password must be exactly 12 characters with at least 1 uppercase, 1 lowercase, 1 number, and 1 symbol (@$!%*?&)';
      return;
    }

    // Validate password length for login
    if (!this.isRegisterMode && this.password.length !== 12) {
      this.errorMessage = 'Password must be exactly 12 characters';
      return;
    }

    this.isLoading = true;

    try {
      if (this.isRegisterMode) {
        const response = await this.auth.register(this.username, this.password);
        if (response === null) {
          this.errorMessage = 'Registration validation failed';
        } else if (response.ok) {
          // Switch to login mode after successful registration
          this.toggleMode();
          this.errorMessage = '';
        } else {
          const data = await response.json();
          this.errorMessage = data.msg || data.message || 'Registration failed';
        }
      } else {
        // Login section
        const response = await this.auth.login(this.username, this.password);

        if (response.ok) {
          // Successful login - reset failed attempts
          this.auth.setLoggedIn(true);
          this.router.navigate(['/']);
        } else {
          // Failed login - increment attempts
          const data = await response.json();
          this.errorMessage = data.msg;
        }
      }
    } catch (error) {
      this.errorMessage = 'An error occurred. Please try again.';
      console.error('Login error:', error);
    } finally {
      this.isLoading = false;
    }
  }

  close() {
    this.router.navigate(['/']);
  }
}