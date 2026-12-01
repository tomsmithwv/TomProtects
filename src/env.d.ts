/// <reference path="../.astro/types.d.ts" />

type ENV = {
  KIT_API_KEY: string;
  TURNSTILE_SECRET_KEY: string;
};

type Runtime = import('@astrojs/cloudflare').Runtime<ENV>;

declare namespace App {
  interface Locals extends Runtime {}
}
