import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  afterNextRender,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';

interface ISlide {
  id: number;
  title: string;
  subtitle: string;
  primaryBtnText: string;
  primaryBtnColor: string;
  primaryRoute: string;
  secondaryBtnText: string;
  secondaryRoute: string;
  bgImage: string;
}

interface SwiperElement extends HTMLElement {
  swiper?: unknown;
  initialize(): void;
}

@Component({
  selector: 'app-slider',
  imports: [RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './slider.component.html',
  styleUrl: './slider.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SliderComponent {
  swiperRef = viewChild<ElementRef<SwiperElement>>('swiperEl');

  slides = signal<ISlide[]>([
    {
      id: 1,
      title: 'Fresh Products Delivered\nto your Door',
      subtitle: 'Get 20% off your first order',
      primaryBtnText: 'Shop Now',
      primaryBtnColor: 'text-main',
      primaryRoute: '/products',
      secondaryBtnText: 'View Deals',
      secondaryRoute: '/products',
      bgImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=80',
    },
    {
      id: 2,
      title: 'Premium Quality\nGuaranteed',
      subtitle: 'Fresh from farm to your table',
      primaryBtnText: 'Shop Now',
      primaryBtnColor: 'text-blue-600',
      primaryRoute: '/products',
      secondaryBtnText: 'Learn More',
      secondaryRoute: '/categories',
      bgImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=80',
    },
    {
      id: 3,
      title: 'Fast & Free Delivery',
      subtitle: 'Same day delivery available',
      primaryBtnText: 'Order Now',
      primaryBtnColor: 'text-purple-600',
      primaryRoute: '/products',
      secondaryBtnText: 'Delivery Info',
      secondaryRoute: '/products',
      bgImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=80',
    },
  ]);

  constructor() {
    afterNextRender(async () => {
      const { register } = await import('swiper/element/bundle');
      register();

      const swiperEl = this.swiperRef()?.nativeElement;
      if (swiperEl && !swiperEl.swiper) {
        swiperEl.initialize();
      }
    });
  }
}
