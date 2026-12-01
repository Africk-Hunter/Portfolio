import React from 'react';
import { ViteReactSSG } from 'vite-react-ssg';
import RouteError from './components/RouteError';

// A page module exports its component as `default` and, optionally, its <head> tags as `Head` (the same shape the
// pages had under Gatsby). Routes load lazily, so each page only ships its own stylesheet.
// errorElement is set here, not in `lazy`, so it still shows when the page's chunk itself fails to load.
const page = (load) => ({
  errorElement: <RouteError />,
  lazy: async () => {
    const mod = await load();
    const Page = mod.default;
    const PageHead = mod.Head;
    return { Component: () => <>{PageHead && <PageHead />}<Page /></> };
  },
});

const routes = [
  { path: '/', ...page(() => import('./pages/index')) },
  { path: '/web-design', ...page(() => import('./pages/web-design')) },
  { path: '/music', ...page(() => import('./pages/music')) },
  // Private client link: noindex, not in the sitemap.
  { path: '/intake', ...page(() => import('./pages/intake')) },
  // Private template editor (password-gated by its function); noindex, not in the sitemap.
  { path: '/admin', ...page(() => import('./pages/admin')) },
  // Prerendered to /404.html (see vite.config.js); the "*" route covers unknown URLs once the app is running.
  { path: '/404', ...page(() => import('./pages/404')) },
  { path: '*', ...page(() => import('./pages/404')) },
];

// Design workshop pages: dev server only, never in the production build.
if (import.meta.env.DEV) {
  routes.push(
    { path: '/lang_old', ...page(() => import('./pages/lang_old')) },
    { path: '/mockup', ...page(() => import('./pages/mockup')) },
  );
}

export const createRoot = ViteReactSSG({ routes });
