import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion'
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { Pantry } from '../services/pantry';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common';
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

interface PantryData {
  content: Ingredient[];
  msg: string;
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

fullPantryList: UserIngredients[] = [];
filteredPantryList = signal<UserIngredients[]>([]); // Displayed pantry list based on filter from user's input

//Category Labels
//TODO pull from category table in db
catLabels= [
  {name: 'Produce', icon: ''},
  {name: 'Meats and Seafood', icon: ''},
  {name: 'Dairy', icon: ''},
  {name: 'Bakery', icon: ''},
  {name: 'Pantry Staples', icon: ''}
];

/**
 * Loads pantry when clicking into the Pantry webpage.
 */
  async loadPantry() {
    const userPantry = await this.pantryService.getPantry();
    const flattened: UserIngredients[] =( userPantry as Ingredient[]).flatMap(item => item.user_ingredients);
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

}

