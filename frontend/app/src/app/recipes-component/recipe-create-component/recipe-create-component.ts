import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatExpansionModule } from '@angular/material/expansion';


export interface RecipeCreateData {
  recipe_name: string;
  recipe_img: string;
  is_public: boolean;
  steps: { step_desc: string; has_timer: boolean; timer_mins: number }[];
  ingredients: { ingredient_id: string; count: number }[];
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
    MatExpansionModule
  ],
  templateUrl: './recipe-create-component.html',
  styleUrl: './recipe-create-component.scss',
})

export class RecipeCreateComponent {
  newRecipe: RecipeCreateData = {
    recipe_name: '',
    recipe_img: '',
    is_public: false,
    steps: [],
    ingredients: [],
  };

  constructor(
    public dialogRef: MatDialogRef<RecipeCreateComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  addStep(): void {
    this.newRecipe.steps.push({ step_desc: '', has_timer: false, timer_mins: 0 });
  }

  removeStep(index: number): void {
    this.newRecipe.steps.splice(index, 1);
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
    return this.newRecipe.recipe_name.trim().length > 0;
  }
}
