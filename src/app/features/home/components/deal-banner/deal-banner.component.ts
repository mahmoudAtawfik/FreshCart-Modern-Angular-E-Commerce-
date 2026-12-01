import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-deal-banner',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './deal-banner.component.html',
  styleUrl: './deal-banner.component.css',
})
export class DealBannerComponent {}
