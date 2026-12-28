import type { NextConfig } from 'next';

const config: NextConfig = {
  // The page is for invited guests, so keep it out of search engines.
  headers: async () => [
    { source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
  ],
};

export default config;
