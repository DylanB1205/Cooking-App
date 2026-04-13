import { Component, inject, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { Recipe, FullRecipe, Recipes, RecipeIngredient } from '../../services/recipes';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RecipeTimerComponent } from "../recipe-timer-component/recipe-timer-component";
import { Grocery } from '../../services/grocery';
import { Comments } from '../../services/comments';
import { Ratings } from '../../services/ratings';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Auth } from '../../services/auth';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { Pantry } from '../../services/pantry';

export interface RecipeViewData {
  recipe: Recipe;
  mode: 'view' | 'edit';
}

export interface IngredientWithDetails extends RecipeIngredient {
  ingredient_name: string;
  ingredient_img: string;
}

export interface PantryItem {
  user_ingredient_id: string;
  ingredient_id: string;
  ingredient_name: string;
  ingredient_img: string;
  count: number;
  created_at: string;
}

@Component({
  selector: 'app-recipe-view',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    MatProgressSpinnerModule,
    RecipeTimerComponent,
    MatSnackBarModule,
    MatSlideToggleModule,
    MatSelectModule,
  ],
  templateUrl: './recipe-view-component.html',
  styleUrl: './recipe-view-component.scss'
})
export class RecipeViewComponent implements OnInit {
  editedRecipe: Recipe;
  fullRecipe: FullRecipe | null = null;
  ingredientsWithDetails: IngredientWithDetails[] = [];
  loading = true;

  // Edit mode properties
  editedSteps: { step_desc: string; has_timer: boolean; timer_mins: number }[] = [];
  editedIngredients: { ingredient_id: string; count: number }[] = [];
  pantryItems: PantryItem[] = [];
  selectedIngredientId: string = '';
  selectedIngredientCount: number = 1;
  maxImageURL: number = 250;

  // Comment and Rating state
  newComment: string = '';
  userRating: number = 0;
  myRating: any = null; // Store full rating object to get rating_id
  canInteract: boolean = false;

  dialogRef = inject(MatDialogRef<RecipeViewComponent>);
  data = inject<RecipeViewData>(MAT_DIALOG_DATA);
  recipesService = inject(Recipes);
  groceryService = inject(Grocery);
  commentsService = inject(Comments);
  ratingsService = inject(Ratings);
  snackBar = inject(MatSnackBar);
  authService = inject(Auth);
  pantryService = inject(Pantry);

  constructor() {
    this.editedRecipe = { ...this.data.recipe };
  }

  async ngOnInit() {
    try {
      this.fullRecipe = await this.recipesService.getRecipeById(this.data.recipe.recipe_id);
      if (this.fullRecipe) {
        this.editedRecipe = { ...this.fullRecipe };
        await this.loadIngredientDetails();

        // Initialize edit mode data
        if (this.data.mode === 'edit') {
          await this.loadPantryItems();
          this.initializeEditData();
        }

        const currentUser = this.authService.currentUser();
        const isLoggedIn = currentUser !== null;
        const isViewMode = this.data.mode === 'view';
        const isNotOwner = !this.isMyRecipe();

        // Check if user can interact (not their own recipe and viewing mode)
        this.canInteract = isLoggedIn && isViewMode && isNotOwner;

        if (this.canInteract) {
          await this.loadMyRating();
        }
      }
    } catch (error) {
      console.error('Error loading full recipe:', error);
    } finally {
      this.loading = false;
    }
  }

  initializeEditData() {
    if (!this.fullRecipe) return;

    // Deep copy steps
    this.editedSteps = this.fullRecipe.steps.map(step => ({
      step_desc: step.step_desc,
      has_timer: step.has_timer,
      timer_mins: step.timer_mins
    }));

    // Deep copy ingredients
    this.editedIngredients = this.fullRecipe.ingredients.map(ing => ({
      ingredient_id: ing.ingredient_id,
      count: ing.count
    }));

    console.log('Initialized edit data:', {
      steps: this.editedSteps.length,
      ingredients: this.editedIngredients.length
    });
  }

  async loadPantryItems() {
    try {
      console.log('Loading pantry items...');
      const pantryData = await this.pantryService.getPantry();
      console.log('Raw pantry data received:', pantryData);

      if (Array.isArray(pantryData)) {
        // Pantry returns nested structure: each item has user_ingredients array
        // Flatten it to get individual user ingredient items
        const flattened: PantryItem[] = pantryData.flatMap((item: any) => {
          if (item.user_ingredients && Array.isArray(item.user_ingredients)) {
            return item.user_ingredients.map((userIng: any) => ({
              user_ingredient_id: userIng.user_ingredient_id,
              ingredient_id: userIng.ingredient_id,
              ingredient_name: userIng.ingredient_name || 'unknown',
              ingredient_img: userIng.ingredient_img || '',
              count: userIng.count,
              created_at: userIng.created_at
            }));
          }
          return [];
        });

        this.pantryItems = flattened;
        console.log('Pantry items flattened and processed:', this.pantryItems);
      } else {
        console.error('Pantry data is not an array:', pantryData);
        this.pantryItems = [];
      }
    } catch (error) {
      console.error('Error loading pantry items:', error);
      this.pantryItems = [];
    }
  }

