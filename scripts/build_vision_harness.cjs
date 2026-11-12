const esbuild = require('esbuild');
const fs = require('fs');

fs.mkdirSync('work/vision', { recursive: true });

esbuild.buildSync({
  entryPoints: ['scripts/fixtures/vision-harness.tsx'],
  bundle: true,
  jsx: 'automatic',
  loader: { '.module.css': 'local-css' },
  define: { 'process.env': '{}' },
  alias: {
    'next/navigation': './scripts/fixtures/vision-router.tsx',
    'next/link': './scripts/fixtures/vision-router.tsx',
    '@/lib/saas/service': './scripts/fixtures/vision-actions.ts',
    '@/lib/saas/automation/actions': './scripts/fixtures/vision-actions.ts',
    '@/lib/saas/automation/push-actions': './scripts/fixtures/vision-actions.ts',
    '@/lib/saas/notifications': './scripts/fixtures/vision-actions.ts',
  },
  external: ['/saas/*'],
  outfile: 'work/vision/after.js',
});

console.log('Vision harness successfully bundled into work/vision/after.js');
