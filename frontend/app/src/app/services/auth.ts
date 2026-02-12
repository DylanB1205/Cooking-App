import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  
  login (username: string, password: string) {
    // POST to login into the system
    // send username and password to backend
    // backend will return a token if credentials are valid
  }

  register (data: any) {
    // Create a new user account
    // backend will validate
  }

  logout() {
    // log the user out 
    // Clears stored session data from browser
    // No backend call required
  }

  getCurrentUser() {
    // Return the currently authenticated user
    // Fetch from backend
  }

  isAuthenticated() {
    // Check whether user is currently logged in and valid
  }
}
