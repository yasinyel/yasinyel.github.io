// Yasin Yel — dark home page. App data comes from apps.js (APPS, DAY).
// ROOT points to the site root, so the same file works from a sub-folder while testing.
const R = typeof ROOT === 'string' ? ROOT : '';
const asset = p => (!p || /^(https?:|mailto:|\/)/.test(p)) ? p : R + p;

const PLATFORM_LABEL = { web: 'Web', desktop: 'Masaüstü', mobile: 'Mobil' };
const PLATFORM_ICON = { web: 'fa-globe', desktop: 'fa-desktop', mobile: 'fa-mobile-screen' };
const byId = Object.fromEntries(APPS.map(a => [a.id, a]));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// App Store links (apps.js only has some of them)
const STORE = {
  takip: 'https://apps.apple.com/tr/app/id6760719492',
  teneffus: 'https://apps.apple.com/tr/app/id6826138263',
  peregrin: 'https://apps.apple.com/tr/app/id6827336335'
};
const storeLink = app => app.appStore || STORE[app.id] || null;

// Order of the "App Store'da yayında" section: mobile first, then Mac, then upcoming
const MOBILE_ORDER = ['takip', 'peregrin', 'teneffus', 'kozu', 'footnote', 'crown'];

// ===== HERO NUMBERS (kept in sync with the list) =====
const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
setText('statLive', APPS.filter(a => a.status === 'active').length);
setText('statSchool', APPS.filter(a => a.category === 'Okul yönetimi').length);
setText('statStore', APPS.filter(a => a.status === 'active' && storeLink(a)).length);

// ===== VISUALS =====
function visual(app) {
  if (app.phones) {
    return `<div class="card-vis" style="--c:${app.color}"><div class="duo">${app.phones.map(src => `<img src="${asset(src)}" alt="" loading="lazy">`).join('')}</div></div>`;
  }
  if (app.image) {
    return `<div class="card-vis" style="--c:${app.color}"><img src="${asset(app.image)}" alt="" loading="lazy"></div>`;
  }
  return `<div class="card-vis" style="--c:${app.color}"></div>`;
}

function status(app) {
  return app.status === 'active' ? '<span class="live">Yayında</span>' : '<span class="soon-t">Yakında</span>';
}

// ===== MOBILE APPS =====
const mobileRow = document.getElementById('mobileRow');
mobileRow.innerHTML = MOBILE_ORDER.map(id => byId[id]).filter(Boolean).map(app => {
  const vis = app.phones
    ? `<div class="mcard-vis">${app.phones.map(src => `<div class="mph"><img src="${asset(src)}" alt="" loading="lazy"></div>`).join('')}</div>`
    : `<div class="mcard-vis wide"><img class="shot" src="${asset(app.image)}" alt="" loading="lazy"></div>`;
  const where = app.status !== 'active' ? '<span class="tag soon">Yakında</span>'
    : app.platform === 'desktop' ? '<span class="tag store"><i class="fab fa-apple"></i> Mac · iPhone · iPad</span>'
    : '<span class="tag store"><i class="fab fa-apple"></i> App Store</span>';
  return `
    <button class="mcard reveal" data-id="${app.id}" style="--c:${app.color}">
      ${vis}
      <div class="mcard-body">
        ${app.appIcon ? `<img class="ic" src="${asset(app.appIcon)}" alt="">` : `<span class="ic" style="display:grid;place-items:center;background:${app.color};color:#fff;font-size:22px"><i class="fas ${app.icon}"></i></span>`}
        <div>
          <h3>${esc(app.name)}</h3>
          <p>${esc(app.tagline.replace(/ — yakında$/, ''))}</p>
          <div class="meta">${where}<span class="tag">${esc(app.category)}</span>${app.video ? '<span class="tag video"><i class="fas fa-play"></i> Video</span>' : ''}</div>
        </div>
      </div>
    </button>`;
}).join('');

// ===== ALL PRODUCTS =====
const grid = document.getElementById('appGrid');
grid.innerHTML = APPS.map(app => `
  <button class="card reveal" data-id="${app.id}" data-platform="${app.platform}" style="--c:${app.color}">
    ${visual(app)}
    <div class="card-body">
      <div class="card-meta"><span><i class="fas ${PLATFORM_ICON[app.platform]}"></i>${PLATFORM_LABEL[app.platform]} · ${esc(app.category)}</span>${status(app)}</div>
      <h3>${esc(app.name)}</h3>
      <p>${esc(app.tagline)}</p>
      <span class="more">${app.video ? 'Videoyu izleyin <i class="fas fa-play"></i>' : 'Ayrıntılar <i class="fas fa-arrow-right"></i>'}</span>
    </div>
  </button>`).join('');

