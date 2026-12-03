// Public profile dashboard.
// LeetCode: community-maintained alfa-leetcode-api (primary), LeetCode GraphQL via CORS proxy (backup).
// Codeforces: official Codeforces API.
const LC_HANDLE = 'PATELJAIMIN1616';
const CF_HANDLE = 'pateljaimin1616';

const LC_ALFA_BASE = 'https://alfa-leetcode-api.onrender.com';
const LC_GRAPHQL = 'https://proxy.cors.dev/https://leetcode.com/graphql';

const $ = id => document.getElementById(id);
const number = n => Number.isFinite(Number(n)) ? Number(n).toLocaleString() : '—';
const setText = (id, value) => { const el = $(id); if (el) el.textContent = value; };
const num = v => Number(v) || 0;

// ---------- shared helpers ----------
const levelFor = count =>
  count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 6 ? 3 : 4;

const utcKey = date => date.toISOString().slice(0, 10);

// Everything uses UTC so day keys always match (mixing local setHours with
// toISOString shifts days by one in timezones like IST).
function paintHeatmap({ hostId, monthsId, counts, unit, statusId, days }) {
  const host = $(hostId);
  if (!host) return;
  const end = new Date();
  end.setUTCHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (days - 1));

  const fragment = document.createDocumentFragment();

  let total = 0;
  const labels = [];
  let lastMonth = '';

  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);

    const key = utcKey(d);
    const count = Number(counts.get(key)) || 0;

    total += count;

    const cell = document.createElement('span');
    cell.className = 'heat-cell';
    cell.dataset.level = String(levelFor(count));
    cell.title = `${key}: ${count} ${unit}`;

    fragment.appendChild(cell);

    const month = d.toLocaleString('en', {
      month: 'short',
      timeZone: 'UTC'
    });

    if (month !== lastMonth) {
      labels.push(month);
      lastMonth = month;
    }
  }

  host.replaceChildren(fragment);

  const months = $(monthsId);

  if (months) {
    const monthFragment = document.createDocumentFragment();

    labels.slice(-13).forEach(month => {
      const span = document.createElement('span');
      span.textContent = month;
      monthFragment.appendChild(span);
    });

    months.replaceChildren(monthFragment);
  }

  setText(statusId, `${number(total)} ${unit} in the displayed 12-month window.`);
}
function renderDifficulty(id, barId, value, total) {
  setText(id, number(value));
  const bar = $(barId);
  if (bar) bar.style.width = `${total > 0 ? Math.min(100, value / total * 100) : 0}%`;
}

async function fetchJSON(url, options = {}, timeoutMs = 20000) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).host}`);
  return res.json();
}

// ---------- LeetCode ----------
function renderLeetCodeHeatmap(calendarData) {
  const host = $('lcHeatmap');
  if (!host) return;

  const showMessage = msg => {
    host.replaceChildren();
    setText('lcActivityStatus', msg);
  };
  let calendar;
  try {
    calendar = typeof calendarData === 'string' ? JSON.parse(calendarData) : calendarData;
  } catch {
    showMessage('Activity data unavailable.');
    return;
  }
  if (!calendar || typeof calendar !== 'object') {
    showMessage('No submission activity available.');
    return;
  }

  const counts = new Map();
  Object.entries(calendar).forEach(([timestamp, count]) => {
    const key = utcKey(new Date(Number(timestamp) * 1000));
    counts.set(key, (counts.get(key) || 0) + num(count));
  });

  paintHeatmap({
    hostId: 'lcHeatmap', monthsId: 'lcHeatMonths', statusId: 'lcActivityStatus',
    counts, unit: 'submissions', days: 365
  });
}

// Both sources are normalised to:
// { solved, total, easy, medium, hard, ranking, rating, calendar }
async function lcFromAlfa() {
  const u = encodeURIComponent(LC_HANDLE);
  // Free hosting can cold-start slowly, so allow a long timeout.
  const [profileRes, contestRes] = await Promise.allSettled([
    fetchJSON(`${LC_ALFA_BASE}/userProfile/${u}`, {}, 50000),
    fetchJSON(`${LC_ALFA_BASE}/userContestRankingInfo/${u}`, {}, 50000)
  ]);
  if (profileRes.status !== 'fulfilled') throw profileRes.reason;

  const p = profileRes.value;
  if (p.totalSolved == null) {
    throw new Error(p.errors?.[0]?.message || p.error || 'Unexpected LeetCode profile response');
  }
  const contest = contestRes.status === 'fulfilled'
    ? (contestRes.value?.data?.userContestRanking ?? contestRes.value?.userContestRanking ?? null)
    : null;

  return {
    solved: num(p.totalSolved),
    total: num(p.totalQuestions),
    easy: num(p.easySolved),
    medium: num(p.mediumSolved),
    hard: num(p.hardSolved),
    ranking: p.ranking,
    rating: contest?.rating ?? null,
    calendar: p.submissionCalendar ?? null
  };
}

const LC_QUERY = `
  query profile($username: String!) {
    matchedUser(username: $username) {
      profile { ranking }
      submissionCalendar
      submitStats { acSubmissionNum { difficulty count } }
    }
    userContestRanking(username: $username) { rating }
    allQuestionsCount { difficulty count }
  }
