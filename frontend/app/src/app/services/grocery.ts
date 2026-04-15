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
      let stores_res: Response = await this.backend.appGet("grocery", "get/stores");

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
      let items_res: Response = await this.backend.appGet("grocery", `get/items/ingredient/${storeId}`)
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
      let items_res: Response = await this.backend.appGet("grocery", "get/items");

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
      let categories_res: Response = await this.backend.appGet("grocery", "get/categories");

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
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let add_res: Response = await this.backend.appPost(itemData, "grocery", "post/items", undefined, csrf_headers);

    let data = await add_res.json();
    console.log("DATA ERROR:", data);
    if (add_res.ok) {
      console.log("Added item successfully: ", add_res);
      return add_res;
    } else {
      console.error("Failed to add item: ", add_res.statusText);
      return add_res;
    }
  }

  async deleteItem(itemId: string): Promise<Response> {
    // Grocery admin: delete item from inventory
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let delete_res: Response = await this.backend.appDelete("grocery", `delete/items/${itemId}`, undefined, csrf_headers);
    if (delete_res.ok) {
      console.log("Discontinued item successfully: ", delete_res)
      return delete_res;
    } else {
      console.log("Failed to discontinue item:", delete_res.statusText)
      return delete_res;
    }
  }

  async updateItem(itemId: string, data: any): Promise<Response> {
    // Grocery admin: update inventory items
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let update_res: Response = await this.backend.appUpdate(data, "grocery", `put/items/${itemId}`, undefined, csrf_headers);
    if (update_res.ok) {
      console.log("Updated item successfully: ", update_res)
      return update_res;
    }
    else {
      console.error("Failed to update item:", update_res.statusText);
      return update_res;
    }
  }

  /**
   * Still need endpoint to update a stores info (name, address, etc)
   */
  async updateStore(storeId: string, data: any) {
    // Grocery admin: update store info
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let update_res: Response = await this.backend.appUpdate(data, "grocery", `put/store/${storeId}`, undefined, csrf_headers);
    if (update_res.ok) {
      console.log("Updated store successfully: ", update_res)
      return update_res;
    }
    else {
      console.error("Failed to update store:", update_res.statusText);
      return update_res;
    }
  }
}
