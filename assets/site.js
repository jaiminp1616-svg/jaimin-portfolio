
// Shared site behavior: intro loader, mobile menu and visitor count.

// ---------- Intro loader ----------
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader')?.classList.add('done');
  }, 450);
});

// ---------- Mobile navigation ----------
const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');

if (menuBtn && navLinks) {
  menuBtn.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

// ---------- Dynamic copyright year ----------
document.querySelectorAll('[data-year]').forEach(el => {
  el.textContent = new Date().getFullYear();
});

// ---------- Visitor counter ----------
(async function visitorCounter() {
  const output = document.querySelectorAll('[data-visitor-count]');

  if (!output.length) return;

  const namespace = 'jaimin-portfolio-CHANGE-ME';
  const key = 'total-visitors';

  if (namespace.includes('CHANGE-ME')) {
    output.forEach(el => el.textContent = 'SETUP');
    return;
  }

  try {
    const url =
      `https://api.counterapi.dev/v1/${encodeURIComponent(namespace)}/${encodeURIComponent(key)}/up`;

    const response = await fetch(url, {
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) throw new Error('Counter unavailable');

    const data = await response.json();
    const count = data.count ?? data.value;

    if (!Number.isSafeInteger(count) || count < 0) {
      throw new Error('Unexpected counter response');
    }

    output.forEach(el => {
      el.textContent = count.toLocaleString();
    });

  } catch {
    output.forEach(el => {
      el.textContent = '—';
    });
  }
})();
