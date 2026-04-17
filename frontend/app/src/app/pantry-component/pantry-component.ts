
import { ChangeDetectionStrategy, Component, inject, OnInit, signal, TemplateRef, ViewChild } from '@angular/core';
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
import { PantryViewComponent } from './pantry-view-component/pantry-view-component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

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
  store_img?: string;
  user_id: string;
  is_discontinued?: boolean;
  store_ingredients?: {
    store_id: string;
  };
}

interface Ingredient {
  count: number;
  ingredient_id: string;
  user_id: string;
  category_id: string;
  is_discontinued?: boolean;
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
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSnackBarModule,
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

  loading = signal(true);

  itemToDelete: UserIngredients | null = null;
  @ViewChild('deleteDialog') deleteDialog!: TemplateRef<any>;
  private snackBar = inject(MatSnackBar);

  constructor(
    private dialog: MatDialog
  ) {

  }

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
   *  Ingredient Dialogue box
   * @param ingredient 
   */
  viewIngredient(ingredient: UserIngredients) {
    this.dialog.open(PantryViewComponent, {
      width: '1000px',
      height: '80vh',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: { ingredient, mode: 'view' }
    });
  }

  /**
   * Loads pantry when clicking into the Pantry webpage.
   */
  async loadPantry() {
    const userPantry = await this.pantryService.getPantry();
    const flattened: UserIngredients[] = (userPantry as Ingredient[]).flatMap(item => {
      return item.user_ingredients.map(userIngredient => ({
        ...userIngredient,
        is_discontinued: item.is_discontinued ?? false
      }));
    });

    const detailedItems = await Promise.all(
      flattened.map(async item => {
        const detail = await this.pantryService.getPantryItem(item.ingredient_id);
        const storeInfo = detail?.store_ingredients?.[0];
        return {
          ...item,
          category_id: detail?.store_ingredients?.[0]?.category_id ?? null,
          category_name: detail?.store_ingredients?.[0]?.category_name ?? null,
          store_img: storeInfo?.store_img ?? null,
        };
      })
    );

    this.fullPantryList = detailedItems.filter(item => item !== null) as UserIngredients[];
    this.filteredPantryList.set(this.fullPantryList);
  }

  // takes items "user_ingredient_id" and deletes it
  async deletePantryItemComponent(item: UserIngredients) {
    // console.log("Deleting item id " + itemId);
    // await this.pantryService.deleteItem(itemId);
    // await this.loadPantry();
    this.itemToDelete = item;

    const dialogRef = this.dialog.open(this.deleteDialog, {
      width: '400px',
      panelClass: 'delete-dialog-container'
    });

    dialogRef.afterClosed().subscribe(async (confirmed) => {
      if (confirmed && this.itemToDelete) {
        console.log("Deleting item id: ", this.itemToDelete.user_ingredient_id);
        try {
          await this.pantryService.deleteItem(this.itemToDelete.user_ingredient_id);
          await this.loadPantry();
          this.snackBar.open('Item removed from pantry', 'Close', { duration: 3000 });
        } catch (error) {
          console.error('Error deleting item: ', error);
          this.snackBar.open('Error removing item', 'Close', { duration: 3000 });
        }
      }
      this.itemToDelete = null;
    })
  }

  async ngOnInit() {
    this.loading.set(true);
    await Promise.all([
      this.loadPantry(),
      this.loadCategories()
    ]);
    this.loading.set(false);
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

  filterPantryCategory(selected_cat_id: string) {
    if (!selected_cat_id || selected_cat_id === "0") {
      this.filteredPantryList.set(this.fullPantryList);
      return;
    }
    const filtered = this.fullPantryList.filter(i => i.category_id === selected_cat_id);
    this.filteredPantryList.set(filtered);
  }

}

