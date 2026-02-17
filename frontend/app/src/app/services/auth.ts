import { Injectable } from '@angular/core';
import { Backend } from './backend';
@Injectable({
  providedIn: 'root',
})

export class Auth {

  // async hashPassword(plain_password: string): Promise<string> {
  //   // Hash the password in the way the db expects it
  //   return await bcrypt.hash(plain_password, 10);
  // }
  backend = new Backend();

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
    if (login_res.ok)
    {
      return login_res;
    }
    else
    {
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

    const request_body: any = { "user_name": user_name, "user_password": plain_password };
    let register_res: Response = await this.backend.appPost(request_body, "auth", "register");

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
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let logout_res: Response = await this.backend.appPost(request_body, "auth", "logout", undefined, csrf_headers);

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
    let me_res: Response = await this.backend.appGet("auth", "me");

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
    let me_res: Response = await this.backend.appGet("auth","me");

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
