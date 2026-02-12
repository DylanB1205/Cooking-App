import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Ratings {
  
  addRating(recipeId: string, rating: number): void {
    // Rate a public recipe
  }

  getRating(recipeId: string) {
    // Get the rating for a public recipe
  }
}
