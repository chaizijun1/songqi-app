import { store } from './store.js';
import { APP_VERSION } from './version.js';
import { IS_PAID, IS_FLAGSHIP, PRO_URL } from './edition.js';
import { icon, logoMark } from './icons.js';
import { toast } from './ui.js';
import { setSoundEnabled } from './audio.js';
import { mountHome } from './views/home.js';
import { mountAssess } from './views/assess.js';
import { mountReport } from './views/report.js';
import { mountPractice } from './views/practice.js';
import { mountBlow } from './views/blow.js';
import { mountPair } from './views/pair.js';
import { mountWords } from './views/words.js';
import { mountEar } from './views/ear.js';
import { mountProgress } from './views/progress.js';
import { mountSettings } from './views/settings.js';
import { mountChallenge } from './views/challenge.js';
import { mountClinical } from './views/clinical.js';

const routes = [
  { path: '/', mount: mountHome, nav: 'home' },
  { path: '/assess', mount: mountAssess, nav: 'assess' },
  { path: '/report', mount: mountReport, nav: 'assess' },
  { path: '/practice', mount: mountPractice, nav: 'practice' },
  { path: '/practice/blow', mount: mountBlow, nav: 'practice' },
  { path: '/practice/pair', mount: mountPair, nav: 'practice' },
  { path: '/practice/words', mount: mountWords, nav: 'practice' },
  { path: '/practice/ear', mount: mountEar, nav: 'practice' },
  { path: '/practice/challenge', mount: mountChallenge, nav: 'practice' },
  { path: '/progress', mount: mountProgress, nav: 'progress' },
  { path: '/settings', mount: mountSettings, nav: 'settings' },
  { path: '/clinical', mount: mountClinical, nav: 'clinical' },
];

const navigation = [
  { id: 'home', href: '#/', label: '首页', icon: 'home' },
  { id: 'assess', href: '#/assess', label: '测评', icon: 'mic' },
  { id: 'practice', href: '#/practice', label: '练习', icon: 'sparkles' },
  { id: 'progress', href: '#/progress', label: '成长', icon: 'chart' },
  ...(IS_FLAGSHIP ? [{ id: 'clinical', href: '#/clinical', label: '临床', icon: 'heart' }] : []),
];

let cleanup = null;
let currentPath = '/';

function shell() {
  const app = document.getElementById('app');
  app.innerHTML = '<header class="site-header">' +
    '<a class="brand" href="#/" aria-label="风声小站首页">' + logoMark(42) +
    '<span class="brand-text"><strong>风声小站</strong><small>' + (IS_FLAGSHIP ? '临床协作' : '送气音练习室') + '</small></span></a>' +
    '<nav class="main-nav" aria-label="主导航">' +
    navigation.map((item) => '<a data-nav="' + item.id + '" href="' + item.href + '">' + icon(item.icon, 19) + '<span>' + item.label + '</span></a>').join('') +
    '</nav>' +
    '<div class="header-tools">' +
    '<span class="star-counter" data-point-counter title="练习和进步积分">' + icon('award', 17) + '<strong>0</strong><em>积分</em></span>' +
    '<a class="pricing-link" href="/pricing.html">套餐</a>' +
    '<a class="icon-button" href="#/settings" aria-label="设置" title="设置">' + icon('settings', 21) + '</a>' +
    (IS_PAID ? '<a class="pro-link" data-switch-free href="/" title="切换到免费版">免费版</a>' : '<a class="btn btn-small btn-primary pro-link" href="' + PRO_URL + '" title="了解专业版">专业版</a>') +
    '</div>' +
    '</header>' +
    '<main id="view" class="view" tabindex="-1"></main>' +
    '<footer class="site-footer">' +
    '<span>风声小站 v' + APP_VERSION + ' · 给孩子的普通话送气音练习</span>' +
    '<span class="footer-note">声音只在你的设备上分析，我们不上传、不保存录音。</span>' +
    '</footer>' +
    '<nav class="tabbar" aria-label="手机导航">' +
    navigation.map((item) => '<a data-tab="' + item.id + '" href="' + item.href + '">' + icon(item.icon, 23) + '<span>' + item.label + '</span></a>').join('') +
    '</nav>' +
    '<div id="toast-region" class="toast-region" role="status" aria-live="polite"></div>';
  app.querySelector('[data-switch-free]')?.addEventListener('click', (event) => {
    event.preventDefault();
    localStorage.setItem('songqi-edition-preference', 'free');
    window.location.href = '/';
  });
}

function maybeShowSetup() {
  if (store.state.setupCompleted) return;
  showSetup();
}