`;

async function lcFromGraphQL() {
  const result = await fetchJSON(LC_GRAPHQL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: LC_QUERY, variables: { username: LC_HANDLE } })
  });
  const d = result.data;
  if (!d?.matchedUser) throw new Error(result.errors?.[0]?.message || 'LeetCode profile not found');

  const count = (arr, difficulty) => num(arr.find(x => x.difficulty === difficulty)?.count);
  const solved = d.matchedUser.submitStats.acSubmissionNum;
  return {
    solved: count(solved, 'All'),
    total: count(d.allQuestionsCount, 'All'),
    easy: count(solved, 'Easy'),
    medium: count(solved, 'Medium'),
    hard: count(solved, 'Hard'),
    ranking: d.matchedUser.profile?.ranking,
    rating: d.userContestRanking?.rating ?? null,
    calendar: d.matchedUser.submissionCalendar ?? null
  };
}

function renderLeetCode(s) {
  setText('lcSolved', number(s.solved));
  setText('lcSolvedText', number(s.solved));
  setText('lcTotal', number(s.total));

  const ring = $('lcRing');
  if (ring) ring.style.setProperty('--progress', s.total ? Math.min(100, s.solved / s.total * 100) : 0);

  setText('lcRank', number(s.ranking));
  setText('lcRating', s.rating != null ? Math.round(s.rating).toString() : 'Not rated');

  renderDifficulty('lcEasy', 'lcEasyBar', s.easy, s.solved);
  renderDifficulty('lcMedium', 'lcMediumBar', s.medium, s.solved);
  renderDifficulty('lcHard', 'lcHardBar', s.hard, s.solved);

  renderLeetCodeHeatmap(s.calendar);
}

async function loadLeetCode() {
  const status = $('lcStatus');
  const cacheKey = `leetcode_v3_${LC_HANDLE}`;
  const CACHE_TIME = 30 * 60 * 1000;

  // Remove entries written by earlier versions of this script.
  try {
    localStorage.removeItem(`leetcode_${LC_HANDLE}`);
    localStorage.removeItem(`leetcode_v2_${LC_HANDLE}`);
  } catch { /* ignore */ }

  let cached = null;
  try { cached = JSON.parse(localStorage.getItem(cacheKey)); } catch { cached = null; }
  if (cached && !cached.data?.calendar) cached = null;

  try {
    if (cached && Date.now() - cached.savedAt < CACHE_TIME) {
      renderLeetCode(cached.data);
      if (status) status.textContent = 'Statistics loaded from 30-minute cache.';
      return;
    }

    if (status) status.textContent = 'Loading LeetCode statistics (the free API can take up to a minute to wake up)...';

    let stats;
    const errors = [];
    for (const source of [lcFromAlfa, lcFromGraphQL]) {
      try { stats = await source(); break; }
      catch (e) { console.error(`LeetCode source ${source.name} failed:`, e); errors.push(e.message); }
    }
    if (!stats) throw new Error(errors.join(' | '));

    renderLeetCode(stats);
    try { localStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), data: stats })); } catch { /* ignore */ }
    if (status) status.textContent = 'Live LeetCode statistics loaded successfully.';
  } catch (error) {
    console.error('LeetCode load failed:', error);
    if (cached) {
      try {
        renderLeetCode(cached.data);
        if (status) status.textContent = 'Showing previously cached statistics. Live refresh failed.';
        return;
      } catch (e) { console.error('Cached render failed:', e); }
    }
    if (status) status.textContent = `LeetCode unavailable: ${error.message}`;
    const heat = $('lcHeatmap');
    if (heat) heat.replaceChildren();
    setText('lcActivityStatus', 'LeetCode activity unavailable right now.');
  }
}

// ---------- Codeforces ----------
function cfRank(rating) {
  if (rating >= 3000) return 'Legendary Grandmaster';
  if (rating >= 2600) return 'International Grandmaster';
  if (rating >= 2400) return 'Grandmaster';
  if (rating >= 2300) return 'International Master';
  if (rating >= 2100) return 'Master';
  if (rating >= 1900) return 'Candidate Master';
  if (rating >= 1600) return 'Expert';
  if (rating >= 1400) return 'Specialist';
  if (rating >= 1200) return 'Pupil';
  return 'Newbie';
}

function drawRatingChart(history) {
  const host = $('cfChart');
  if (!host) return;

  if (!Array.isArray(history) || !history.length) {
    const placeholder = document.createElement('div');
    placeholder.className = 'chart-placeholder';
    placeholder.textContent = 'No contest history available yet.';
    host.replaceChildren(placeholder);
    return;
  }

  const values = history
    .map(x => Number(x.newRating))
    .filter(Number.isFinite);

  if (!values.length) {
    host.replaceChildren();
    return;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(1, max - min);

  const w = 620, h = 145, pad = 12;

  const pts = values.map((v, i) =>
    `${pad + (values.length === 1 ? 0 :
      i / (values.length - 1) * (w - pad * 2))},${
      h - pad - (v - min) / range * (h - pad * 2)
    }`
  ).join(' ');

  const svgNS = 'http://www.w3.org/2000/svg';

  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Codeforces rating history chart');

  const polyline = document.createElementNS(svgNS, 'polyline');
  polyline.setAttribute('points', pts);
  polyline.setAttribute('fill', 'none');
  polyline.setAttribute('stroke', '#78aaff');
  polyline.setAttribute('stroke-width', '3');
  polyline.setAttribute('stroke-linecap', 'round');
  polyline.setAttribute('stroke-linejoin', 'round');

  svg.appendChild(polyline);
  host.replaceChildren(svg);
}

function renderHeatmap(submissions) {
  const counts = new Map();
  submissions.forEach(s => {
    if (s.verdict === 'OK') {
      const key = utcKey(new Date(s.creationTimeSeconds * 1000));
      counts.set(key, (counts.get(key) || 0) + 1);
    }
  });
  paintHeatmap({
    hostId: 'cfHeatmap', monthsId: 'heatMonths', statusId: 'activityStatus',
    counts, unit: 'accepted submissions', days: 364
  });
}

async function loadCodeforces() {
  const status = $('cfStatus');
  try {
    const base = 'https://codeforces.com/api';
    const [userRes, ratingRes, subRes] = await Promise.all([
      fetch(`${base}/user.info?handles=${encodeURIComponent(CF_HANDLE)}`),
      fetch(`${base}/user.rating?handle=${encodeURIComponent(CF_HANDLE)}`),
      fetch(`${base}/user.status?handle=${encodeURIComponent(CF_HANDLE)}&from=1&count=10000`)
    ]);
    if (!userRes.ok || !ratingRes.ok || !subRes.ok) throw new Error('Codeforces API unavailable');

    const [userData, ratingData, subData] = await Promise.all([
      userRes.json(), ratingRes.json(), subRes.json()
    ]);
    if (userData.status !== 'OK' || ratingData.status !== 'OK' || subData.status !== 'OK') {
      throw new Error('Codeforces profile could not be retrieved');
    }

    const user = userData.result[0], history = ratingData.result, submissions = subData.result;
    const unrated = user.rating == null;
    const rating = Number(user.rating ?? 0), maxRating = Number(user.maxRating ?? 0);

    setText('cfRating', unrated ? 'Unrated' : number(rating));
    setText('cfMaxRating', user.maxRating == null ? '—' : number(maxRating));

    const rank = user.rank || (unrated ? 'Unrated' : cfRank(rating));
    setText('cfRank', rank.charAt(0).toUpperCase() + rank.slice(1));

    const milestone =
      unrated ? 'Compete in a rated contest to get a rating' :
      rating < 1200 ? 'Next milestone: Pupil · 1200' :
      rating < 1400 ? 'Next milestone: Specialist · 1400' :
      rating < 1600 ? 'Next milestone: Expert · 1600' :
      rating < 1900 ? 'Next milestone: Candidate Master · 1900' :
      rating < 2100 ? 'Next milestone: Master · 2100' :
      'Keep climbing — next rank milestone ahead';
    setText('cfMilestone', milestone);

    const solved = new Set(
      submissions
        .filter(s => s.verdict === 'OK' && s.problem)
        .map(s => `${s.problem.contestId}-${s.problem.index}`)
    );
    setText('cfSolved', number(solved.size));
    setText('cfContests', `${number(history.length)} contests`);

    drawRatingChart(history);
    renderHeatmap(submissions);

    if (status) {
      status.textContent = `Live profile data loaded. Solved count is based on the latest 10,000 submissions returned by the public API.${user.maxRank ? ` Best rank: ${user.maxRank}.` : ''}`;
    }
  } catch (err) {
    console.error('Codeforces API error:', err);
    if (status) status.textContent = 'Could not load Codeforces data. The official API may be temporarily unavailable or blocked by your browser.';
    setText('cfRank', 'Unavailable');
    const chart = $('cfChart');
    if (chart) {
      const placeholder = document.createElement('div');
      placeholder.className = 'chart-placeholder';
      placeholder.textContent = 'Rating history unavailable.';
      chart.replaceChildren(placeholder);
    }
    setText('activityStatus', 'Submission activity unavailable.');
  }
}

// ---------- refresh ----------
async function refreshProfiles() {
  setText('lastUpdated', 'Refreshing public profile data…');
  await Promise.allSettled([loadLeetCode(), loadCodeforces()]);
  const now = new Date();
  setText('checkedAt', now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  setText('lastUpdated', `Last refreshed ${now.toLocaleString()}`);
}

$('refreshProfiles')?.addEventListener('click', refreshProfiles);
refreshProfiles();
