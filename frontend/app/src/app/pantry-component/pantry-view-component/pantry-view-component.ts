import { Component, inject, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { FormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Pantry } from '../../services/pantry';
import { Grocery } from '../../services/grocery';
import { RouterLink } from '@angular/router'
import { Router } from '@angular/router';

interface StoreIngredientDetail {
  category_id: string;
  category_name: string;
  category_unit: string;
  count: number;
  is_discontinued: boolean;
  store_count: number;
  store_id: string;
  store_img: string;
  store_ingredient_id: string;
  store_name: string;
  user_ingredient_id: string;
}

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
    MatChipsModule,
    FormsModule,
    MatProgressSpinnerModule,
    RouterLink
  ],
  templateUrl: './pantry-view-component.html',
  styleUrl: './pantry-view-component.scss',
})
export class PantryViewComponent implements OnInit {
  storeDetails: StoreIngredientDetail | null = null;
  pantryService = inject(Pantry);
  groceryService = inject(Grocery);
  data = inject<IngredientViewData>(MAT_DIALOG_DATA);
  dialogRef = inject(MatDialogRef<PantryViewComponent>);
  loading = true;

  router = inject(Router);

  async ngOnInit() {
    try {
      // Get full ingredient details
      const response = await this.pantryService.getPantryItem(this.data.ingredient.ingredient_id);
      const fullIngredient = response.content ?? response;

      // Find the specific store details for this user_ingredient_id
      this.storeDetails = fullIngredient.store_ingredients?.find(
        (si: StoreIngredientDetail) => si.user_ingredient_id === this.data.ingredient.user_ingredient_id
      ) || null;

      console.log('Store details:', this.storeDetails);
    } catch (error) {
      console.error('Error loading ingredient: ', error);
    } finally {
      this.loading = false;
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  formatStoreName(name: string): string {
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  formatIngredientName(name: string): string {
    return name.replace(/_/g, ' ');
  }

  onRestockClick(): void {
    this.dialogRef.close();
    this.router.navigate(['/grocery'])
  }
}