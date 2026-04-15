import { Injectable } from '@angular/core';
import { Backend } from './backend';

@Injectable({
  providedIn: 'root',
})
export class Ratings {
  backend = new Backend();

  async getRating(recipe_id: string) {
    // Get the rating for a public recipe
    let get_res: Response = await this.backend.appGet("ratings", `get/${recipe_id}`, undefined, undefined);

    if (get_res.ok) {
      let data = await get_res.json();
      console.log('Rating data:', data);
      return data.content;
    } else {
      console.error('Failed to fetch rating data:', get_res);
      return [];
    }
  }
  async getRatingPages(recipe_id: string, page_number=1, page_interval=20) {
    // Get the rating for a public recipe
    let get_res: Response = await this.backend.appGet("ratings", `get/${page_interval}/${page_number}/${recipe_id}`, undefined, undefined);

    if (get_res.ok) {
      let data = await get_res.json();
      console.log('Rating data:', data);
      return data.content;
    } else {
      console.error('Failed to fetch rating data:', get_res);
      return [];
    }
  }

  async getMyRating(recipeId: string) {
    // Get the rating for a public recipe
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let get_res: Response = await this.backend.appGet("ratings", `get/me/${recipeId}`, undefined, csrf_headers);

    if (get_res.ok) {
      let data = await get_res.json();
      console.log('My rating data:', data);
      return data.content;
    } else if (get_res.status === 404) {
      // 404 is normal - user hasn't rated this recipe yet
      console.log('No rating found for this recipe (user has not rated yet)');
      return null;
    } else {
      console.error('Failed to fetch rating data:', get_res);
      return null;
    }
  }

  async addRating(recipeId: string, data: any) {
    // Rate a public recipe
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let create_res: Response = await this.backend.appPost(data, "ratings", `post/${recipeId}`, undefined, csrf_headers);
    if (create_res.ok) {
      console.log("Added rating successfully: ", create_res);
      return create_res;
    }
    else {
      console.error("Failed to add rating:", create_res.statusText);
      return create_res; // TEMPORARY
    }
  }

  async updateRating(recipeId: string, data: any) {
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let update_res: Response = await this.backend.appUpdate(data, "ratings", `put/${recipeId}`, undefined, csrf_headers);
    if (update_res.ok) {
      return update_res;
    }
    else {
      console.error("Failed to update my rating of recipe:", update_res.statusText);
      return update_res; // TEMPORARY
    }
  }

  async deleteRating(recipeId: string) {
    // delete item from pantry
    // confirmation logic will be incorporated
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let delete_res: Response = await this.backend.appDelete("ratings", `delete/${recipeId}`, undefined, csrf_headers);
    if (delete_res.ok) {
      console.log("Deleted rating successfully: ", delete_res)
      return delete_res;
    } else {
      console.log("Failed to delete rating:", delete_res.statusText)
      return delete_res; // TEMPORARY
    }
  }
}
