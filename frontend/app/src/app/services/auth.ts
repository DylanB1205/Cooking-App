import { Injectable } from '@angular/core';
import bcrypt from 'bcrypt';
import { Recipes } from './recipes';
@Injectable({
  providedIn: 'root',
})

export class Auth {
  
  async authGet (endpoint: string): Promise<Response> {
    return fetch(`http://localhost:5000/api/auth/${endpoint}`, {
      method: "GET",
      credentials: "include",
      headers: { "Content-Type": "application/json" }
    });
  }

  async authPost (body: any, endpoint: string): Promise<Response> {
    return fetch(`http://localhost:5000/api/auth/${endpoint}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  }

  async hashPassword(plain_password: string): Promise<string> {
    // Hash the password in the way the db expects it
    return await bcrypt.hash(plain_password, 10);
  }

  async login (user_name: string, plain_password: string): Promise<Response> {
    // POST to login into the system
    // send username and password to backend
    // backend will return a token if credentials are valid
    const hashed_password: string = await this.hashPassword(plain_password=plain_password);
    const request_body: any = { "user_name": user_name, "user_password": hashed_password };
    let login_res: Response = await this.authPost(request_body, "login");
    if (login_res.ok)
    {
      return login_res;
    }
    else
    {
      return login_res; // TEMPORARY
    }
  }

  async register (user_name: string, plain_password:string) {
    // Create a new user account
    // backend will validate
    const password_regex: RegExp = new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$");
    if (!password_regex.test(plain_password))
    {
      return null;
    }

    const user_name_regex: RegExp = new RegExp("^[a-z]{8}$");
    if (!user_name_regex.test(user_name))
    {
      return null;
    }

    const hashed_password: string = await this.hashPassword(plain_password=plain_password);
    const request_body: any = { "user_name": user_name, "user_password": hashed_password };
    let register_res: Response = await this.authPost(request_body, "register");

    if (register_res.ok)
    {
      return register_res;
    }
    else
    {
      return register_res; // TEMPORARY
    }
  }

  async logout(): Promise<Response> {
    // log the user out 
    // Clears stored session data from browser
    const request_body: any = {};
    let logout_res: Response = await this.authPost(request_body, "logout");

    if (logout_res.ok)
    {
      return logout_res;
    }
    else
    {
      return logout_res; // TEMPORARY
    }
  }

  async getCurrentUser(): Promise<Response> {
    // Return the currently authenticated user
    // Fetch from backend
    let me_res: Response = await this.authGet("me");

    if (me_res.ok)
    {
      return me_res;
    }
    else
    {
      return me_res; // TEMPORARY
    }
  }

  async isAuthenticated(): Promise<boolean> {
    // Check whether user is currently logged in and valid
    let me_res: Response = await this.authGet("me");

    if (me_res.ok)
    {
      return true;
    }
    else
    {
      return false; // TEMPORARY
    }
  }
}
