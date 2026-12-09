import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Pages that show database content are rendered fresh on every request,
// so only fully static pages are cached (from the build).
const config = {
  ...defineCloudflareConfig({
    incrementalCache: staticAssetsIncrementalCache,
    enableCacheInterception: true,
  }),
  // Same as `npm run build`, but next.config.ts sees it is building the Worker and leaves out
  // code that can't run there (Sentry's Node SDK, the MariaDB driver).
  buildCommand: "npm run build:worker",
};

export default config;
