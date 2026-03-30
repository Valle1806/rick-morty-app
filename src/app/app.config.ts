import { ApplicationConfig, provideZoneChangeDetection, isDevMode } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideClientHydration } from '@angular/platform-browser';
import { provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';

import { routes } from './app.routes';
import { CharacterRepository } from './core/repositories/character.repository';
import { CharacterHttpService } from './core/services/character-http.service';

export const appConfig: ApplicationConfig = {
  providers: [
    // Optimiza la detección de cambios agrupando eventos (evita re-renders innecesarios)
    provideZoneChangeDetection({ eventCoalescing: true }),

    // Config de rutas + binding de parámetros de URL directamente a los @Input de los componentes sin usar ActivatedRoute
    provideRouter(routes, withComponentInputBinding()),

    // Activa la hidratación para que el cliente reutilice el DOM del servidor sin parpadeos (Flicker)
    provideClientHydration(),

    // Cliente HTTP usando Fetch API, necesario para que las peticiones funcionen en el entorno de Node/SSR
    provideHttpClient(withFetch()),

    { 
      provide: CharacterRepository, 
      useClass: CharacterHttpService 
    },
    // Infraestructura base de NgRx. Se deja vacío para definir reducers de negocio más adelante
    provideStore({}, {}),

    // Debug del estado global. Solo corre en desarrollo para no afectar el bundle de producción
    provideStoreDevtools({ 
      maxAge: 25, 
      logOnly: !isDevMode() 
    })
  ],
};