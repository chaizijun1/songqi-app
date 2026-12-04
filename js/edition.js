// Edition flags are injected by the build/boot, never by user input.
export const IS_PAID = Boolean(window.__SONGQI_PAID__);
export const EDITION_LABEL = IS_PAID ? '专业版' : '体验版';
