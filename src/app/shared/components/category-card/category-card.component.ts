import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ICategory } from '../../../core/models/iproducts';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-category-card',
  styleUrl: './category-card.component.css',
  templateUrl: './category-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryCardComponent {
  category = input<ICategory>();
}
