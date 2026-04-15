import { Injectable, signal } from '@angular/core';
import { Backend } from './backend';

export interface UserData {
  user_id: string;
  user_name: string;
  user_type: string;
  is_locked: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class Users {
  backend = new Backend();
  allUsers = signal<UserData[]>([]);

  constructor() { }

  async listUsers(): Promise<Response> {
    // Admin only endpoint
    // Returns a list of all registered users
    // Used by admin dashboard
    try {
      let users_res: Response = await this.backend.appGet("users", "get/all");

      if (users_res.ok) {
        const data = await users_res.json();

        if (data.content) {
          const users: UserData[] = data.content.map((user: any) => ({
            user_id: user.user_id,
            user_name: user.user_name,
            user_type: user.user_type,
            is_locked: user.is_locked,
          }));
          
          this.allUsers.set(users);
          console.log("Fetched users successfully:", this.allUsers());
        }

        return users_res;
      } else {
        console.error("Failed to fetch users with status: " + users_res.status);
        return users_res;
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      throw error;
    }
  }

  async unlockUser(userId: string): Promise<Response> {
    // Admin-only endpoint
    // Unlocks a user account
    try {
      const csrf_headers = await this.backend.getHeadersWithCsrf();
      const request_body = {}; // Empty body as per backend endpoint

      let unlock_res: Response = await this.backend.appPost(
        request_body,
        "users",
        `unlock/${userId}`,
        undefined,
        csrf_headers
      );

      if (unlock_res.ok) {
        const data = await unlock_res.json();
        console.log("User unlocked successfully:", data.msg);
        // Refresh the users list after unlocking
        await this.listUsers();
        return unlock_res;
      } else {
        const data = await unlock_res.json();
        console.error("Failed to unlock user:", data.msg);
        return unlock_res;
      }
    } catch (error) {
      console.error("Error unlocking user:", error);
      throw error;
    }
  }

  async lockUser(userId: string): Promise<Response> {
    // Admin-only endpoint
    // Locks a user account
    try {
      const csrf_headers = await this.backend.getHeadersWithCsrf();
      const request_body = {}; // Empty body as per backend endpoint

      let lock_res: Response = await this.backend.appPost(
        request_body,
        "users",
        `lock/${userId}`,
        undefined,
        csrf_headers
      );

      if (lock_res.ok) {
        const data = await lock_res.json();
        console.log("User locked successfully:", data.msg);
        // Refresh the users list after locking
        await this.listUsers();
        return lock_res;
      } else {
        const data = await lock_res.json();
        console.error("Failed to lock user:", data.msg);
        return lock_res;
      }
    } catch (error) {
      console.error("Error locking user:", error);
      throw error;
    }
  }
}