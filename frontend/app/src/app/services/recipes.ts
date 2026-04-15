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
  user_id?: string;
  is_saved?: boolean;
}

export interface RecipeStep {
  step_id: string;
  step_desc: string;
  has_timer: boolean;
  timer_mins: number;
  recipe_id: string;
  created_at: string;
}

export interface RecipeIngredient {
  recipe_ingredient_id: string;
  ingredient_id: string;
  recipe_id: string;
  count: number;
  created_at: string;
}

export interface Comment {
  comment_id: string;
  comment_text: string;
  user_id: string;
  user_name: string;
  recipe_id: string;
  created_at: string;
  last_edited_at: string | null;
}

export interface Rating {
  rating_id: string;
  rating_value: number;
  user_id: string;
  user_name: string;
  recipe_id: string;
  created_at: string;
  last_updated: string;
}

export interface User {
  user_id: string;
  user_name: string;
  created_at: string;
  is_locked: boolean;
}

export interface FullRecipe extends Recipe {
  user_id: string;
  user: User;
  steps: RecipeStep[];
  ingredients: RecipeIngredient[];
  comments: Comment[];
  ratings: Rating[];
  saved_by_users: any[];
}

@Injectable({
  providedIn: 'root',
})
export class Recipes {
  publicRecipes = signal<Recipe[]>([]);
  myRecipes = signal<Recipe[]>([]);
  savedRecipes = signal<Recipe[]>([]);
  backend = new Backend();

  /**
   * Get all public recipes (no auth required, partial data)
   * Used for landing page carousel and public recipes tab
   */
  async getPublicRecipes() {
    const response: Response = await this.backend.appGet("recipes", "get/public");

    if (response.ok) {
      const data = await response.json();
      this.publicRecipes.set(data.content);
      console.log("Public recipes loaded:", data.content);
      return response;

    } else {
      console.error("Failed to fetch public recipes:", response.statusText);
      return response;
    }
  }

  /**
   * Get user's own recipes (auth required, partial data)
   * Used for "My Recipes" tab
   */
  async getMyRecipes() {
    const response: Response = await this.backend.appGet("recipes", "me");

    if (response.ok) {
      const data = await response.json();
      this.myRecipes.set(data.content);
      console.log("My recipes loaded:", data.content);
      return response;

    } else {
      console.error("Failed to fetch my recipes:", response.statusText);
      return response;
    }
  }

  /**
 * Get all public recipes with the is_saved flags 
 * Used for authenticated users to see which recipes they've saved
 */
  async getPublicRecipesWithSavedStatus() {
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    const response: Response = await this.backend.appGet("recipes","get/part",undefined,csrf_headers);

    if (response.ok) {
      const data = await response.json();

      // Filter to only public recipes (excluding user's private recipes)
      const publicOnly = data.content.filter((recipe: Recipe) => recipe.is_public);

      this.publicRecipes.set(publicOnly);
      console.log("Public recipes loaded with saved status:", publicOnly);
      return response;

    } else {
      console.error("Failed to fetch public recipes:", response.statusText);
      return response;
    }
  }

  /**
   * Get saved recipes for a user
   */
  async getMySavedRecipes() {
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    const response: Response = await this.backend.appGet("recipes","get/saved",undefined,csrf_headers);

    if (response.ok) {
      const data = await response.json();

      // Handle empty response or non-array content
      if (!data.content || !Array.isArray(data.content)) {
        this.savedRecipes.set([]);
        console.log("Saved Recipes loaded: (empty)");
        return response;
      }

      const recipes = data.content.map((savedRecipe: any) => savedRecipe.recipe || savedRecipe);
      this.savedRecipes.set(recipes);
      console.log("Saved Recipes loaded:", recipes);
      return response;

    } else {
      console.error("Failed to fetch saved recipes:", response.statusText);
      return response;
    }
  }

  /**
   * Get a single recipe by ID with FULL details (steps, ingredients)
   * Used when viewing/editing a specific recipe
   */
  async getRecipeById(recipe_id: string): Promise<FullRecipe | null> {

    const response: Response = await this.backend.appGet("recipes", `get/single/${recipe_id}`, undefined, undefined);
    if (response.ok) {
      const data = await response.json();
      console.log("Full recipe loaded:", data.content);
      return data.content;

    } else {
      console.error("Failed to fetch recipe:", response.statusText);
      return null;
    }
  }

