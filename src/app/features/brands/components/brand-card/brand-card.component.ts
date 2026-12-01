import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IBrand } from '../../../../core/models/iproducts';

@Component({
  imports: [RouterLink],
  selector: 'app-brand-card',
  styleUrl: './brand-card.component.css',
  templateUrl: './brand-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrandCardComponent {
  brand = input<IBrand>();
}
