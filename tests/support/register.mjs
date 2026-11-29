// Lets the Node test runner import the site's TypeScript modules as Vite would: extensionless
// imports resolve to .ts, and image imports become a small stub (tests check data, not pixels).
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

const IMAGE = /\.(jpe?g|png|webp|avif|gif|svg)$/;

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'cloudflare:email') {
      return { url: 'virtual:cloudflare-email', shortCircuit: true };
    }
    if (IMAGE.test(specifier)) {
      return { url: `${new URL(specifier, context.parentURL).href}?image`, shortCircuit: true };
    }
    if ((specifier.startsWith('.') || specifier.startsWith('/')) && !/\.\w+$/.test(specifier)) {
      const url = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(fileURLToPath(url))) return { url: url.href, shortCircuit: true };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url === 'virtual:cloudflare-email') {
      return {
        format: 'module',
        shortCircuit: true,
        source: 'export class EmailMessage { constructor(from, to, raw) { this.from = from; this.to = to; this.raw = raw; } }',
      };
    }
    if (url.endsWith('?image')) {
      const path = fileURLToPath(url.slice(0, -'?image'.length));
      const meta = { src: path, fsPath: path, width: 1920, height: 1080, format: 'jpg' };
      return { format: 'module', shortCircuit: true, source: `export default ${JSON.stringify(meta)};` };
    }
    return next(url, context);
  },
});
