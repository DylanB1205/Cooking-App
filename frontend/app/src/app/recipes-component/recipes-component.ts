import { Component, OnInit, inject, effect, ViewChild, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Auth } from '../services/auth';
import { Recipes, Recipe } from '../services/recipes';
import { RecipeViewComponent } from './recipe-view-component/recipe-view-component';
import { RecipeCreateComponent } from './recipe-create-component/recipe-create-component';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-recipes-component',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatTabsModule,
    MatChipsModule,
    MatMenuModule,
    RecipeCreateComponent,
    MatDialogModule
  ],
  templateUrl: './recipes-component.html',
  styleUrl: './recipes-component.scss',
})
export class RecipesComponent implements OnInit {
  @ViewChild('deleteConfirmDialog') deleteConfirmDialog!: TemplateRef<any>;

  searchQuery: string = '';
  private recipesService = inject(Recipes);

  myRecipes: Recipe[] = [];
  publicRecipes: Recipe[] = [];
  savedRecipes: Recipe[] = [];

  filteredMyRecipes: Recipe[] = [];
  filteredPublicRecipes: Recipe[] = [];
  filteredSavedRecipes: Recipe[] = [];

  recipeToDelete: Recipe | null = null;
  deleteDialogRef: any = null;

  constructor(
    public auth: Auth,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
  ) {
    // React to changes in recipes signals
    effect(() => {
      this.myRecipes = this.recipesService.myRecipes();
      this.publicRecipes = this.recipesService.publicRecipes();
      this.savedRecipes = this.recipesService.savedRecipes();

      // Apply current search filter
      this.applyFilters();
    });
  }

  get isLoggedIn() {
    return this.auth.isLoggedIn();
  }

  ngOnInit() {
    // Load recipes based on auth status
    if (this.isLoggedIn) {
      this.recipesService.getMyRecipes();
      this.recipesService.getMySavedRecipes();
      this.recipesService.getPublicRecipesWithSavedStatus(); // Use authenticated version
    } else {
      this.recipesService.getPublicRecipes(); // Use public version
    }

    // Initial values
    this.myRecipes = this.recipesService.myRecipes();
    this.publicRecipes = this.recipesService.publicRecipes();
    this.savedRecipes = this.recipesService.savedRecipes();
    this.applyFilters();
  }

  applyFilters() {
    const query = this.searchQuery.toLowerCase();

    this.filteredMyRecipes = this.myRecipes.filter(recipe =>
      recipe.recipe_name.toLowerCase().includes(query)
    );

    this.filteredPublicRecipes = this.publicRecipes.filter(recipe =>
      recipe.recipe_name.toLowerCase().includes(query)
    );

    this.filteredSavedRecipes = this.savedRecipes.filter(recipe =>
      recipe.recipe_name.toLowerCase().includes(query)
    );
  }

  onSearch(query: string) {
    this.searchQuery = query;
    this.applyFilters();
  }

  clearSearch() {
    this.searchQuery = '';
  }