document.getElementById('filters').addEventListener('click', e => {
  const btn = e.target.closest('.filter');
  if (!btn) return;
  document.querySelectorAll('.filter').forEach(b => {
    const on = b === btn;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
  });
  const f = btn.dataset.filter;
  grid.querySelectorAll('.card').forEach(card => { card.hidden = f !== 'all' && card.dataset.platform !== f; });
});

// ===== A DAY AT SCHOOL =====
const timeline = document.getElementById('timeline');
timeline.innerHTML = DAY.map(step => {
  const app = byId[step.app];
  return `
    <li class="reveal" style="--c:${app.color}">
      <time>${step.time}</time>
      <button class="tl-card" data-id="${app.id}">
        <span class="tl-shot"><img src="${asset(app.image)}" alt="" loading="lazy"></span>
        <strong>${esc(app.name)}</strong>
        <span>${esc(step.text)}</span>
      </button>
    </li>`;
}).join('');

// ===== DIALOG =====
const dialog = document.getElementById('appDialog');
const dialogBody = document.getElementById('dialogBody');

function openApp(id) {
  const app = byId[id];
  if (!app) return;
  const actions = [];
  const store = storeLink(app);
  if (store) actions.push(`<a class="btn p" href="${store}" target="_blank" rel="noopener"><i class="fab fa-apple"></i> App Store'da açın</a>`);
  if (app.link) actions.push(`<a class="btn ${store ? 'g' : 'p'}" href="${asset(app.link)}" target="_blank" rel="noopener">${esc(app.linkText || 'Uygulamayı açın')} <i class="fas fa-arrow-up-right-from-square"></i></a>`);
  if (!actions.length) actions.push(`<span class="btn static"><i class="fas ${PLATFORM_ICON[app.platform]}"></i> ${esc(app.linkLabel || PLATFORM_LABEL[app.platform])}</span>`);

  dialogBody.innerHTML = `
    ${app.video
      ? `<div class="dlg-video"><video src="${asset(app.video)}" controls preload="metadata" playsinline aria-label="${esc(app.name)} tanıtım videosu"></video><button class="video-cover" type="button"><i class="fas fa-play"></i> Tanıtım videosunu izleyin</button></div>`
      : `<div class="dlg-vis">${visual(app)}</div>`}
    <div class="dlg-content">
      <div class="card-meta"><span><i class="fas ${PLATFORM_ICON[app.platform]}"></i>${PLATFORM_LABEL[app.platform]} · ${esc(app.category)}</span>${status(app)}</div>
      <h3>${esc(app.name)}</h3>
      <p class="dlg-tag">${esc(app.tagline)}</p>
      <p>${esc(app.description)}</p>
      ${app.features.length ? `<h4>Özellikler</h4><ul class="flist">${app.features.map(f => `<li><i class="fas fa-check"></i>${esc(f)}</li>`).join('')}</ul>` : ''}
      ${app.tech.length ? `<h4>Teknolojiler</h4><div class="trow">${app.tech.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
      <div class="dlg-actions">${actions.join('')}</div>
    </div>`;
  const video = dialogBody.querySelector('video');
  const cover = dialogBody.querySelector('.video-cover');
  if (video && cover) {
    cover.addEventListener('click', () => video.play().catch(() => {}));
    video.addEventListener('play', () => { cover.hidden = true; });
  }
  dialog.showModal();
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-id]');
  if (el && !dialog.contains(el)) openApp(el.dataset.id);
});
document.getElementById('dialogClose').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => dialogBody.querySelectorAll('video').forEach(v => v.pause()));

// ===== TOP BAR + MOBILE MENU =====
const topbar = document.getElementById('topbar');
const onScroll = () => topbar.classList.toggle('scrolled', scrollY > 10);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const nav = document.getElementById('nav');
const menuBtn = document.getElementById('menuBtn');
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});
nav.addEventListener('click', e => {
  if (e.target.tagName === 'A') { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }
});

// ===== REVEAL ON SCROLL =====
document.querySelectorAll('.sec-head, .svc, .featured > *, .about > *, .contact').forEach(el => el.classList.add('reveal'));
const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

setText('year', new Date().getFullYear());
