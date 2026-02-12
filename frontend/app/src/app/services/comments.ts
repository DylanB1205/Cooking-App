import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Comments {
  
  addComment(recipeId: string, comment: string) {
    // Add a comment to a public recipe
  }

  getComments(recipeId: string) {
    // Get comments for a public recipe
  }

  deleteComment(commentId: string, userId: string) {
    // Delete a comment: only owned by the user or an admin can delete a comment
  }
}
