import { ApplicationConfig, importProvidersFrom, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { NgxSpinnerModule } from 'ngx-spinner';
import { loadingInterceptor } from './core/interceptors/loading/loading-interceptor';
import { errorInterceptor } from './core/interceptors/errorInterceptor/error-interceptor-interceptor';
import { headersInterceptor } from './core/interceptors/headers/headers-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes , withInMemoryScrolling({scrollPositionRestoration:"top"}) , withViewTransitions()), provideClientHydration(),
    provideHttpClient(withFetch(),withInterceptors([loadingInterceptor, errorInterceptor ,headersInterceptor])),
    importProvidersFrom(NgxSpinnerModule)
  ]
};
