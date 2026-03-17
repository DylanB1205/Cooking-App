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
    { name: 'Aidan', bio: 'I am expected to graduate Fall 2026 with a B.A. in Computer Science at Wright State University. I am currently a TA for CEG2350.' },
    { name: 'Grant Rynders', bio: 'I am pursuing a B.S. in Computer Science at Wright State University and expecting to graduate spring 2027. I work as a Software Development Co-op at Altamira Technologies Corp in Fairborn.' },
    { name: 'Nick', bio: 'I will graduate in the fall of 2026 with my bachelors in Computer Engineering and a minor in VLSI. I am currently working as a software engineer for a university program partnered with Booz Allen Hamilton.' }
  ];
}
