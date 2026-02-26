// import { ChangeDetectionStrategy, Component, signal} from '@angular/core';
// import { MatExpansionModule } from '@angular/material/expansion'

// @Component({
//   selector: 'app-pantry-component',
//   imports: [MatExpansionModule],
//   templateUrl: './pantry-component.html',
//   styleUrl: './pantry-component.scss',
//   changeDetection: ChangeDetectionStrategy.OnPush,
// })
// export class PantryComponent {
//   readonly panelOpenState = signal(false);
// }
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion'
import { Pantryitem } from '../pantryitem';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-pantry-component',
  imports: [MatCardModule, MatButtonModule],
  templateUrl: './pantry-component.html',
  styleUrl: './pantry-component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PantryComponent {

  readonly panelOpenState = signal(false);

readonly spagetti = new Pantryitem(1, "Dry Spagetti", "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRiClWlNyldkw7aheps-tHraNVqCyWypQxu-g&s", "Protein: 10.8g\nTotal Fat: 1.6g\n Saturated Fat: 0.4g\nCarbohydrate 56.7g");
readonly tomatosoup = new Pantryitem(2, "Canned Tomato Soup", "https://www.kroger.com/product/images/xlarge/front/0005100000011", "nutrition facts here");
readonly ramen = new Pantryitem(3, "Ramen", "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0a2m2kYyWN2xR3Afyz2M2PyNYVKQUj8WLbw&s", "nutrition facts here");
readonly beef = new Pantryitem(4, "Beef", "https://i5.walmartimages.com/seo/80-Lean-20-Fat-Ground-Beef-Chuck-1-lb-Tray-Fresh-All-Natural_eda2d926-ef1a-43d4-b5f3-ec02083aaf89.f688a6a033622f6b7c2eb9aeadfdcc3e.png", "nutrition facts here");
readonly tomatosauce = new Pantryitem(5, "Tomato Sauce", "https://www.kroger.com/product/images/xlarge/front/0005100002549", "Prego Traditional (1/2 cup): 70 Calories, 1.5g Total Fat, 480mg Sodium, 13g Total Carbohydrates, 3g Dietary Fiber, 10g Sugars, 2g Protein.");

pantryItems = [
  this.spagetti,
  this.tomatosoup,
  this.ramen,
  this.beef,
  this.tomatosauce,
]

  /**
   * Search functionality: https://angular.dev/tutorials/first-app/13-search
   */

  filteredPantryList: Pantryitem[] = [];

  constructor() {
    this.filteredPantryList = this.pantryItems;
  }

  searchItems(text: string) {
    if (!text) {
      this.filteredPantryList = this.pantryItems;
      return;
    }

    this.filteredPantryList = this.pantryItems.filter(
      localPantryItem =>
        localPantryItem?.name.toLowerCase().includes(text.toLowerCase())
    );
  }

  deleteItem(item_id: number) {
    const updatedPantry = this.pantryItems.filter(item => item.id !== item_id);
    this.pantryItems = updatedPantry;
    this.filteredPantryList = this.pantryItems;
  }
}