import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering } from '@angular/platform-server';
import { appConfig } from './app.config';

const serverConfig: ApplicationConfig = {
  providers: [
    // Habilita el renderizado en Node.js
    provideServerRendering()
  ]
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
