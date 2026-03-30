import { Injectable } from '@angular/core';
import { Backend } from './backend';

@Injectable({
  providedIn: 'root',
})
export class Ratings {
  backend = new Backend();

  async getRating(recipeId: string) {
    // Get the rating for a public recipe
    let get_res: Response = await this.backend.appGet("rating", "", undefined, undefined);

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
    let get_res: Response = await this.backend.appGet("rating", `me/${recipeId}`, undefined, csrf_headers);

    if (get_res.ok) {
      let data = await get_res.json();
      console.log('Rating data:', data);
      return data.content;
    } else {
      console.error('Failed to fetch rating data:', get_res);
      return [];
    }
  }

  async addRating(recipeId: string, data: any) {
    // Rate a public recipe
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let create_res: Response = await this.backend.appPost(data, "ratings", recipeId, undefined, csrf_headers);
    if (create_res.ok) {
      console.log("Added rating successfully: ", create_res);
      return create_res;
    }
    else {
      console.error("Failed to add rating:", create_res.statusText);
      return create_res; // TEMPORARY
    }
  }

  async updateRating(recipeId: string, data: any){
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let update_res: Response = await this.backend.appUpdate(data, "ratings", recipeId, undefined, csrf_headers);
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
    let delete_res: Response = await this.backend.appDelete("ratings", recipeId, undefined, csrf_headers);
    if (delete_res.ok) {
      console.log("Deleted rating successfully: ", delete_res)
      return delete_res;
    } else {
      console.log("Failed to delete rating:", delete_res.statusText)
      return delete_res; // TEMPORARY
    }
  }
}
