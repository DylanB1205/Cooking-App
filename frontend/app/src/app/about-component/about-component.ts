import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-about-component',
  imports: [CommonModule],
  templateUrl: './about-component.html',
  styleUrls: ['./about-component.scss'],
})

export class AboutComponent {
  teamMembers = [
    { name: 'Dylan Brumbaugh', bio: 'I will graduate this spring with my bachelors in computer engineering from WSU. I am currently an intern at MZA associations in Beavercreek, and plan on pursuing my masters in computer engineering from WSU.' },
    { name: 'Aidan', bio: 'TODO: bio.' },
    { name: 'Grant Rynders', bio: 'I am pursuing a B.S. in Computer Science at Wright State University and expecting to graduate spring 2027. I work as a Software Development Co-op at Altamira Technologies Corp in Fairborn.' },
    { name: 'Nick', bio: 'TODO: bio.' }
  ];
}
