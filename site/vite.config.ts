import {defineConfig} from 'vite';
import {resolve} from 'node:path';
const routes=['','folder','posts','about','contacts','playground','posts/seven-keys','posts/windows-in-a-headset','posts/same-moment'];
export default defineConfig({build:{rollupOptions:{input:Object.fromEntries(routes.map(r=>[r||'home',resolve(process.cwd(),r,'index.html')]))}}});
