import { defineConfig } from 'tsdown'

export default defineConfig({
  deps: { onlyBundle: ['@typescript-eslint/utils'] },
  copy: {
    from: 'node_modules/@typescript-eslint/utils/LICENSE',
    rename: 'LICENSE.typescript-eslint',
  },
})
