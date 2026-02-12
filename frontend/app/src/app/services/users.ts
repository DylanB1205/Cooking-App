import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Users {
  
  getCurrentUser() {
    // Fetch the currently logged-in user's profile info
    // Includes username, role, lock status, etc.
  }

  listUsers() {
    // Admin only endpoint
    // Returns a list of all registered users
    // Used by admin dashboard
  }

  unlockUser(userId: string) {
    // Admin-only endpoint
    // Unlocks a user account
  }

  lockUser(userId: string) {
    // Admin-only endpoint
    // Locks a user account
  }
}