  addEditStep(): void {
    this.editedSteps.push({ step_desc: '', has_timer: false, timer_mins: 0 });
  }

  removeEditStep(index: number): void {
    this.editedSteps.splice(index, 1);
  }

  addEditIngredient(): void {
    if (this.selectedIngredientId && this.selectedIngredientCount > 0) {
      // Get the pantry item to check available count
      const pantryItem = this.pantryItems.find(p => p.ingredient_id === this.selectedIngredientId);

      if (!pantryItem) {
        this.snackBar.open('Ingredient not found in pantry', 'Close', { duration: 3000 });
        return;
      }

      // Check how much is already used in the recipe
      const alreadyUsed = this.editedIngredients.find(
        ing => ing.ingredient_id === this.selectedIngredientId
      );
      const currentlyUsedCount = alreadyUsed ? alreadyUsed.count : 0;

      // Calculate available amount
      const availableCount = pantryItem.count - currentlyUsedCount;

      // Check if requested amount exceeds available
      if (this.selectedIngredientCount > availableCount) {
        this.snackBar.open(
          `You only have ${availableCount} ${this.formatIngredientName(pantryItem.ingredient_name)} available`,
          'Close',
          { duration: 3000 }
        );
        return;
      }

      if (alreadyUsed) {
        alreadyUsed.count += this.selectedIngredientCount;
      } else {
        this.editedIngredients.push({
          ingredient_id: this.selectedIngredientId,
          count: this.selectedIngredientCount
        });
      }

      this.selectedIngredientId = '';
      this.selectedIngredientCount = 1;
    }
  }

  // Helper method to get max count for selected ingredient
  getMaxCountForSelected(): number {
    if (!this.selectedIngredientId) return 999;

    const pantryItem = this.pantryItems.find(p => p.ingredient_id === this.selectedIngredientId);
    if (!pantryItem) return 0;

    const alreadyUsed = this.editedIngredients.find(
      ing => ing.ingredient_id === this.selectedIngredientId
    );
    const currentlyUsedCount = alreadyUsed ? alreadyUsed.count : 0;

    return pantryItem.count - currentlyUsedCount;
  }

  removeEditIngredient(index: number): void {
    this.editedIngredients.splice(index, 1);
  }

  getIngredientImage(ingredientId: string): string {
    const pantryItem = this.pantryItems.find(p => p.ingredient_id === ingredientId);
    if (pantryItem && pantryItem.ingredient_img) {
      return pantryItem.ingredient_img;
    }

    const detailItem = this.ingredientsWithDetails.find(i => i.ingredient_id === ingredientId);
    return detailItem?.ingredient_img || '';
  }

  getIngredientName(ingredientId: string): string {
    const pantryItem = this.pantryItems.find(p => p.ingredient_id === ingredientId);
    if (pantryItem) {
      return this.formatIngredientName(pantryItem.ingredient_name);
    }

    const detailItem = this.ingredientsWithDetails.find(i => i.ingredient_id === ingredientId);
    return detailItem ? this.formatIngredientName(detailItem.ingredient_name) : 'Unknown';
  }

  async loadIngredientDetails() {
    if (!this.fullRecipe) return;

    try {
      const response = await this.groceryService.getTableIngredients();
      if (response.ok) {
        const data = await response.json();
        const allIngredients = data.content || [];

        this.ingredientsWithDetails = this.fullRecipe.ingredients.map(recipeIng => {
          const ingredientDetails = allIngredients.find(
            (ing: any) => ing.ingredient_id === recipeIng.ingredient_id
          );

          return {
            ...recipeIng,
            ingredient_name: ingredientDetails?.ingredient_name || 'Unknown',
            ingredient_img: ingredientDetails?.ingredient_img || ''
          };
        });
      }
    } catch (error) {
      console.error('Error loading ingredient details:', error);
      this.ingredientsWithDetails = this.fullRecipe.ingredients.map(ing => ({
        ...ing,
        ingredient_name: 'Unknown',
        ingredient_img: ''
      }));
    }
  }

