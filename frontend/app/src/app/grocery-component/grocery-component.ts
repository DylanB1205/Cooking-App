import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';
import { Auth } from '../services/auth';
import { Grocery } from '../services/grocery';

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
    MatTabsModule
  ],
  templateUrl: './grocery-component.html',
  styleUrl: './grocery-component.scss',
})
export class GroceryComponent implements OnInit {
  selectedStore: string = '';

  constructor(public auth: Auth, public grocery: Grocery) { }

  stores = [
    { id: 1, name: 'Fresh Market', address: '123 Main St' },
    { id: 2, name: 'Green Grocer', address: '456 Oak Ave' }
  ];

  categories = [
    { name: 'Produce', icon: 'eco' },
    { name: 'Meats and Seafood', icon: 'set_meal' },
    { name: 'Dairy', icon: 'local_drink' },
    { name: 'Bakery', icon: 'bakery_dining' },
    { name: 'Pantry Staples', icon: 'kitchen' }
  ];

  ngOnInit() {
    // TODO: Load stores from database
  }

  onStoreSelect(storeId: string) {
    this.selectedStore = storeId;
    // TODO: Load items for selected store
  }
}