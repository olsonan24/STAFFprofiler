import {build} from 'esbuild';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
await build({absWorkingDir:root,entryPoints:['engine-adapter.ts'],outfile:'assets/chart-engine.js',bundle:true,format:'esm',platform:'browser',target:'es2022',legalComments:'inline'});
