import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { Grocery } from '../../services/grocery';

// Interface for ingredients from table_ingredients
interface TableIngredient {
  ingredient_id: string;
  ingredient_name: string;
  ingredient_img: string;
  category_id: string;
  created_at: string;
}

// Interface for category from backend
interface Category {
  category_id: string;
  category_name: string;
}

@Component({
  selector: 'app-grocery-add-component',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatAutocompleteModule
  ],
  templateUrl: './grocery-add-component.html',
  styleUrl: './grocery-add-component.scss',
})
export class GroceryAddComponent implements OnInit {
  // Inject services
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<GroceryAddComponent>);
  public data = inject<{ storeId: string }>(MAT_DIALOG_DATA);
  private grocery = inject(Grocery);

  itemForm: FormGroup;
  selectedIngredient: TableIngredient | null = null;

  categories: Category[] = [];

  availableIngredients: TableIngredient[] = [];
  filteredIngredients: TableIngredient[] = [];
  searchTerm: string = '';

  constructor() {
    // Initialize form with validation
    this.itemForm = this.fb.group({
      ingredient_id: ['', Validators.required],
      category_id: ['', Validators.required],
      count: [3, [Validators.required, Validators.min(3)]],
      unit: ['', Validators.required]
    });
  }

  async ngOnInit(): Promise<void> {
    await this.loadCategories();
    await this.loadIngredients();
  }

  // Load categories from backend
  async loadCategories() {
    try {
      const response = await this.grocery.getCategories();
      if (response.ok) {
        const data = await response.json();
        this.categories = data.content || [];
        console.log('Loaded categories:', this.categories);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  }

  // Load all ingredients from table_ingredients
  async loadIngredients() {
    try {
      const response = await this.grocery.getTableIngredients();
      const data = await response.json();
      if (response.ok) {
        this.availableIngredients = data.content;
        this.filteredIngredients = this.availableIngredients;
      }
    } catch (error) {
      console.error('Error loading ingredients:', error);
    }
  }

  // Get available units based on selected category
  getAvailableUnits(): string[] {
    const categoryId = this.itemForm.get('category_id')?.value;

    if (!categoryId) {
      return [];
    }

    const category = this.categories.find(c => c.category_id === categoryId);

    // Return units based on category
    switch (category?.category_name) {
      case 'Produce':
        return ['lb'];
      case 'Meats and Seafood':
        return ['lb'];
      case 'Dairy':
        return ['oz'];
      case 'Bakery':
        return ['oz'];
      case 'Pantry Staples':
        return ['oz'];
      default:
        return ['oz'];
    }
  }

  // Filter ingredients based on search term
  onSearchChange(value: string) {
    this.searchTerm = value.toLowerCase();
    if (!this.searchTerm) {
      this.filteredIngredients = this.availableIngredients;
      return;
    }

    this.filteredIngredients = this.availableIngredients.filter(ing =>
      this.formatIngredientName(ing.ingredient_name).toLowerCase().includes(this.searchTerm)
    );
  }

  // Set selected ingredient and update form
  onIngredientSelect(ingredientId: string) {
    this.selectedIngredient = this.availableIngredients.find(ing => ing.ingredient_id === ingredientId) || null;
    this.itemForm.patchValue({ ingredient_id: ingredientId });
  }

  // Format ingredient name from snake_case to Title Case
  formatIngredientName(name: string): string {
    return name.split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  // Close dialog without saving
  onCancel() {
    this.dialogRef.close();
  }

  // Submit form and add item to store
  async onSubmit() {
    if (this.itemForm.valid) {
      const formData = {
        ingredient_id: this.itemForm.value.ingredient_id,
        store_id: this.data.storeId,
        category_unit: this.itemForm.value.unit,
        category_id: this.itemForm.value.category_id,
        count: this.itemForm.value.count,
        is_discontinued: false
      };

      console.log('Adding item to store:', formData);
      try {
        const response = await this.grocery.addItem(formData);

        if (response.ok) {
          console.log('Item added successfully');
          this.dialogRef.close(formData);
        } else {
          console.error('Failed to add item');
          this.dialogRef.close(null);
        }
      } catch (error) {
        console.error("Error adding item: ", error);
        this.dialogRef.close(null);
      }
    }
  }
}