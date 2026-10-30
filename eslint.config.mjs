import { defineConfig, globalIgnores } from 'eslint/config';
import next from 'eslint-config-next/core-web-vitals';
export default defineConfig([...next, { files: ['components/glass.tsx'], rules: { 'react-hooks/immutability': 'off' } }, { files: ['components/saas-info.tsx'], rules: { 'react-hooks/set-state-in-effect': 'off' } }, globalIgnores(['.next/**','node_modules/**'])]);
