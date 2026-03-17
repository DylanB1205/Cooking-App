import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { RecipeItem } from '../../recipe-item';

export interface RecipeViewData {
  recipe: RecipeItem;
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
    FormsModule
  ],
  templateUrl: './recipe-view-component.html',
  styleUrl: './recipe-view-component.scss'
})
export class RecipeViewComponent {
  editedRecipe: RecipeItem;

  constructor(
    public dialogRef: MatDialogRef<RecipeViewComponent>,
    @Inject(MAT_DIALOG_DATA) public data: RecipeViewData
  ) {
    // Create a copy so we don't mutate the original until saved
    this.editedRecipe = { ...data.recipe };
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    this.dialogRef.close(this.editedRecipe);
  }
}