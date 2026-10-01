import { InjectionToken } from '@angular/core';

/**
 * What the parts of a Banner (`prBannerTitle`) read from it. Provided by `PrBanner`; not part of
 * the public API.
 */
export interface BannerContext {
  /** The generated id a projected title takes unless it has its own. */
  readonly titleId: string;
}

export const BANNER_CONTEXT = new InjectionToken<BannerContext>('BannerContext');
