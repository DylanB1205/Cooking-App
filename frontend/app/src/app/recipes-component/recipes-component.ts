import {ChangeDetectionStrategy, Component} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import { RecipeItem } from '../recipe-item';

@Component({
  selector: 'app-recipes-component',
  standalone: true,
  imports: [MatCardModule, MatButtonModule],
  templateUrl: './recipes-component.html',
  styleUrl: 'recipes-component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecipesComponent {

  readonly chicken_wings = new RecipeItem(1, "Buffalo Chicken Wings", "https://www.livinglou.com/wp-content/uploads/2017/01/buffalo-honey-chicken-wings.jpg", 3, true, Date.now());

  recipeItems = [
    this.chicken_wings
  ]

  filteredRecipeList: RecipeItem[] = [];

  constructor() {
    this.filteredRecipeList = this.recipeItems;
  }

  searchItems(text: string) {
    if (!text) {
      this.filteredRecipeList = this.recipeItems;
      return;
    }

    this.filteredRecipeList = this.recipeItems.filter(
      localRecipeItem =>
        localRecipeItem?.recipe_name.toLowerCase().includes(text.toLowerCase())
    )
  }
}
