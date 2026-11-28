// ESLint 9 flat config (replaces .eslintrc.json; `next lint` was removed in Next.js 16).
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';

const eslintConfig = [
  ...nextCoreWebVitals,
  {
    rules: {
      // Static export with `images.unoptimized: true`: next/image adds no optimization here,
      // so plain <img> (lazy-loaded) is intentional.
      '@next/next/no-img-element': 'off',
    },
  },
  {
    ignores: ['.next/**', 'out/**', 'node_modules/**', 'public/**', 'next-env.d.ts'],
  },
];

export default eslintConfig;
