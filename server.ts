import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import bootstrap from './src/main.server';

// The Express app is exported so that it can be used by serverless Functions.
export function app(): express.Express {
  const server = express();
  const serverDistFolder = dirname(fileURLToPath(import.meta.url));
  const browserDistFolder = resolve(serverDistFolder, '../browser');
  const indexHtml = join(serverDistFolder, 'index.server.html');

  const commonEngine = new CommonEngine();

  server.set('view engine', 'html');
  server.set('views', browserDistFolder);

  //Servir archivos estáticos (JS, CSS, Imágenes)
  server.get(
    '**/*.*',
    express.static(browserDistFolder, {
      maxAge: '1y',
    }),
  );

  const csrRoutes = ['/favorites'];

  server.get('*', (req, res, next) => {
    const { protocol, host, originalUrl, baseUrl } = req;

    // 1. Manejo de Rutas solo para el Cliente (CSR)
    if (csrRoutes.some((route) => req.path.startsWith(route))) {
      return res.sendFile(join(browserDistFolder, 'index.html'));
    }

    // 2. Manejo de SSR para el resto de la App
    commonEngine
      .render({
        bootstrap,
        documentFilePath: indexHtml, // Este usa index.server.html
        url: `${protocol}://${host}${originalUrl}`,
        publicPath: browserDistFolder,
        providers: [{ provide: APP_BASE_HREF, useValue: baseUrl }],
      })
      .then((html) => res.send(html))
      .catch((err) => {
        // Fallback: Si el SSR falla, servimos el index normal para que el cliente intente cargar
        console.error('SSR Error, falling back to CSR', err);
        res.sendFile(join(browserDistFolder, 'index.html'));
      });
  });

  return server;
}

function run(): void {
  const port = process.env['PORT'] || 4000;

  // Start up the Node server
  const server = app();
  server.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

run();
