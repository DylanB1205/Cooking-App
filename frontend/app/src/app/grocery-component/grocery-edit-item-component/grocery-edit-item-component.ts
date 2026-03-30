import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Grocery } from '../../services/grocery';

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
}

interface Category {
  category_id: string;
  category_name: string;
}

@Component({
  selector: 'app-grocery-edit-item-component',
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule
  ],
  templateUrl: './grocery-edit-item-component.html',
  styleUrl: './grocery-edit-item-component.scss',
})
export class GroceryEditItemComponent implements OnInit {
  categories: Category[] = [];
  editData = {
    category_id: '',
    count: 0,
    is_discontinued: false,
    ingredient_img: ''
  };

  groceryService = new Grocery();

  constructor(
    public dialogRef: MatDialogRef<GroceryEditItemComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { item: StoreItem }
  ) { }

  async ngOnInit() {
    // Initialize form with current values
    this.editData.category_id = this.data.item.category_id;
    this.editData.count = this.data.item.count;
    this.editData.is_discontinued = this.data.item.is_discontinued;
    this.editData.ingredient_img = this.data.item.ingredient_img || '';

    // Load categories
    await this.loadCategories();
  }

  async loadCategories() {
    try {
      const response = await this.groceryService.getCategories();
      if (response.ok) {
        const data = await response.json();
        this.categories = data.content || [];
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  }

  formatIngredientName(name: string): string {
    return name.replace(/_/g, ' ');
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    this.dialogRef.close(this.editData);
  }
}