  createRecipe() {
    const dialogRef = this.dialog.open(RecipeCreateComponent, {
      width: '700px',
      maxHeight: '90vh',
      maxWidth: '95vw',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(async (result) => {
      if (result) {
        try {
          // Fixed: pass the recipeData object directly, not a string
          const response = await this.recipesService.createRecipe(result);

          if (response?.ok) {
            this.snackBar.open('Recipe created successfully!', 'Close', { duration: 3000 });
            // Service automatically refreshes the lists
          }
        } catch (error) {
          console.error('Error creating recipe:', error);
          this.snackBar.open('Error creating recipe. Please try again.', 'Close', { duration: 3000 });
        }
      }
    });
  }

  async editRecipe(recipe: Recipe) {
    const dialogRef = this.dialog.open(RecipeViewComponent, {
      width: '800px',
      maxWidth: '95vw',
      data: { recipe, mode: 'edit' }
    });

    dialogRef.afterClosed().subscribe(async (result) => {
      if (result) {
        try {
          // Save the edited recipe to backend
          this.snackBar.open('Recipe updated successfully!', 'Close', { duration: 3000 });
          if (this.isLoggedIn) {
            await this.recipesService.getMyRecipes();
            await this.recipesService.getPublicRecipesWithSavedStatus();
            await this.recipesService.getMySavedRecipes();

            // Update local arrays and reapply filters
            this.myRecipes = this.recipesService.myRecipes();
            this.publicRecipes = this.recipesService.publicRecipes();
            this.savedRecipes = this.recipesService.savedRecipes();
            this.applyFilters();
          } else {
            await this.recipesService.getPublicRecipes();
          }
        } catch (error) {
          console.error('Error updating recipe:', error);
          this.snackBar.open('Error updating recipe. Please try again.', 'Close', { duration: 3000 });
        }
      }
    });
  }

  async deleteRecipe(recipe: Recipe) {
    this.recipeToDelete = recipe;
    this.deleteDialogRef = this.dialog.open(this.deleteConfirmDialog, {
      width: '500px'
    });
  }

  cancelDelete(): void {
    this.deleteDialogRef?.close();
    this.recipeToDelete = null;
  }

  async confirmDelete(): Promise<void> {
    if (!this.recipeToDelete) return;

    try {
      const response = await this.recipesService.deleteRecipe(this.recipeToDelete.recipe_id);

      if (response?.ok) {
        this.snackBar.open('Recipe deleted successfully!', 'Close', { duration: 3000 });
      } else {
        this.snackBar.open('Failed to delete recipe', 'Close', { duration: 3000 });
      }
    } catch (error) {
      console.error('Error deleting recipe:', error);
      this.snackBar.open('Error deleting recipe. Please try again.', 'Close', { duration: 3000 });
    } finally {
      this.deleteDialogRef?.close();
      this.recipeToDelete = null;
    }
  }

  async toggleVisibility(recipe: Recipe) {
    try {
      const newPublicState = !recipe.is_public;

      // Use dedicated endpoints for public/private
      const response = newPublicState
        ? await this.recipesService.makeRecipePublic(recipe.recipe_id)
        : await this.recipesService.makeRecipePrivate(recipe.recipe_id);

      if (response.ok) {
        // Update the local recipe object immediately
        recipe.is_public = newPublicState;

        this.snackBar.open(
          `Recipe is now ${newPublicState ? 'public' : 'private'}`,
          'Close',
          { duration: 3000 }
        );

        // The service methods already refresh the lists, but we'll also update local arrays
        this.myRecipes = this.recipesService.myRecipes();
        this.publicRecipes = this.recipesService.publicRecipes();
        this.applyFilters();
      } else {
        this.snackBar.open('Failed to update recipe visibility', 'Close', { duration: 3000 });
      }
    } catch (error) {
      console.error('Error updating recipe visibility:', error);
      this.snackBar.open('Error updating recipe visibility', 'Close', { duration: 3000 });
    }
  }

  viewRecipe(recipe: Recipe) {
    this.dialog.open(RecipeViewComponent, {
      width: '1000px',
      height: '80vh',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: { recipe, mode: 'view' }
    });
  }

  async toggleSaveRecipe(recipe: Recipe, event?: Event) {
    if (event) {
      event.stopPropagation();
    }

    // Prevent saving own recipes
    if (this.isMyRecipe(recipe)) {
      this.snackBar.open("You can't save your own recipe!", 'Close', { duration: 3000 });
      return;
    }

    try {
      const response = await this.recipesService.toggleSaveRecipe(recipe.recipe_id);

      if (response?.ok) {
        const message = recipe.is_saved ? 'Recipe unsaved!' : 'Recipe saved!';
        this.snackBar.open(message, 'Close', { duration: 3000 });
        // Don't call applyFilters here - the effect will handle it
      }
    } catch (error) {
      console.error('Error toggling save status:', error);
      this.snackBar.open('Error updating save status. Please try again.', 'Close', { duration: 3000 });
    }
  }

  /**
   * Check if the current user owns this recipe
   */
  isMyRecipe(recipe: Recipe): boolean {
    const currentUser = this.auth.currentUser();
    if (!currentUser) return false;

    // Check both user_id (if available) and user_name
    return recipe.user_id === currentUser.user_id ||
      recipe.user_name === currentUser.user_name;
  }

  /**
   * Check if user can save this recipe (not their own recipe)
   */
  canSaveRecipe(recipe: Recipe): boolean {
    return this.isLoggedIn && !this.isMyRecipe(recipe);
  }
}