import { Injectable } from '@angular/core';
import { Backend } from './backend';
import { C } from '@angular/cdk/keycodes';

@Injectable({
  providedIn: 'root',
})
export class Grocery {
  backend = new Backend();
  
  async getStores(): Promise<Response> {
    // Fetch all grocery stores available
    try {
      let stores_res: Response = await this.backend.appGet("grocery", "stores");

      if (stores_res.ok) {
        console.log("Fetched stores successfully");

        // let data = await stores_res.json();
        // console.log("Stores data:", data);
        return stores_res;
      } else {
        console.error("Failed to fetch stores:", stores_res.statusText);
        return stores_res;
      }
    } catch (error) {
      console.error("Error fetching stores:", error);
      throw error;
    }
  }

  async getStoreItems(storeId: string): Promise<Response> {
    // Fetch inventory for a grocery based on its id
    try {
      let items_res: Response = await this.backend.appGet("grocery", `items/ingredient/${storeId}`)
      console.log("Items response:", items_res);
      if (items_res.ok) {
        console.log("Fetched store items successfully");

        // let data = await items_res.json();
        // console.log("Store items data:", data);
        return items_res;
      } else {
        console.error("Failed to fetch store items:", items_res.statusText);
        return items_res;
      }
    } catch (error) {
      console.error("Error fetching store items:", error);
      throw error;
    }
  }

  async getTableIngredients(): Promise<Response> {
    // Fetch all ingredients so an admin can choose from when adding to their store
    try {
      let items_res: Response = await this.backend.appGet("grocery", "items");

      // let data = await items_res.json();
      // console.log("Ingredients table data:", data);
      return items_res;
    } catch (error) {
      console.error("Error fetching ingredients:", error);
      throw error;
    }
  }

  async getCategories(): Promise<Response> {
    // Fetch all grocery stores available
    try {
      let categories_res: Response = await this.backend.appGet("grocery", "categories");

      if (categories_res.ok) {
        console.log("Fetched categories successfully");

        // let data = await stores_res.json();
        // console.log("Stores data:", data);
        return categories_res;
      } else {
        console.error("Failed to fetch categories:", categories_res.statusText);
        return categories_res;
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      throw error;
    }
  }

  async addItem(itemData: any): Promise<Response> {
    // Grocery admin only: add a new item to a store inventory
    return itemData; // Placeholder
  }

  async deleteItem(itemId: string): Promise<Response> {
    // Grocery admin: delete item from inventory
    try {
      const csrf_headers = await this.backend.getHeadersWithCsrf();
      let delete_res: Response = await this.backend.appDelete("grocery", `items/${itemId}`, undefined, csrf_headers);

      if (delete_res.ok) {
        console.log("Deleted successfully");
        return delete_res;
      } else {
        console.error("Error deleting store item: ", delete_res.statusText);
        return delete_res;
      }
    } catch (error) {
      throw error;
    }
  }

  async updateItem(itemId: string, data: any): Promise<Response> {
    // Grocery admin: update inventory items
    let placeholder: any;
    return placeholder; // Placeholder
  }

  /**
   * Still need endpoint to update a stores info (name, address, etc)
   */
  updateStore(storeId: string, data: any) {
    // Grocery admin: update store info
  }
}
