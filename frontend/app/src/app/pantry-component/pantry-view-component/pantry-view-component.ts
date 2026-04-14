import { Component, inject, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Pantry } from '../../services/pantry';
import { Grocery } from '../../services/grocery';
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
  store_ingredients: {
    store_id: string;
  }[];
}

interface Store {
  store_id: string;
  store_name: string;
  store_img: string;
  user_id: string;
  created_at: string;
  store_address?: string;
  store_desc?: string;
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
  dialogRef = inject(MatDialogRef<PantryViewComponent>);
  loading = true;
  groceryService = inject(Grocery);
  storeNames: Map<string, string> = new Map();

  async ngOnInit() {
    await this.loadStoreNames();
    try {
      const raw = await this.pantryService.getPantryItem(this.data.ingredient.ingredient_id);
      this.fullIngredient = raw.content ?? raw; // unwrap content
      console.log('fullIngredient:', this.fullIngredient);
    } catch (error) {
      console.error('Error loading ingredient: ', error);
    } finally {
      this.loading = false;
    }
  }

  onCancel(): void {
    console.log('fullIngredient: ', this.fullIngredient);
    this.dialogRef.close();
  }

  async loadStoreNames() {
    try {
      const response = await this.groceryService.getStores();
      const data = await response.json();
      const stores: Store[] = Array.isArray(data) ? data : (data.stores ?? data.content ?? []);
      stores.forEach((s) => this.storeNames.set(s.store_id, this.formatStoreName(s.store_name)));
    } catch (error) {
      console.error('Error loading stores: ', error);
    }
  }

  getCurrentStoreName() {
    return this.storeNames.get(this.data.ingredient.store_id) ?? 'Unknown store';
  }

  formatStoreName(name: string): string {
    return name.charAt(0).toUpperCase() + name.slice(1);
  }
}
