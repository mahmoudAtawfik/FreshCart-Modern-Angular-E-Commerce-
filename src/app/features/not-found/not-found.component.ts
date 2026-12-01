import { isPlatformBrowser, Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, PLATFORM_ID } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

interface PopularDestination {
  label: string;
  route: string;
  highlighted?: boolean;
}

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  templateUrl: './not-found.component.html',
  styleUrl: './not-found.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundComponent {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly platformId = inject(PLATFORM_ID);

  readonly popularDestinations: PopularDestination[] = [
    { label: 'All Products', route: '/products', highlighted: true },
    { label: 'Categories', route: '/categories' },
    { label: "Today's Deals", route: '/products' },
    { label: 'Contact Us', route: '/contact' },
  ];

  goBack(): void {
    if (isPlatformBrowser(this.platformId) && window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate(['/home']);
    }
  }
}   