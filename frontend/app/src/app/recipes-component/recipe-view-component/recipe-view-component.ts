import { Component, inject, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { Recipe, FullRecipe, Recipes } from '../../services/recipes';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RecipeTimerComponent } from "../recipe-timer-component/recipe-timer-component";

export interface RecipeViewData {
  recipe: Recipe;
  mode: 'view' | 'edit';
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
],
  templateUrl: './recipe-view-component.html',
  styleUrl: './recipe-view-component.scss'
})
export class RecipeViewComponent implements OnInit {
  editedRecipe: Recipe;
  fullRecipe: FullRecipe | null = null;
  loading = true;

  dialogRef = inject(MatDialogRef<RecipeViewComponent>);
  data = inject<RecipeViewData>(MAT_DIALOG_DATA);
  recipesService = inject(Recipes);

  constructor() {
    // Create a copy so we don't mutate the original until saved
    this.editedRecipe = { ...this.data.recipe };
  }

  async ngOnInit() {
    // Load full recipe data when component initializes
    try {
      this.fullRecipe = await this.recipesService.getRecipeById(this.data.recipe.recipe_id);
      if (this.fullRecipe) {
        this.editedRecipe = { ...this.fullRecipe };
      }
    } catch (error) {
      console.error('Error loading full recipe:', error);
    } finally {
      this.loading = false;
    }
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

  onSave(): void {
    this.dialogRef.close(this.editedRecipe);
  }
}