import { Injectable, signal } from '@angular/core';
import { Backend } from './backend';

export interface Recipe {
  recipe_id: string;
  recipe_name: string;
  recipe_img: string;
  user_name: string;
  created_at: string;
  is_public: boolean;
  num_steps?: number;
}

@Injectable({
  providedIn: 'root',
})
export class Recipes {
  publicRecipes = signal<Recipe[]>([]);
  myRecipes = signal<Recipe[]>([]);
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

  // Currently doesnt return anything, use as a placeholder for fetching public recipes for the landing page carousel through allRecipes()
  async getPublicRecipes() {
    // Fetch only public recipes
    // Used for the landing page carousel
    // let public_res: Response = await this.backend.appGet("recipes", "public");
    // if (public_res.ok) {
    //   console.log("Fetched public recipes successfully: ", public_res);

    //   let data = await public_res.json();
    //   console.log("Public recipes data:", data);
    //   return public_res;
    // }
    // else {
    //   return public_res; // TEMPORARY
    // }
    try {
      const response = await this.getAllRecipes();
      if (response.ok) {
        const data = await response.json();
        
        // Filter only public recipes
        const publicOnly = data.content.filter((recipe: Recipe) => recipe.is_public);
        this.publicRecipes.set(publicOnly);
        console.log("Public recipes loaded:", publicOnly);
      }
    } catch (error) {
      console.error("Error fetching public recipes:", error);
    }
  }

  async getMyRecipe() {
    // Fetch recipes for a signed on user
    let my_res: Response = await this.backend.appGet("recipes", "me");
    if (my_res.ok) {
      const data = await my_res.json();
      this.myRecipes.set(data.content);
      console.log("My recipes loaded:", data.content);
      return my_res;
    }
    else {
      console.error("Failed to fetch my recipes:", my_res.statusText);
      return my_res; // TEMPORARY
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
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let create_res: Response = await this.backend.appPost(data, "recipes", "", undefined, csrf_headers);
    if (create_res.ok) {
      console.log("Created recipe successfully: ", create_res);
      return create_res;
    }
    else {
      console.error("Failed to create recipe:", create_res.statusText);
      return create_res; // TEMPORARY
    }
  }

  async updateRecipe(id: string, data: any) {
    // Update an existing recipe
    // Only owner can update their recipe
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let update_res: Response = await this.backend.appUpdate(data, "recipes", id, undefined, csrf_headers);
    if (update_res.ok) {
      return update_res;
    }
    else {
      console.error("Failed to update recipe:", update_res.statusText);
      return update_res; // TEMPORARY
    }
  }

  async deleteRecipe(id: string) {
    // Delete a recipe by ID
    // Only owner can delete their recipe
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let delete_res: Response = await this.backend.appDelete("recipes", id, undefined, csrf_headers);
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
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let share_res: Response = await this.backend.appPost({}, "recipes", `${id}/share`, undefined, csrf_headers);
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