  async loadMyRating() {
    if (!this.fullRecipe) return;

    try {
      const rating = await this.ratingsService.getMyRating(this.fullRecipe.recipe_id);
      // If rating exists and has rating_value, set it
      if (rating && rating.rating_value) {
        this.myRating = rating; // Store full rating object with rating_id
        this.userRating = rating.rating_value;
      } else {
        // No rating found - this is normal, not an error
        this.myRating = null;
        this.userRating = 0;
      }
    } catch (error) {
      // user just hasn't rated yet
      console.log('No existing rating found (this is normal)');
      this.myRating = null;
      this.userRating = 0;
    }
  }

  isMyRecipe(): boolean {
    // Check if current user owns this recipe
    if (!this.fullRecipe) return false;

    const currentUser = this.authService.currentUser();
    if (!currentUser) return false;

    return this.fullRecipe.user_id === currentUser.user_id;
  }

  async submitComment() {
    if (!this.newComment.trim() || !this.fullRecipe) return;

    try {
      const commentData = {
        comment_text: this.newComment.trim()
      };

      const response = await this.commentsService.addComment(
        this.fullRecipe.recipe_id,
        this.newComment,
        commentData
      );

      if (response.ok) {
        this.snackBar.open('Comment added successfully!', 'Close', { duration: 3000 });
        this.newComment = '';

        // Reload recipe to get updated comments
        this.fullRecipe = await this.recipesService.getRecipeById(this.data.recipe.recipe_id);
      } else {
        this.snackBar.open('Failed to add comment', 'Close', { duration: 3000 });
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      this.snackBar.open('Error adding comment', 'Close', { duration: 3000 });
    }
  }

  async submitRating() {
    if (this.userRating === 0 || !this.fullRecipe) return;

    try {
      const ratingData = {
        rating_value: this.userRating
      };

      let response;
      if (this.myRating !== null && this.myRating.rating_id) {
        // Update existing rating using rating_id
        response = await this.ratingsService.updateRating(this.myRating.rating_id, ratingData);
      } else {
        // Add new rating using recipe_id
        response = await this.ratingsService.addRating(this.fullRecipe.recipe_id, ratingData);
      }

      if (response.ok) {
        this.snackBar.open('Rating submitted successfully!', 'Close', { duration: 3000 });

        // Reload rating to get the rating_id for future updates
        await this.loadMyRating();

        // Reload recipe to get updated ratings
        this.fullRecipe = await this.recipesService.getRecipeById(this.data.recipe.recipe_id);
      } else {
        this.snackBar.open('Failed to submit rating', 'Close', { duration: 3000 });
      }
    } catch (error) {
      console.error('Error submitting rating:', error);
      this.snackBar.open('Error submitting rating', 'Close', { duration: 3000 });
    }
  }

  setRating(rating: number) {
    this.userRating = rating;
  }

  formatIngredientName(name: string | undefined): string {
    if (!name) return 'Unknown';

    return name.split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  getAverageRating(): number {
    if (!this.fullRecipe || this.fullRecipe.ratings.length === 0) {
      return 0;
    }
    const sum = this.fullRecipe.ratings.reduce((acc, rating) => acc + rating.rating_value, 0);
    return sum / this.fullRecipe.ratings.length;
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  async onSave() {
    if (!this.fullRecipe) return;

    // Validate image URL length
    if (this.editedRecipe.recipe_img.length > this.maxImageURL) {
      this.snackBar.open(`Image URL too long (max ${this.maxImageURL} characters)`, 'Close', { duration: 5000 });
      return;
    }

    try {
      const updateData = {
        recipe_name: this.editedRecipe.recipe_name,
        recipe_img: this.editedRecipe.recipe_img,
        is_public: this.editedRecipe.is_public,
        steps: this.editedSteps,
        ingredients: this.editedIngredients
      };

      console.log('Saving recipe with data:', updateData);

      const response = await this.recipesService.updateRecipe(this.fullRecipe.recipe_id, updateData);

      if (response.ok) {
        this.snackBar.open('Recipe updated successfully!', 'Close', { duration: 3000 });

        // Reload the full recipe to get updated data
        const updatedRecipe = await this.recipesService.getRecipeById(this.fullRecipe.recipe_id);
        if (updatedRecipe) {
          this.fullRecipe = updatedRecipe;
          this.editedRecipe = { ...updatedRecipe };
          await this.loadIngredientDetails();
          this.initializeEditData();
        }

        this.dialogRef.close({ updated: true, recipe: this.editedRecipe });
      } else {
        const errorData = await response.json().catch(() => ({ msg: 'Unknown error' }));
        console.error('Update failed:', errorData);
        this.snackBar.open(`Failed to update recipe: ${errorData.msg || 'Unknown error'}`, 'Close', { duration: 5000 });
      }
    } catch (error) {
      console.error('Error updating recipe:', error);
      this.snackBar.open('Error updating recipe', 'Close', { duration: 3000 });
    }
  }
}