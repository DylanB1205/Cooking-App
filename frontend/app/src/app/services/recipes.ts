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
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify(body)
    });
  }
  async getAllRecipes() {
    // Get all recipes available to the user
    // Inlcudes user's private reciples and public recipes from others
  }

  async getPublicRecipes() {
    // Fetch only public recipes
    // Used for the landing page carousel
  }

  async getRecipeById(id: string) {
    // Fetch a single recipe by ID
  }

  async createRecipe(id: string, data: any) {
    // Create a new recipe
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
