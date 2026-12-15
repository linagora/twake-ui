import { defineConfig } from 'tsup'

export default defineConfig([
  // One file per source file: an app's bundler puts each icon in the chunk
  // that uses it, which a single file prevents. mime stays an import, so the
  // app shares one copy with its own.
  {
    entry: ['src/**/*.{ts,tsx}', '!src/**/*.{test,stories}.*'],
    outDir: 'dist',
    format: ['esm'],
    bundle: false,
    dts: { entry: 'src/index.ts' }
  },
  // mime is ESM-only: Jest and other CJS consumers can't require it.
  {
    entry: ['src/index.ts'],
    outDir: 'dist',
    format: ['cjs'],
    treeshake: false,
    noExternal: ['mime']
  }
])
