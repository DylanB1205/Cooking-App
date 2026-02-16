import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Recipes {
  
  async recipesGet (endpoint: string): Promise<Response> {
    return fetch(`http://localhost:5000/api/recipes/${endpoint}`, {
      method: "GET",
      credentials: "include",
      headers: { "Content-Type": "application/json; charset=UTF-8" }
    });
  }

  async recipesPost (body: any, endpoint: string): Promise<Response> {
    return fetch(`http://localhost:5000/api/recipes/${endpoint}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify(body)
    });
  }

  async recipesUpdate (body: any, endpoint: string): Promise<Response> {
    return fetch(`http://localhost:5000/api/recipes/${endpoint}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify(body)
    });
  }
  async getAllRecipes() {
    // Get all recipes available to the user
    // Inlcudes user's private reciples and public recipes from others
    let all_res: Response = await this.recipesGet("");
    if (all_res.ok)
    {
      return all_res;
    }
    else
    {
      return all_res; // TEMPORARY
    }
  }

  async getPublicRecipes() {
    // Fetch only public recipes
    // Used for the landing page carousel
    let public_res: Response = await this.recipesGet("public");
    if (public_res.ok)
    {
      return public_res;
    }
    else
    {
      return public_res; // TEMPORARY
    }
  }

  async getRecipeById(id: string) {
    // Fetch a single recipe by ID
    let recipe_res: Response = await this.recipesGet(id);
    if (recipe_res.ok)
    {
      return recipe_res;
    }
    else
    {
      return recipe_res; // TEMPORARY
    }
  }

  async createRecipe(id: string, data: any) {
    // Create a new recipe
    let get_res: Response = await this.getRecipeById(id);
    if (get_res.body)
    {
      return null;
    }
    let create_res: Response = await this.recipesPost(data, "");
    if (create_res.ok)
    {
      return create_res;
    }
    else
    {
      return create_res; // TEMPORARY
    }
  }

  async updateRecipe(id: string, data: any) {
    // Update an existing recipe
    // Only owner can update their recipe
    
  }

  async deleteRecipe(id: string) {
    // Delete a recipe by ID
    // Only owner can delete their recipe
  }

  async shareRecipe(id: string) {
    // Make a private recipe public
    // Only owner can share their recipe
  }

  async searchRecipes(query: string) {
    // Search for recipes by name or ingredients
  }
}
