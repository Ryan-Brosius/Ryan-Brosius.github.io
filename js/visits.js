/* Small site-wide visit count for the footer.
   One anonymous +1 per browser per day for the whole site (not per page), using the
   same counter backend as the web games (https://ryanbrosius.com/webgames/site-config.js).
   Nothing personal is sent or stored: just a +1 on the counter "site-visits". */
(() => {
    'use strict';
    const out = document.getElementById('site-visits');
    if (!out) return;
    const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    const b = (window.SITE_CONFIG && window.SITE_CONFIG.statsBackend) || null;
    const fail = () => { out.textContent = 'visits: —'; };
    if (!b || !b.base) return fail();
    const key = 'site-visits';
    const url = (op) => b.type === 'worker'
        ? `${b.base.replace(/\/$/, '')}/${op}/${key}`
        : `${b.base.replace(/\/$/, '')}/${op}/${encodeURIComponent(b.namespace + (local ? '-dev' : ''))}/${key}`;
    const d = new Date();
    const today = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    let fresh = false;
    try { fresh = localStorage.getItem('site-visit-day') !== today; if (fresh) localStorage.setItem('site-visit-day', today); } catch { /* storage off */ }
    const op = fresh ? 'hit' : 'get';
    fetch(url(op), { method: op === 'hit' && b.type === 'worker' ? 'POST' : 'GET', cache: 'no-store' })
        .then((r) => (r.status === 404 ? { value: 0 } : r.ok ? r.json() : Promise.reject()))
        .then((j) => { const n = j.value || 0; out.textContent = `${n.toLocaleString()} visit${n === 1 ? '' : 's'} so far`; })
        .catch(fail);
})();
