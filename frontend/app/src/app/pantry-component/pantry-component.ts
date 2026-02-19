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

@Component({
  selector: 'app-pantry-component',
  imports: [MatExpansionModule],
  templateUrl: './pantry-component.html',
  styleUrl: './pantry-component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PantryComponent {

  readonly panelOpenState = signal(false);

readonly spagetti = new Pantryitem(1, "Dry Spagetti", "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRiClWlNyldkw7aheps-tHraNVqCyWypQxu-g&s", "nutrition facts here");
readonly tomatosoup = new Pantryitem(2, "Canned Tomato Soup", "https://www.kroger.com/product/images/xlarge/front/0005100000011", "nutrition facts here");
readonly ramen = new Pantryitem(3, "Ramen", "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0a2m2kYyWN2xR3Afyz2M2PyNYVKQUj8WLbw&s", "nutrition facts here");

pantryItems = [
  this.spagetti,
  this.tomatosoup,
  this.ramen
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
}