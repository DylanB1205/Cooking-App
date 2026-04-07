import { Component, inject, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';import { Pantry } from '../../services/pantry';
interface UserIngredients {
  user_ingredient_id: string;
  ingredient_id: string;
  ingredient_name: string;
  ingredient_img: string;
  category_id?: string;
  category_name?: string;
  count: number;
  created_at: string;
  store_id: string;
  store_name?: string;
  user_id: string;
  store_ingredients?: { category_id: string; category_name: string; }[];
}

interface IngredientViewData {
  ingredient: UserIngredients;
}

@Component({
  selector: 'app-pantry-view-component',
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './pantry-view-component.html',
  styleUrl: './pantry-view-component.scss',
})

export class PantryViewComponent implements OnInit {
  fullIngredient: UserIngredients | null = null;
  pantryService = inject(Pantry);
  data = inject<IngredientViewData>(MAT_DIALOG_DATA);
  dialogRef = inject(MatDialogRef<PantryViewComponent>)
  loading = true;

  async ngOnInit() {
    try {
      this.fullIngredient = await this.pantryService.getPantryItem(this.data.ingredient.ingredient_id);
    } catch (error) {
    console.error('Error loading ingredient: ', error);
  } finally {
    this.loading = false;
  }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
