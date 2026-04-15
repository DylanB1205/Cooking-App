import { Injectable } from '@angular/core';
import { Backend } from './backend';

@Injectable({
  providedIn: 'root',
})
export class Comments {
  
  backend = new Backend();

  async addComment(recipeId: string, comment: string, data:any) {
    // Add a comment to a public recipe
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let create_res: Response = await this.backend.appPost(data, "comments", `post/${recipeId}`, undefined, csrf_headers);
    if (create_res.ok) {
      console.log("Created comment successfully: ", create_res);
      return create_res;
    }
    else {
      console.error("Failed to create comment:", create_res.statusText);
      return create_res; // TEMPORARY
    }
  }

  async getComments(recipeId: string) {
    // Get comments for a public recipe
    let get_res: Response = await this.backend.appGet("comments", `get/${recipeId}`, undefined, undefined);

    if (get_res.ok) {
      let data = await get_res.json();
      console.log('Comments data:', data);
      return data.content;
    } else {
      console.error('Failed to fetch comment data:', get_res);
      return [];
    }
  }

  async getCommentsPages(recipe_id: string, page_interval=20, page_number=1) {
    // Get comments for a public recipe
    let get_res: Response = await this.backend.appGet("comments", `get/pages/${page_interval}/${page_number}/${recipe_id}`, undefined, undefined);

    if (get_res.ok) {
      let data = await get_res.json();
      console.log('Comments data:', data);
      return data.content;
    } else {
      console.error('Failed to fetch comment data:', get_res);
      return [];
    }
  }

  async updateComment(commentId: string, data: any) {
    // Update an existing recipe
    // Only owner can update their recipe
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let update_res: Response = await this.backend.appUpdate(data, "comments", `put/${commentId}`, undefined, csrf_headers);
    if (update_res.ok) {
      console.log("Updated comment successfully: ", update_res);
      return update_res;
    }
    else {
      console.error("Failed to update comment:", update_res.statusText);
      return update_res; // TEMPORARY
    }
  }

  async deleteComment(commentId: string) {
    // Delete a comment: only owned by the user or an admin can delete a comment
    const csrf_headers = await this.backend.getHeadersWithCsrf();
    let delete_res: Response = await this.backend.appDelete("comments", `delete/${commentId}`, undefined, csrf_headers);
    if (delete_res.ok) {
      return delete_res;
    }
    else {
      return delete_res; // TEMPORARY
    }
  }
}
