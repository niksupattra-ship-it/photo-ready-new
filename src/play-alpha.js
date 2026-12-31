export const PLAY_ALPHA_PATH = '/android-alpha/';

export const isPlayAlpha = (pathname = globalThis.location?.pathname) =>
  pathname === PLAY_ALPHA_PATH || pathname === '/android-alpha';
