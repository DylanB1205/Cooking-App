import { Injectable } from '@angular/core';
import { Backend } from './backend';

@Injectable({
  providedIn: 'root',
})
export class Pantry {
  backend = new Backend();

  async getPantry() {
    // fetch all pantry categories + items for current user
    let get_res: Response = await this.backend.appGet("pantry", "get");

    if (get_res.ok) {
      let data = await get_res.json();
      console.log('Pantry data:', data);
      return data.content;
    } else {
      console.error('Failed to fetch pantry data:', get_res);
      return [];
    }
  }
  async getPantryByPage(page_number=1, page_interval=20) 
  {
    // fetch all pantry categories + items for current user
    let get_res: Response = await this.backend.appGet("pantry", `get/pages/${page_interval}/${page_number}`, undefined, undefined);

    if (get_res.ok) {
      let data = await get_res.json();
      console.log('Pantry data:', data);
      return data.content;
    } else {
      console.error('Failed to fetch pantry data:', get_res);
      return [];
    }
  }

  async getPantryItem(ingredient_id: string) {
    // fetch information for all pantry items tied to an ingredient_id
    let get_res: Response = await this.backend.appGet("pantry", `get/${ingredient_id}`);

    if (get_res.ok) {
      let data = await get_res.json();
      // console.log('Pantry Item data:', data);
      return data.content;
    } else {
      console.error('Failed to fetch pantry item data:', get_res);
      return [];
    }
  }

  async addItem(data: any) {
    // add item to pantry
    // must match grocery admin inventory item
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let add_res: Response = await this.backend.appPost(data, "pantry", "post", undefined, csrf_headers);
    if (add_res.ok) {
      return add_res;
    } else {
      return add_res; // TEMPORARY
    }
  }

  async deleteItem(user_ingredient_id: string) {
    // delete item from pantry
    // confirmation logic will be incorporated
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let delete_res: Response = await this.backend.appDelete("pantry", `delete/user_ingredient/${user_ingredient_id}`, undefined, csrf_headers);
    if (delete_res.ok) {
      console.log("Deleted ingredient successfully: ", delete_res)
      return delete_res;
    } else {
      console.log("Failed to delete ingredient:", delete_res.statusText)
      return delete_res; // TEMPORARY
    }
  }
  
  async deleteIngredient(ingredient_id: string) {
    // delete item from pantry
    // confirmation logic will be incorporated
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let delete_res: Response = await this.backend.appDelete("pantry", `delete/ingredient/${ingredient_id}`, undefined, csrf_headers);
    if (delete_res.ok) {
      console.log("Deleted ingredient successfully: ", delete_res)
      return delete_res;
    } else {
      console.log("Failed to delete ingredient:", delete_res.statusText)
      return delete_res; // TEMPORARY
    }
  }
}
