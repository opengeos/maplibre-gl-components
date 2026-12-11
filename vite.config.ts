import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import dts from 'vite-plugin-dts';
import { createFilteredViteLogger } from './vite.logger';

// Use DEBUG=1 to generate sourcemaps and disable minification for debugging
const isDebug = process.env.DEBUG === '1';

export default defineConfig({
  customLogger: createFilteredViteLogger(),
  plugins: [
    react(),
    dts({
      include: ['src'],
      entryRoot: 'src',
      outDirs: 'dist/types',
      rollupTypes: false,
    }),
  ],
  optimizeDeps: {
    rolldownOptions: {
      // Avoid downleveling class fields in maplibre-gl worker bundle (prevents __publicField errors).
      transform: {
        target: 'es2022',
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        react: resolve(__dirname, 'src/react.ts'),
      },
      name: 'MapLibreGLComponents',
      formats: ['es', 'cjs'],
      fileName: (format, entryName) => {
        const ext = format === 'es' ? 'mjs' : 'cjs';
        return `${entryName}.${ext}`;
      },
    },
    rollupOptions: {
      // External packages that should not be bundled
      // shpjs and @duckdb/duckdb-wasm are optional dependencies loaded at runtime
      // @deck.gl/*, @luma.gl/*, @loaders.gl/*, @math.gl/*, @probe.gl/*, three,
      // @dvt3d/*, @developmentseed/deck.gl-*, and @carbonplan/* are peer dependencies
      // to avoid double initialization of luma.gl when consumers also use these packages
      external: [
        'react',
        'react-dom',
        'maplibre-gl',
        'shpjs',
        '@duckdb/duckdb-wasm',
        'jspdf',
        /^@deck\.gl\//,
        /^@luma\.gl\//,
        /^@loaders\.gl\//,
        /^@math\.gl\//,
        /^@probe\.gl\//,
        'three',
        /^three\//,
        // These ship three-based code (maplibre-gl-splat) or pull in a prebuilt
        // bundle that carries its own Three.js (maplibre-gl-streetview imports
        // mapillary-js). Inlining them baked extra Three.js copies into dist, so
        // a host app loaded three several times ("Multiple instances of
        // Three.js"). As imports, the consumer resolves one copy of each.
        'maplibre-gl-splat',
        'maplibre-gl-streetview',
        'mapillary-js',
        /^@dvt3d\//,
        /^@developmentseed\//,
        /^@carbonplan\//,
        // Keep the LiDAR controls external so consumers resolve their own
        // installed maplibre-gl-lidar / maplibre-gl-usgs-lidar at runtime,
        // instead of inlining a snapshot taken at this package's build time.
        // Otherwise a consumer that upgrades those packages (e.g. for the
        // LidarControl resize handle in >=0.16) still gets the old bundled UI.
        'maplibre-gl-lidar',
        'maplibre-gl-usgs-lidar',
        'maplibre-gl-swipe',
        // Same reasoning for Geoman, which reaches this build only through
        // maplibre-gl-geo-editor (where it is already a peer dependency, so
        // consumers resolve their own copy). Inlining it here also baked its
        // `import maplibregl from 'maplibre-gl'` into our dist, which is a hard
        // bundling error for consumers on MapLibre v6 — that library is
        // ESM-only and has no default export.
        '@geoman-io/maplibre-geoman-free',
      ],
      onwarn(warning, defaultHandler) {
        // Suppress "spawn" not exported warning from @loaders.gl/worker-utils
        // (it imports Node.js child_process which doesn't exist in browser builds)
        if (warning.code === 'MISSING_EXPORT' && warning.message.includes('"spawn"')) return;
        defaultHandler(warning);
      },
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'maplibre-gl': 'maplibregl',
        },
        assetFileNames: (assetInfo) => {
          if (assetInfo.name === 'style.css') return 'maplibre-gl-components.css';
          return assetInfo.name || '';
        },
      },
    },
    cssCodeSplit: false,
    // Production: no sourcemaps, minified for smaller package size
    // Debug: sourcemaps enabled, no minification for easier debugging
    // Use `DEBUG=1 npm run build` to generate debuggable artifacts
    sourcemap: isDebug,
    minify: isDebug ? false : 'esbuild',
  },
});
