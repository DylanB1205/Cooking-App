import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Recipes {
  
  getAllRecipes() {
    // Get all recipes available to the user
    // Inlcudes user's private reciples and public recipes from others
  }

  getPublicRecipes() {
    // Fetch only public recipes
    // Used for the landing page carousel
  }

  getRecipeById(id: string) {
    // Fetch a single recipe by ID
  }

  createRecipe(id: string, data: any) {
    // Create a new recipe
  }

  updateRecipe(id: string, data: any) {
    // Update an existing recipe
    // Only owner can update their recipe
  }

  deleteRecipe(id: string) {
    // Delete a recipe by ID
    // Only owner can delete their recipe
  }

  shareRecipe(id: string) {
    // Make a private recipe public
    // Only owner can share their recipe
  }

  searchRecipes(query: string) {
    // Search for recipes by name or ingredients
  }
}
