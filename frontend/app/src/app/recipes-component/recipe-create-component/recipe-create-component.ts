import { Component, Inject, OnInit, inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { Pantry } from '../../services/pantry';

export interface RecipeCreateData {
  recipe_name: string;
  recipe_img: string;
  is_public: boolean;
  steps: { step_desc: string; has_timer: boolean; timer_mins: number }[];
  ingredients: { ingredient_id: string; count: number }[];
}

export interface UserIngredients {
  user_ingredient_id: string;
  ingredient_id: string;
  ingredient_name: string;
  ingredient_img: string;
  category_id: string;
  count: number;
  created_at: string;
  store_id: string;
  store_name: string;
  user_id: string;
}

interface Ingredient {
  count: number;
  ingredient_id: string;
  user_id: string;
  user_ingredients: UserIngredients[];
}

@Component({
  selector: 'app-recipe-create-component',
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSlideToggleModule,
    MatIconModule,
    MatExpansionModule,
    MatSelectModule,
    MatChipsModule
  ],
  templateUrl: './recipe-create-component.html',
  styleUrl: './recipe-create-component.scss',
})
export class RecipeCreateComponent implements OnInit {
  newRecipe: RecipeCreateData = {
    recipe_name: '',
    recipe_img: '',
    is_public: false,
    steps: [],
    ingredients: [],
  };

  pantryItems: UserIngredients[] = [];
  selectedIngredientId: string = '';
  selectedIngredientCount: number = 1;
  maxAvailableCount: number = 1;
  maxImageURL: number = 250;

  private pantryService = inject(Pantry);

  constructor(
    public dialogRef: MatDialogRef<RecipeCreateComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  async ngOnInit() {
    await this.loadPantryItems();
  }

  async loadPantryItems() {
    try {
      const pantryData = await this.pantryService.getPantry();
      // Flatten the nested structure
      const flattened: UserIngredients[] = (pantryData as Ingredient[]).flatMap(item => item.user_ingredients);
      this.pantryItems = flattened;
      console.log('Loaded pantry items:', this.pantryItems);
    } catch (error) {
      console.error('Error loading pantry items:', error);
    }
  }

  addStep(): void {
    this.newRecipe.steps.push({ step_desc: '', has_timer: false, timer_mins: 0 });
  }

  removeStep(index: number): void {
    this.newRecipe.steps.splice(index, 1);
  }

  addIngredient(): void {
    if (this.selectedIngredientId && this.selectedIngredientCount > 0) {
      // Get the pantry item to check available count
      const pantryItem = this.pantryItems.find(p => p.ingredient_id === this.selectedIngredientId);

      if (!pantryItem) {
        console.error('Ingredient not found in pantry');
        return;
      }

      // Check how much is already used in the recipe
      const alreadyUsed = this.newRecipe.ingredients.find(
        ing => ing.ingredient_id === this.selectedIngredientId
      );
      const currentlyUsedCount = alreadyUsed ? alreadyUsed.count : 0;

      // Calculate available amount
      const availableCount = pantryItem.count - currentlyUsedCount;

      // Check if requested amount exceeds available
      if (this.selectedIngredientCount > availableCount) {
        alert(`You only have ${availableCount} ${this.formatIngredientName(pantryItem.ingredient_name)} available`);
        return;
      }

      if (alreadyUsed) {
        alreadyUsed.count += this.selectedIngredientCount;
      } else {
        this.newRecipe.ingredients.push({
          ingredient_id: this.selectedIngredientId,
          count: this.selectedIngredientCount
        });
      }

      // Reset selection
      this.selectedIngredientId = '';
      this.selectedIngredientCount = 1;
      this.maxAvailableCount = 1;
    }
  }

  removeIngredient(index: number): void {
    this.newRecipe.ingredients.splice(index, 1);
  }

  getIngredientName(ingredientId: string): string {
    const item = this.pantryItems.find(p => p.ingredient_id === ingredientId);
    return item ? this.formatIngredientName(item.ingredient_name) : 'Unknown';
  }

  getIngredientImage(ingredientId: string): string {
    const item = this.pantryItems.find(p => p.ingredient_id === ingredientId);
    return item?.ingredient_img || '';
  }

  getAvailableCount(ingredientId: string): number {
    const item = this.pantryItems.find(p => p.ingredient_id === ingredientId);
    return item?.count || 0;
  }

  onIngredientSelect(): void {
    if (this.selectedIngredientId) {
      // Get pantry item
      const pantryItem = this.pantryItems.find(p => p.ingredient_id === this.selectedIngredientId);

      if (pantryItem) {
        // Check how much is already used in the recipe
        const alreadyUsed = this.newRecipe.ingredients.find(
          ing => ing.ingredient_id === this.selectedIngredientId
        );
        const currentlyUsedCount = alreadyUsed ? alreadyUsed.count : 0;

        // Calculate available amount
        this.maxAvailableCount = pantryItem.count - currentlyUsedCount;
        this.selectedIngredientCount = Math.min(1, this.maxAvailableCount);
      }
    }
  }

  formatIngredientName(name: string): string {
    return name.split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onCreate(): void {
    if (!this.newRecipe.recipe_name.trim()) {
      return;
    }
    this.dialogRef.close(this.newRecipe);
  }

  isValid(): boolean {
    return this.newRecipe.recipe_name.trim().length > 0 &&
           this.newRecipe.recipe_img.length <= this.maxImageURL;
  }
}