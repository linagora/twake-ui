import { defineConfig } from 'tsup'

const common = {
  entry: ['src/index.ts'],
  outDir: 'dist',
  treeshake: false
}

export default defineConfig([
  // mime stays an import, so an app's bundler shares one copy with its own.
  { ...common, format: ['esm'], dts: true },
  // mime is ESM-only: Jest and other CJS consumers can't require it.
  { ...common, format: ['cjs'], noExternal: ['mime'] }
])
