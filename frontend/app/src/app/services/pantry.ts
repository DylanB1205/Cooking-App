import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Pantry {
  
  getPantry() {
    // fetch all pantry categories + items for current user
  }

  addItem(data: any) {
    // add item to pantry
    // must match grocery admin inventory item
  }

  deleteItem(itemId: number) {
    // delete item from pantry
    // confirmation logic will be incorporated
  }
}
