import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion'
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { Pantry } from '../services/pantry';
import { Grocery } from '../services/grocery';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common'; 
interface UserIngredients {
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
interface Category {
  category_id: string;
  category_name: string;
}

@Component({
  selector: 'app-pantry-component',
  imports: [
    CommonModule,
    MatCardModule, 
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatFormFieldModule,
    MatTabsModule,
    MatChipsModule,
    MatMenuModule,
  ],
  templateUrl: './pantry-component.html',
  styleUrl: './pantry-component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})

export class PantryComponent implements OnInit {
readonly panelOpenState = signal(false);

// Database implementation
pantryService = new Pantry;
groceryService = new Grocery;

fullPantryList: UserIngredients[] = [];
filteredPantryList = signal<UserIngredients[]>([]); // Displayed pantry list based on filter from user's input

categories: Category[] = [];

  async loadCategories() {
    try {
      const response = await this.groceryService.getCategories();
      if (response.ok) {
        const data = await response.json();
        const none: Category = {
          category_id: "0",
          category_name: "None"
        };
        this.categories = data.content || [];
        this.categories.unshift(none);
        console.log('Loaded categories:', this.categories);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  }

/**
 * Loads pantry when clicking into the Pantry webpage.
 */
  async loadPantry() {
    const userPantry = await this.pantryService.getPantry();
    const flattened: UserIngredients[] = ( userPantry as Ingredient[]).flatMap(item => item.user_ingredients);
    this.fullPantryList = flattened;
    this.filteredPantryList.set(flattened);
}
  async deletePantryItemComponent(itemId: string) {
    console.log("Deleting item id " + itemId);
    await this.pantryService.deleteItem(itemId);
    await this.loadPantry();
  }

  ngOnInit() {
  this.loadPantry();
  this.loadCategories();
}

  /**
   * Filters displayed pantry list through search function. Called from template.
   * 
   * Search functionality: https://angular.dev/tutorials/first-app/13-search
   *
   * @param text 
   * @returns 
   */
  searchItems(text: string) {
    if (!text) {
      this.filteredPantryList.set(this.fullPantryList);
      return;
    }
    const filtered = this.fullPantryList.filter(item =>
      item.ingredient_name.toLowerCase().includes(text.toLowerCase())
    );
    this.filteredPantryList.set(filtered);
  }


  async filterPantryCategory(selected_cat_id: string) {
    this.fullPantryList[0].category_id = "fa428e24-4107-44a8-ba37-54df6077da7f";
    console.log("Selected cat_id:", selected_cat_id, typeof selected_cat_id);
    console.log("Sample pantry item:", this.fullPantryList[0]);
    console.log("Sample pantry category_id:", this.fullPantryList[0]?.category_id, typeof this.fullPantryList[0]?.category_id);

    if (!selected_cat_id || selected_cat_id === "0") {
      this.filteredPantryList.set(this.fullPantryList);
      return;
    }
    const filtered = this.fullPantryList.filter(i => i.category_id === selected_cat_id);
    console.log("Filtered:", filtered);
    this.filteredPantryList.set(filtered);
  }

}

