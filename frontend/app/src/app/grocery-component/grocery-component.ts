import { Component, OnInit, TemplateRef, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { FormsModule } from '@angular/forms';
import { Auth } from '../services/auth';
import { Grocery } from '../services/grocery';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { GroceryAddComponent } from './grocery-add-component/grocery-add-component';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CdkNoDataRow } from "@angular/cdk/table";
import { GroceryEditComponent } from './grocery-edit-component/grocery-edit-component';
import { Pantry } from '../services/pantry';
import { GroceryAddPantryComponent } from './grocery-add-pantry-component/grocery-add-pantry-component';
import { GroceryEditItemComponent } from './grocery-edit-item-component/grocery-edit-item-component';

interface Store {
  store_id: string;
  store_name: string;
  store_img: string;
  user_id: string;
  created_at: string;
  store_address?: string;
  store_desc?: string;
}

interface StoreItem {
  ingredient_id: string;
  ingredient_name: string;
  ingredient_img: string;
  created_at: string;
  category_id: string;
  category_name: string;
  count: number;
  store_id: string;
  store_ingredient_id: string;
  is_discontinued: boolean;
  category_unit: string;
}

interface CategoryData {
  name: string;
  icon: string;
  items: StoreItem[];
}

@Component({
  selector: 'app-grocery-component',
  imports: [
    CommonModule,
    MatCardModule,
    MatSelectModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatTabsModule,
    MatChipsModule,
    FormsModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  templateUrl: './grocery-component.html',
  styleUrl: './grocery-component.scss',
})
export class GroceryComponent implements OnInit {
  selectedStore: Store | null = null;
  stores: Store[] = [];
  searchQuery: string = '';

  pantryService = new Pantry();

  private snackBar = inject(MatSnackBar);
  itemToDelete: StoreItem | null = null;
  @ViewChild('deleteDialog') deleteDialog!: TemplateRef<any>;

  categories: CategoryData[] = [
    { name: 'Produce', icon: 'eco', items: [] },
    { name: 'Meats and Seafood', icon: 'set_meal', items: [] },
    { name: 'Dairy', icon: 'local_drink', items: [] },
    { name: 'Bakery', icon: 'bakery_dining', items: [] },
    { name: 'Pantry Staples', icon: 'kitchen', items: [] }
  ];

  private dialog = inject(MatDialog);

  constructor(public auth: Auth, public grocery: Grocery) { }

  async ngOnInit() {
    await this.loadStores();
  }

  // Load all stores to populate dropdown
  async loadStores() {
    try {
      const response = await this.grocery.getStores();
      if (response.ok) {
        const data = await response.json();
        this.stores = data.content || [];
        console.log('Loaded stores:', this.stores);
      }
    } catch (error) {
      console.error('Error loading stores:', error);
    }
  }

  // Whuether current user can edit the store (is admin and owns the store)
  canEditStore(store: Store): boolean {
    return this.auth.isGroceryAdmin() && this.auth.currentUser()?.user_id === store.user_id;
  }

  // When a store gets selected query their inventory and populate the categories
  async onStoreSelect(storeId: string) {
    this.selectedStore = this.stores.find(s => s.store_id === storeId) || null;
    this.searchQuery = '';

    if (this.selectedStore) {
      console.log('Selected store:', this.selectedStore);
      await this.loadStoreItems(storeId);
    }
  }

  // Load items for the selected store and populate categories
  async loadStoreItems(storeId: string) {
    try {
      const response = await this.grocery.getStoreItems(storeId);
      if (response.ok) {
        const data = await response.json();
        const allItems: StoreItem[] = data.content || [];
        console.log('Loaded store items:', allItems);

        // Reset all categories
        this.categories.forEach(category => category.items = []);

        // Sort items into categories based on category_name field
        allItems.forEach((item) => {
          const category = this.categories.find(cat =>
            cat.name === item.category_name
          );

          if (category) {
            category.items.push(item);
          } else {
            // If category doesn't match our predefined categories, put in Pantry Staples
            console.warn(`Unknown category: ${item.category_name} for item: ${item.ingredient_name}`);
            this.categories[4].items.push(item);
          }
        });

        console.log('Categorized items:', this.categories);
      }
    } catch (error) {
      console.error('Error loading store items:', error);
    }
  }

  formatIngredientName(name: string): string {
    // Replace underscores with spaces 
    return name.replace(/_/g, ' ');
  }

  trackByCatergory(index: number, category: CategoryData): string {
    return category.name;
  }

  // Filter items in categories based on search query
  getFilteredCategories(): CategoryData[] {
    if (!this.searchQuery.trim()) {
      return this.categories;
    }

    const query = this.searchQuery.toLowerCase().replace(/\s+/g, '_'); // Replace spaces with underscores for matching
    return this.categories.map(category => ({
      ...category,
      items: category.items.filter(item =>
        item.ingredient_name.toLowerCase().includes(query)
      )
    }));
  }

  async addToPantry(item: StoreItem) {
    if (!this.auth.isAuthenticated()) {
      this.snackBar.open('Please log in to add items to pantry', 'Close', { duration: 3000 });
      return;
    }

    const dialogRef = this.dialog.open(GroceryAddPantryComponent, {
      width: '500px',
      data: { item }
    });

    dialogRef.afterClosed().subscribe(async (result) => {
      if (result) {
        try {
          const response = await this.pantryService.addItem(result);

          if (response.ok && this.selectedStore) {
            this.snackBar.open(`Added ${result.count} item(s) to pantry`, 'Close', { duration: 3000 });
            await this.loadStoreItems(this.selectedStore.store_id)
          } else {
            this.snackBar.open('Failed to add to pantry', 'Close', { duration: 3000 });
          }
        } catch (error) {
          console.error('Error adding to pantry:', error);
          this.snackBar.open('Error adding to pantry', 'Close', { duration: 3000 });
        }
      }
    });
  }

  async editItem(item: StoreItem) {
    const dialogRef = this.dialog.open(GroceryEditItemComponent, {
      width: '600px',
      data: { item }
    });

    dialogRef.afterClosed().subscribe(async (result) => {
      if (result && this.selectedStore) {
        try {
          const response = await this.grocery.updateItem(item.store_ingredient_id, result);

          if (response.ok) {
            this.snackBar.open('Item updated successfully', 'Close', { duration: 3000 });
            await this.loadStoreItems(this.selectedStore.store_id);
          } else {
            this.snackBar.open('Failed to update item', 'Close', { duration: 3000 });
          }
        } catch (error) {
          console.error('Error updating item:', error);
          this.snackBar.open('Error updating item', 'Close', { duration: 3000 });
        }
      }
    });
  }

  async deleteItem(item: StoreItem) {
    this.itemToDelete = item;

    const dialogRef = this.dialog.open(this.deleteDialog, {
      width: '400px',
      panelClass: 'delete-dialog-container'
    });

    dialogRef.afterClosed().subscribe(async (confirmed) => {
      if (confirmed && this.itemToDelete) {
        console.log("Deleting item : ", this.itemToDelete.store_ingredient_id)
        try {
          await this.grocery.deleteItem(this.itemToDelete.store_ingredient_id);
          await this.loadStoreItems(this.selectedStore!.store_id);
          this.snackBar.open('Item deleted successfully', 'Close', { duration: 3000 });
        } catch (error) {
          console.error('Error deleting item:', error);
          this.snackBar.open('Error deleting item', 'Close', { duration: 3000 });
        }
      }
      this.itemToDelete = null;
    });
  }

  async addNewItem() {
    if (!this.selectedStore) return;

    const dialogRef = this.dialog.open(GroceryAddComponent, {
      width: '900px',
      maxHeight: '90vh',
      data: { storeId: this.selectedStore.store_id }
    });

    dialogRef.afterClosed().subscribe(async (result) => {
      if (result) {
        try {
          await this.loadStoreItems(this.selectedStore!.store_id);
          this.snackBar.open('Item added successfully', 'Close', { duration: 3000 });
        } catch (error) {
          console.error('Error adding item:', error);
          this.snackBar.open('Error adding item', 'Close', { duration: 3000 });
        }
      }
    });
  }

  async editStoreDetails() {
    if (!this.selectedStore) return;

    const dialogRef = this.dialog.open(GroceryEditComponent, {
      width: '600px',
      data: { store: this.selectedStore }
    });

    dialogRef.afterClosed().subscribe(async (result) => {
      if (result && this.selectedStore) {
        try {
          const response = await this.grocery.updateStore(this.selectedStore.store_id, result);

          if (response.ok) {
            Object.assign(this.selectedStore, result);
            this.snackBar.open('Store updated successfully', 'Close', { duration: 3000 });
            await this.loadStores();
          } else {
            this.snackBar.open('Error updating store', 'Close', { duration: 3000 });
          }
        } catch (error) {
          console.error('Error updating store:', error);
          this.snackBar.open('Error updating store', 'Close', { duration: 3000 });
        }
      }
    });
  }

  formatStoreName(name: string): string {
    return name.charAt(0).toUpperCase() + name.slice(1);
  }
}