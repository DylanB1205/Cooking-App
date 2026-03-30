import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

interface Store {
  store_id: string;
  store_name: string;
  store_img: string;
  store_address?: string;
  store_desc?: string;
}

@Component({
  selector: 'app-grocery-edit-component',
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './grocery-edit-component.html',
  styleUrl: './grocery-edit-component.scss',
})
export class GroceryEditComponent {
  storeData: Store;

  constructor(
    public dialogRef: MatDialogRef<GroceryEditComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { store: Store }
  ) {
    // Create a copy to avoid mutating the original
    this.storeData = { ...data.store };
  }

  isValid(): boolean {
    return !!(this.storeData.store_name && this.storeData.store_name.trim());
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.isValid()) {
      this.dialogRef.close({
        store_name: this.storeData.store_name,
        store_img: this.storeData.store_img,
        store_address: this.storeData.store_address || '',
        store_desc: this.storeData.store_desc || ''
      });
    }
  }
}