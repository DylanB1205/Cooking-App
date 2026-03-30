import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSliderModule } from '@angular/material/slider';

interface StoreItem {
  store_ingredient_id: string;
  ingredient_id: string;
  ingredient_name: string;
  ingredient_img: string;
  store_id: string;
  count: number;
  is_discontinued: boolean;
}

@Component({
  selector: 'app-grocery-add-pantry-component',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSliderModule
  ],
  templateUrl: './grocery-add-pantry-component.html',
  styleUrl: './grocery-add-pantry-component.scss',
})
export class GroceryAddPantryComponent {
  selectedCount: number = 1;
  maxCount: number;
  item: StoreItem;
  Math = Math; // Add this line to expose Math to the template

  constructor(
    public dialogRef: MatDialogRef<GroceryAddPantryComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { item: StoreItem }
  ) {
    this.item = data.item;
    this.maxCount = data.item.count;
    this.selectedCount = Math.min(1, this.maxCount);
  }

  formatIngredientName(name: string): string {
    return name
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  onCountChange(value: number) {
    // Handle the count change properly
    this.selectedCount = Math.min(Math.max(value, 1), this.maxCount);
  }

  increment() {
    if (this.selectedCount < this.maxCount) {
      this.selectedCount++;
    }
  }

  decrement() {
    if (this.selectedCount > 1) {
      this.selectedCount--;
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onAdd(): void {
    this.dialogRef.close({
      ingredient_id: this.item.ingredient_id,
      store_id: this.item.store_id,
      count: this.selectedCount
    });
  }

  isValid(): boolean {
    return this.selectedCount > 0 && this.selectedCount <= this.maxCount;
  }
}