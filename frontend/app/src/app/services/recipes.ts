import { Injectable } from '@angular/core';
import { Backend } from './backend';

@Injectable({
  providedIn: 'root',
})
export class Recipes {

  backend = new Backend();

  async getAllRecipes() {
    // Get all recipes available to the user
    // Inlcudes user's private reciples and public recipes from others
    let all_res: Response = await this.backend.appGet("recipes", "");
    if (all_res.ok) {
      return all_res;
    }
    else {
      return all_res; // TEMPORARY
    }
  }

  async getPublicRecipes() {
    // Fetch only public recipes
    // Used for the landing page carousel
    let public_res: Response = await this.backend.appGet("recipes", "public");
    if (public_res.ok) {
      return public_res;
    }
    else {
      return public_res; // TEMPORARY
    }
  }

  async getPrivateRecipes() {
    // Fetch only public recipes
    // Used for the landing page carousel
    let private_res: Response = await this.backend.appGet("recipes", "private");
    if (private_res.ok) {
      return private_res;
    }
    else {
      return private_res; // TEMPORARY
    }
  }

  async getRecipeById(id: string) {
    // Fetch a single recipe by ID
    let recipe_res: Response = await this.backend.appGet("recipes", id);
    if (recipe_res.ok) {
      return recipe_res;
    }
    else {
      return recipe_res; // TEMPORARY
    }
  }

  async createRecipe(id: string, data: any) {
    // Create a new recipe
    let get_res: Response = await this.getRecipeById(id);
    if (get_res.ok) {
      return null;
    }
    let create_res: Response = await this.backend.appPost(data, "recipes", "");
    if (create_res.ok) {
      return create_res;
    }
    else {
      return create_res; // TEMPORARY
    }
  }

  async updateRecipe(id: string, data: any) {
    // Update an existing recipe
    // Only owner can update their recipe
    let update_res: Response = await this.backend.appUpdate(data, "recipes", id);
    if (update_res.ok) {
      return update_res;
    }
    else {
      return update_res; // TEMPORARY
    }
  }

  async deleteRecipe(id: string) {
    // Delete a recipe by ID
    // Only owner can delete their recipe
    let delete_res: Response = await this.backend.appDelete("recipes", id);
    if (delete_res.ok) {
      return delete_res;
    }
    else {
      return delete_res; // TEMPORARY
    }
  }

  async shareRecipe(id: string) {
    // Make a private recipe public
    // Only owner can share their recipe
    let share_res: Response = await this.backend.appPost({}, "recipes", `${id}/share`);
    if (share_res.ok) {
      return share_res;
    } else {
      return share_res; // TEMPORARY
    }
  }

  async searchRecipes(query: string) {
    // Search for recipes by name or ingredients
    let search_res: Response = await this.backend.appGet("recipes", `search?q=${encodeURIComponent(query)}`);
    if (search_res.ok) {
      return search_res;
    } else {
      return search_res; // TEMPORARY
    }
  }
}
