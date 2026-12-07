import { build } from 'esbuild';

await build({
  entryPoints: { catalog: 'demo/catalog.tsx' },
  outdir: 'docs',
  bundle: true,
  format: 'esm',
  target: 'es2020',
  jsx: 'automatic',
  minify: true,
  legalComments: 'eof',
  define: { 'process.env.NODE_ENV': '"production"' },
});
