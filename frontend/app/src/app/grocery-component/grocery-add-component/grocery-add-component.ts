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

// Interface for category configuration with available units
interface Category {
  id: string;
  name: string;
  units: string[];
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

  // Categories match project requirements: Produce, Meats/Seafood, Dairy, Bakery, Pantry Staples
  categories: Category[] = [
    { id: 'produce', name: 'Produce', units: ['lb', 'oz', 'bunch', 'head', 'bag', 'count'] },
    { id: 'meats_seafood', name: 'Meats and Seafood', units: ['lb', 'oz', 'package'] },
    { id: 'dairy', name: 'Dairy', units: ['gallon', 'quart', 'pint', 'oz', 'package', 'dozen'] },
    { id: 'bakery', name: 'Bakery', units: ['loaf', 'package', 'dozen', 'count'] },
    { id: 'pantry_staples', name: 'Pantry Staples', units: ['lb', 'oz', 'can', 'box', 'bag', 'bottle', 'jar'] }
  ];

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
    await this.loadIngredients();

    // Reset unit when category changes
    this.itemForm.get('category_id')?.valueChanges.subscribe(() => {
      this.itemForm.patchValue({ unit: '' });
    });
  }

  // Load all ingredients from table_ingredients
  async loadIngredients() {
    const response = await this.grocery.getTableIngredients();
    let data = await response.json();
    if (response.ok) {
      this.availableIngredients = data.content;
      this.filteredIngredients = this.availableIngredients;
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

  // Get available units for selected category
  getAvailableUnits(): string[] {
    const categoryId = this.itemForm.get('category_id')?.value;
    const category = this.categories.find(c => c.id === categoryId);
    return category?.units || [];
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
        category_id: this.itemForm.value.category_id,
        count: this.itemForm.value.count,
        unit: this.itemForm.value.unit
      };

      // TODO: Call service to add item to store
      console.log('Adding item to store:', formData);

      this.dialogRef.close(formData);
    }
  }
}