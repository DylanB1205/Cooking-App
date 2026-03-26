import { inject, Injectable, signal } from '@angular/core';
import { Backend } from './backend';
import { Recipes } from './recipes';

export interface User {
  user_id: string;
  user_name: string;
  user_type: string;
  is_locked: boolean;
  csrf_token: string;
}

@Injectable({
  providedIn: 'root',
})

export class Auth {
  isLoggedIn = signal<boolean>(false);
  currentUser = signal<User | null>(null);

  setLoggedIn(value: boolean) {
    this.isLoggedIn.set(value);
  }

  setCurrentUser(user: User | null) {
    this.currentUser.set(user);
  }

  // async hashPassword(plain_password: string): Promise<string> {
  //   // Hash the password in the way the db expects it
  //   return await bcrypt.hash(plain_password, 10);
  // }
  backend = new Backend();
  private recipes = inject(Recipes);

  async login (
    user_name: string,
    plain_password: string
  ): Promise<Response> 
  {
    // POST to login into the system
    // send username and password to backend
    // backend will return a token if credentials are valid
    const request_body: any = { "user_name": user_name, "user_password": plain_password };
    let login_res: Response = await this.backend.appPost(request_body, "auth", "login");

    // const data = await login_res.json();
    // console.log("Login response data:", data);
    if (login_res.ok)
    {
      console.log("Login successful", login_res);
      await this.getCurrentUser(); // Fetch user data after successful login
      return login_res;
    }
    else
    {
      console.error("login failed with status: " + login_res.status);
      return login_res; // TEMPORARY
    }
  }

  async register (
    user_name: string,
    plain_password:string
  ) 
  {
    // Create a new user account
    // backend will validate
    const password_regex: RegExp = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!password_regex.test(plain_password))
    {
      console.log("Password does not meet 1st requirements");
      return null;
    }

    const user_name_regex: RegExp = new RegExp("^[a-z]{8}$");

    if (!user_name_regex.test(user_name))
    {
      console.log("Username does not meet 2nd requirements");
      return null;
    }

    const request_body: any = { "user_name": user_name, "user_password": plain_password };
    let register_res: Response = await this.backend.appPost(request_body, "auth", "register");

    if (register_res.ok)
    {
      console.log("Registration successful");
      return register_res;
    }
    else
    {
      console.error("Registration failed with status: " + register_res.status);
      return register_res; // TEMPORARY
    }
  }

  async logout(): Promise<Response> {
    // log the user out 
    // Clears stored session data from browser
    const request_body: any = {};
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let logout_res: Response = await this.backend.appPost(request_body, "auth", "logout", undefined, csrf_headers);

    if (logout_res.ok)
    {
      console.log("Logout successful");
      this.setCurrentUser(null); // clear current user data on successful logout
      this.setLoggedIn(false); // update logged in status
      return logout_res;
    }
    else 
    {
      console.log("Logout was not successful");
      return logout_res; // TEMPORARY
    }
  }

  async getCurrentUser(): Promise<Response> {
    // Return the currently authenticated user
    // Fetch from backend
    let me_res: Response = await this.backend.appGet("auth", "me");

    if (me_res.ok)
    {
      const data = await me_res.json();
      console.log("Current user data:", data);
      
      const userClaims = data.content.user;
      const userInfo: User = {
        user_id: userClaims.user_id,
        user_name: userClaims.user_name,
        user_type: userClaims.user_type,
        is_locked: userClaims.is_locked,
        csrf_token: userClaims.csrf
      };

      this.setCurrentUser(userInfo);

      await this.recipes.getMyRecipes(); // Fetch user recipes after setting current user

      return me_res;
    }
    else
    {
      return me_res; // TEMPORARY
    }
  }

  async isAuthenticated(): Promise<boolean> {
    // Check whether user is currently logged in and valid
    let me_res: Response = await this.backend.appGet("auth","me");

    if (me_res.ok)
    {
      return true;
    }
    else
    {
      console.log("A user is not currently signed in and authenticated");
      return false; // TEMPORARY
    }
  }

  // check for if the user is an administrator
  isAdmin(): boolean {
    return this.currentUser()?.user_type === "app_sys_admin";
  }

  // Check for if the user is a grocery administrator
  isGroceryAdmin(): boolean {
    return this.currentUser()?.user_type === "app_gro_admin";
  }
}
