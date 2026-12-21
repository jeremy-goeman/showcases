// quasar@2.21.1 does not ship a "types" condition for the "quasar/wrappers"
// export subpath, so TypeScript cannot resolve it on its own. This shim
// restores typing until upstream ships proper declarations.
declare module 'quasar/wrappers' {
  import type { App } from 'vue';
  import type { Router } from 'vue-router';

  export interface BootFileParams {
    app: App;
    router: Router;
    store: unknown;
    ssrContext: unknown;
    urlPath: string;
    publicPath: string;
    redirect: (url: string) => void;
  }

  export function boot(
    callback: (params: BootFileParams) => void | Promise<void>,
  ): (params: BootFileParams) => void | Promise<void>;
}
