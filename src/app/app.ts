import { Component, afterNextRender, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './layout/navbar/navbar.component';
import { FooterComponent } from './layout/footer/footer.component';
import { LoadingService } from './core/services/LoadingService/loading-service.service';
import { ToastrService } from './core/services/ToastrService/toastr-service.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly loadingService = inject(LoadingService);
  protected readonly title = signal('E-Commerce');
 readonly toastr = inject(ToastrService);
  constructor() {
    afterNextRender(async () => {
      const { register } = await import('swiper/element/bundle');
      register();
    });
  }
}
