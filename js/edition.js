// Edition flags are injected by the build/boot, never by user input.
export const IS_PAID = Boolean(window.__SONGQI_PAID__);
export const IS_FLAGSHIP = Boolean(window.__SONGQI_PLAN__ === 'flagship');
export const EDITION_LABEL = IS_FLAGSHIP ? '旗舰版' : IS_PAID ? '专业版' : '免费版';
export const PRO_URL = window.__SONGQI_PRO_URL__ || '/pro/?preview=1';
