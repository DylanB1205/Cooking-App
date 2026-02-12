import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Grocery {
  
  getStores() {
    // Fetch all grocery stores available
  }

  createStore(storeData: any) {
    // Create a new grocery store with the provided data
    // Only grocery admin can perform this action
  }

  updateStore(storeId: string, data: any) {
    // Grocery admin: update store info
  }

  getItems() {
    // Fetch grocery inventory items
  }

  addItem(itemData: any) {
    // Grocery admin: add new item to inventory
  }

  updateItem(itemId: string, data: any) {
    // Grocery admin: update inventory items
  }

  deleteItem(itemId: string) {
    // Grocery admin: delete item from inventory
  }
}