function showSetup() {
  document.querySelector('.setup-overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.className = 'setup-overlay';
  overlay.innerHTML = '<section class="setup-card" role="dialog" aria-modal="true" aria-labelledby="setup-title">' +
    '<span class="kicker">第一次使用 · 家长设置</span>' +
    '<h2 id="setup-title">先为孩子定一条有效练习线</h2>' +
    '<p>只有达到这条线的练习才计入有效练习和积分。刚开始可以低一点，后面再提高。</p>' +
    '<div class="setup-choices">' +
    [
      [60, '刚接触', '先建立信心'],
      [70, '能完成', '简单练习'],
      [80, '多数稳定', '可以开始'],
      [85, '推荐起点', '大多数孩子'],
      [90, '要求较高', '接近熟练'],
    ].map(([value, title, note]) => '<button type="button" class="setup-choice' + (value === 85 ? ' is-active' : '') + '" data-setup-value="' + value + '"><b>' + value + ' 分</b><span>' + title + '</span><small>' + note + '</small></button>').join('') +
    '</div>' +
    '<label class="setup-pin"><span>家长密码（可选，4–6 位数字）</span><input data-setup-pin type="password" inputmode="numeric" maxlength="6" placeholder="不填也可以，之后在设置里补设"></label>' +
    '<p class="setup-error" data-setup-error></p>' +
    '<button class="btn btn-primary btn-large" data-setup-start>保存并开始</button>' +
    '<p class="setup-hint">以后可以在设置中修改分数线；设置家长密码后，孩子不能直接改。</p>' +
    '</section>';
  document.body.appendChild(overlay);
  let selected = 85;
  overlay.querySelectorAll('[data-setup-value]').forEach((button) => {
    button.addEventListener('click', () => {
      selected = Number(button.dataset.setupValue);
      overlay.querySelectorAll('[data-setup-value]').forEach((item) => item.classList.toggle('is-active', item === button));
    });
  });
  overlay.querySelector('[data-setup-start]')?.addEventListener('click', async () => {
    const pin = overlay.querySelector('[data-setup-pin]')?.value?.trim() || '';
    const error = overlay.querySelector('[data-setup-error]');
    try {
      await store.completeSetup({ threshold: selected, pin });
      overlay.remove();
      toast('有效练习线已设为 ' + selected + ' 分');
    } catch (err) {
      if (error) error.textContent = err.message || '保存失败';
    }
  });
  overlay.querySelector('[data-setup-pin]')?.focus();
}

function refreshChrome() {
  const count = store.state.points || 0;
  document.querySelectorAll('[data-point-counter] strong').forEach((node) => {
    node.textContent = String(count);
  });
  document.querySelectorAll('[data-nav],[data-tab]').forEach((link) => {
    const activeId = link.dataset.nav || link.dataset.tab;
    const active = activeId === currentRoute?.nav || (currentPath.startsWith('/practice') && activeId === 'practice');
    link.classList.toggle('is-active', Boolean(active));
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

let currentRoute = null;

function parseRoute() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const path = pathPart.startsWith('/') ? pathPart : '/' + pathPart;
  const query = new URLSearchParams(queryPart || '');
  const route = routes.find((item) => item.path === path) || { path, mount: notFound, nav: '' };
  return { path, query, route };
}

async function render() {
  const { path, query, route } = parseRoute();
  currentPath = path;
  currentRoute = route;
  if (typeof cleanup === 'function') {
    try {
      cleanup();
    } catch {}
  }
  cleanup = null;
  const view = document.getElementById('view');
  if (!view) return;
  document.body.classList.remove('focus-mode');
  view.innerHTML = '';
  view.scrollTop = 0;
  window.scrollTo({ top: 0, behavior: 'auto' });
  refreshChrome();
  const ctx = {
    store,
    query,
    path,
    navigate(href) {
      if (href.startsWith('#')) window.location.hash = href.slice(1);
      else window.location.hash = href;
    },
    toast,
    refreshChrome,
  };
  try {
    const result = await route.mount(view, ctx);
    if (typeof result === 'function') cleanup = result;
    view.classList.add('view-enter');
    window.setTimeout(() => view.classList.remove('view-enter'), 600);
    document.title = view.querySelector('[data-page-title]')?.getAttribute('data-page-title') || ((view.querySelector('h1')?.textContent || '风声小站') + ' · 风声小站');
  } catch (error) {
    console.error(error);
    view.innerHTML = '<section class="card error-card"><h1>页面打了个小喷嚏</h1><p>' + (error?.message || '出了点问题') + '</p><a class="btn btn-primary" href="#/">回到首页</a></section>';
  }
  refreshChrome();
}

function notFound(view) {
  view.innerHTML = '<section class="card error-card"><div class="empty-orbit">' + icon('wind', 34) + '</div><h1>这阵风还没吹到这里</h1><p>页面找不到了，回到首页重新出发吧。</p><a class="btn btn-primary" href="#/">回到首页</a></section>';
}

let started = false;
function init() {
  if (started) return;
  started = true;
  store.load();
  navigator.storage?.persist?.().catch(() => {});
  window.addEventListener('pagehide', () => store.save());
  setSoundEnabled(store.state.settings?.soundEffects !== false);
  document.documentElement.dataset.reduceMotion = store.state.settings?.reduceMotion ? 'true' : 'false';
  shell();
  refreshChrome();
  render();
  maybeShowSetup();
}

window.addEventListener('hashchange', render);
window.addEventListener('songqi:open-setup', showSetup);
window.addEventListener('songqi:points', (event) => {
  refreshChrome();
  const award = event.detail;
  if (!award) return;
  if (award.applied > 0) {
    toast('+' + award.applied + ' 积分 · ' + (award.reason || '练习完成'), { duration: 3200 });
    celebrateAward(award);
  } else if (award.applied < 0) {
    toast(award.applied + ' 积分 · ' + (award.reason || ''), { duration: 3600, type: 'warn' });
  } else if (award.kind === 'assessment' && award.first) {
    toast('基线已建立；从下一次进步开始计积分', { duration: 3200 });
  }
});
function celebrateAward(award) {
  if (!award || !(award.applied > 0)) return;
  const previous = document.querySelector('.reward-burst');
  if (previous) previous.remove();
  const el = document.createElement('div');
  el.className = 'reward-burst';
  el.setAttribute('aria-hidden', 'true');
  const confetti = Array.from({ length: 14 }, (_, index) => '<i style="--i:' + index + '"></i>').join('');
  el.innerHTML = '<div class="reward-card"><div class="reward-confetti">' + confetti + '</div><div class="reward-mascot">🎉</div><strong>做得真棒！</strong><p>+' + award.applied + ' 积分</p></div>';
  document.body.appendChild(el);
  window.setTimeout(() => el.classList.add('is-show'), 20);
  window.setTimeout(() => { el.classList.remove('is-show'); window.setTimeout(() => el.remove(), 300); }, 1900);
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
