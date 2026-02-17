import { Component } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-recipes-component',
  standalone: true,
  imports: [MatFormFieldModule, MatSelectModule],
  templateUrl: './recipes-component.html',
  styleUrl: './recipes-component.scss',
})
export class RecipesComponent {

}
