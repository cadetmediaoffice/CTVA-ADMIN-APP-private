// Website on/off switch. Controlled from the admin page. This is a cover screen, not a lock.
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbxfTkqqjtjXLXekfT-fODrdU-F3SzroDSCogLnOcICh1ImtKeLKFJK7Xb6f2K4jsQ0/exec';
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var preview = get('ctva_preview') === '1';
  var cover = null;
  function show(closed, message) {
    if (!closed) { if (cover) cover.remove(); cover = null; return; }
    if (!cover) { cover = document.createElement('div'); document.documentElement.appendChild(cover); }
    cover.style.cssText = preview
      ? 'position:fixed;left:0;right:0;bottom:0;z-index:2147483647;background:#b00020;color:#fff;text-align:center;padding:8px;font:700 13px Arial,sans-serif;'
      : 'position:fixed;inset:0;z-index:2147483647;background:#06173a;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font:700 20px/1.6 Arial,sans-serif;';
    cover.textContent = preview ? 'PREVIEW: the public cannot see this website right now.'
      : (message || 'We are updating the website. Please check back shortly. Voting continues on *920*5#.');
  }
  if (get('ctva_closed') === '1') show(true);
  function check() {
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'getSiteStatus' }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.status !== 'ok') return;
        try { localStorage.setItem('ctva_closed', d.open ? '0' : '1'); } catch (e) {}
        show(!d.open, d.message);
      }).catch(function () {});
  }
  check(); setInterval(check, 60000);
})();

// Private view of judges' scores: only in the tab opened from the admin page.
(function () {
  var pw = null;
  try { pw = sessionStorage.getItem('ctva_pw'); } catch (e) {}
  if (!pw) return;
  var real = window.fetch;
  window.fetch = function (url, opts) {
    try {
      var b = JSON.parse(opts.body);
      if (b.action === 'getRecords' || b.action === 'getMyResult') {
        b.password = pw;
        opts = Object.assign({}, opts, { body: JSON.stringify(b) });
      }
    } catch (e) {}
    return real.call(window, url, opts);
  };
  var bar = document.createElement('div');
  bar.textContent = 'PRIVATE VIEW: you can see judges’ scores. Close this tab when done.';
  bar.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:2147483646;background:#0a7a3d;color:#fff;text-align:center;padding:6px;font:700 12px Arial,sans-serif;';
  document.documentElement.appendChild(bar);
})();