  /**
   * Create a new recipe with steps and ingredients
   */
  async createRecipe(recipeData: {
    recipe_name: string;
    recipe_img?: string;
    is_public: boolean;
    steps: { step_desc: string; has_timer: boolean; timer_mins: number }[];
    ingredients: { ingredient_id: string; count: number }[];
  }) {
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    const response: Response = await this.backend.appPost(
      recipeData,
      "recipes",
      "post",
      undefined,
      csrf_headers
    );

    if (response.ok) {
      console.log("Created recipe successfully");
      // Refresh the lists after creation
      await this.getMyRecipes();
      if (recipeData.is_public) {
        await this.getPublicRecipes();
      }
      return response;
    } else {
      console.error("Failed to create recipe:", response.statusText);
      return response;
    }
  }

  /**
   * Update an existing recipe (name and privacy only)
   * For full recipe editing with steps/ingredients, use separate endpoints
   */
  async updateRecipe(recipeId: string, recipeData: {
    recipe_name: string;
    recipe_img?: string;
    is_public: boolean;
    steps: { step_desc: string; has_timer: boolean; timer_mins: number }[];
    ingredients: { ingredient_id: string; count: number }[];
  }) {
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let update_res: Response = await this.backend.appUpdate(
      recipeData,
      "recipes",
      `put/${recipeId}`,
      undefined,
      csrf_headers
    );

    if (update_res.ok) {
      console.log("Updated recipe successfully: ", update_res);
      return update_res;
    } else {
      console.error("Failed to update recipe:", update_res.statusText);
      return update_res;
    }
  }


  /**
   * Delete a recipe by ID
   */
  async deleteRecipe(id: string) {
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    const response: Response = await this.backend.appDelete("recipes", `delete/${id}`, undefined, csrf_headers);

    if (response.ok) {
      console.log("Deleted recipe successfully");
      // Refresh both lists
      await this.getMyRecipes();
      await this.getPublicRecipes();
      return response;

    } else {
      console.error("Failed to delete recipe:", response.statusText);
      return response;
    }
  }

  /**
   * Make recipe public (uses dedicated endpoint)
   */
  async makeRecipePublic(recipeId: string) {
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    const response: Response = await this.backend.appPost(
      {},
      "recipes",
      `share/${recipeId}`,
      undefined,
      csrf_headers
    );

    if (response.ok) {
      console.log("Recipe made public successfully");
      await this.getMyRecipes();
      await this.getPublicRecipesWithSavedStatus();
      return response;
    } else {
      console.error("Failed to make recipe public:", response.statusText);
      return response;
    }
  }

  /**
   * Make recipe private (uses dedicated endpoint)
   */
  async makeRecipePrivate(recipeId: string) {
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    const response: Response = await this.backend.appPost(
      {},
      "recipes",
      `private/${recipeId}`,
      undefined,
      csrf_headers
    );

    if (response.ok) {
      console.log("Recipe made private successfully");
      await this.getMyRecipes();
      await this.getPublicRecipesWithSavedStatus();
      return response;
    } else {
      console.error("Failed to make recipe private:", response.statusText);
      return response;
    }
  }
  /**
   * Search for recipes by query string
   */
  async searchRecipes(query: string): Promise<Recipe[]> {
    const response: Response = await this.backend.appGet(
      "recipes",
      `search/${encodeURIComponent(query)}`
    );

    if (response.ok) {
      const data = await response.json();
      console.log("Search results:", data.content);
      return data.content as Recipe[];

    } else {
      console.error("Failed to search recipes:", response.statusText);
      return [];
    }
  }

  /**
   * Save a recipe to user's favorites
   */
  async saveRecipe(id: string) {
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    const response: Response = await this.backend.appPost({}, "recipes", `save/${id}`, undefined, csrf_headers);

    if (response.ok) {
      console.log("Saved recipe successfully");
      await this.getMySavedRecipes(); // Refresh saved recipes
      return response;
    } else {
      console.error("Failed to save recipe:", response.statusText);
      return response;
    }
  }

  /**
   * Unsave a recipe from users favoritess
   * 
   */
  async unsaveRecipe(id: string) {
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    const response: Response = await this.backend.appPost({}, "recipes", `unsave/${id}`, undefined, csrf_headers);

    if (response.ok) {
      console.log("Unsaved recipe successfully");
      await this.getMySavedRecipes(); // Refresh saved recipes
      return response;
    } else {
      console.error("Failed to unsave recipe:", response.statusText);
      return response;
    }
  }

  /**
   * Toggle save status for a recipe
   */
  async toggleSaveRecipe(id: string) {
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    const response: Response = await this.backend.appPost({}, "recipes", `toggle_save/${id}`, undefined, csrf_headers);

    if (response.ok) {
      console.log("Toggled save status successfully");
      await this.getMySavedRecipes(); // Refresh saved recipes
      await this.getPublicRecipesWithSavedStatus(); // May need to update public recipes too
      return response;
    } else {
      console.error("Failed to toggle save status:", response.statusText);
      return response;
    }
  }
}