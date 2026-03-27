import { environment } from "../../environments/environment";

export class Backend {

    DEFAULT_HEADERS = { "Content-Type": "application/json; charset=UTF-8" };
    
    constructor() {}


    async getCookie(
        name: string
    ): Promise<string | null>
    {
        // Get Document cookies as list
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) 
        {
            const cookie = cookies[i].trim();
            // Check if this cookie string begins with the name
            if (cookie.startsWith(name + '=')) {
            return decodeURIComponent(cookie.substring(name.length + 1));
            }
        }
        return null;
    }

    async getHeadersWithCsrf()
    {
        // Get the csrf cookie and check if it is null
        const csrf_cookie = await this.getCookie("csrf_access_token");
        if (csrf_cookie)
        {
            // Return modified headers with CSRF
            return { "Content-Type": "application/json; charset=UTF-8", "X-CSRF-TOKEN": csrf_cookie };
        }
        else 
        {
            // the CSRF Token was not found, so just send default headers and let the app handle it
            return this.DEFAULT_HEADERS;
        }
    }

    // CRUD ACTIONS

    async appGet (
        route: string,
        endpoint: string,
        base_url="http://" + environment.host_ip + ":5000/api",
        headers=this.DEFAULT_HEADERS
    ): Promise<Response> 
    {
        if (endpoint)
        {
            return fetch(`${base_url}/${route}/${endpoint}`, {
                method: "GET",
                credentials: "include",
                headers: headers
            });
        }
        else
        {
            return fetch(`${base_url}/${route}`, {
                method: "GET",
                credentials: "include",
                headers: headers
            });
        }
    }

    async appPost (
        body: any,
        route: string,
        endpoint: string,
        base_url="http://" + environment.host_ip + ":5000/api",
        headers=this.DEFAULT_HEADERS
    ): Promise<Response> 
    {
        if (endpoint)
        {
            return fetch(`${base_url}/${route}/${endpoint}`, {
                method: "POST",
                credentials: "include",
                headers: headers,
                body: JSON.stringify(body)
            });
        }
        else
        {
            return fetch(`${base_url}/${route}`, {
                method: "POST",
                credentials: "include",
                headers: headers,
                body: JSON.stringify(body)
            });
        }
    }

    async appUpdate (
        body: any, 
        route: string, 
        endpoint: string, 
        base_url="http://" + environment.host_ip + ":5000/api",
        headers=this.DEFAULT_HEADERS
    ): Promise<Response> 
    {
        return fetch(`${base_url}/${route}/${endpoint}`, {
            method: "POST",
            credentials: "include",
            headers: headers,
            body: JSON.stringify(body)
        });
    }

    async appDelete (
        route: string, 
        endpoint: string,
        base_url="http://" + environment.host_ip + ":5000/api",
        headers=this.DEFAULT_HEADERS
    ): Promise<Response> 
    {
        return fetch(`${base_url}/${route}/${endpoint}`, {
            method: "DELETE",
            credentials: "include",
            headers: headers
        });
    }
}