import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig(async () => {
  const migrations = await readD1Migrations('./migrations');
  return {
    plugins: [
      cloudflareTest({
        wrangler: { configPath: './wrangler.jsonc' },
        miniflare: {
          bindings: { TEST_MIGRATIONS: migrations, DEV_LOGIN: 'bsamanvith', GRAPH_BASE_URL: '', PUBLIC_URL: 'http://localhost:8787' },
        },
      }),
    ],
    test: { setupFiles: ['./test/setup.ts'] },
  };
});
