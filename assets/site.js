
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

// ---------- Visitor counter ----------
(async function visitorCounter() {
  const output = document.querySelectorAll('[data-visitor-count]');

  if (!output.length) return;

  const workerURL = 'https://jaimin-portfolio-counter.jaiminp1616.workers.dev/';
  const sessionKey = 'portfolio_visitor_counted';

  try {
    // Count this browser session only once
    const alreadyCounted = sessionStorage.getItem(sessionKey);

    const response = await fetch(workerURL, {
      signal: AbortSignal.timeout(10000),
      headers: alreadyCounted
        ? { 'X-Visitor-Counted': 'true' }
        : {}
    });

    if (!response.ok) throw new Error('Counter unavailable');

    const result = await response.json();

    const count =
      result.data?.up_count ??
      result.data?.count ??
      result.data?.value ??
      result.count ??
      result.value;

    if (!Number.isSafeInteger(count) || count < 0) {
      throw new Error('Invalid counter response');
    }

    // Mark session after successful response
    sessionStorage.setItem(sessionKey, 'true');

    output.forEach(el => {
      el.textContent = count.toLocaleString();
    });

  } catch (error) {
    console.error('Visitor counter error:', error);
    output.forEach(el => {
      el.textContent = '—';
    });
  }
})();
