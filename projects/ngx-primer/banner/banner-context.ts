import { InjectionToken } from '@angular/core';

/**
 * What the parts of a Banner (`prBannerTitle`) read from it. Provided by `PrBanner`; not part of
 * the public API.
 */
export interface PrBannerContext {
  /** The generated id a projected title takes unless it has its own. */
  readonly titleId: string;
}

export const PR_BANNER_CONTEXT = new InjectionToken<PrBannerContext>('PrBannerContext');
