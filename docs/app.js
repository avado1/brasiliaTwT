/**
 * BRASILIA TWT — GLITCH ZINE TRACKER
 * Vanilla JS, no build, no deps
 */

const CONFIG = {
  owner: 'hypexxbr',
  repo: 'brasiliaTwT',
  perPage: 100,
  apiBase: 'https://api.github.com'
};

const CATS = {
  'categoria:visual': { id: 'visual', title: 'VISUAL', accent: 'var(--accent-deep)' },
  'categoria:estrategia': { id: 'estrategia', title: 'ESTRATEGIA', accent: 'var(--accent)' },
  'categoria:tech': { id: 'tech', title: 'TECH', accent: 'var(--accent-darker)' },
  'categoria:juridico': { id: 'juridico', title: 'JURIDICO', accent: 'var(--warn)' }
};

const ORDER = ['categoria:visual', 'categoria:estrategia', 'categoria:tech', 'categoria:juridico'];

let issues = [];
let lastSync = null;

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function fmtDate(d) {
  const dt = new Date(d);
  return dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function fmtRel(d) {
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d_ = Math.floor(diff / 86400000);
  if (m < 1) return 'agora';
  if (m < 60) return `${m}min`;
  if (h < 24) return `${h}h`;
  if (d_ < 7) return `${d_}d`;
  return fmtDate(d);
}

function esc(s) {
  return s.replace(/[&<>"']/g, c => ({'&':'&','<':'<','>':'>','"':'"',"'":'''}[c]));
}

async function fetchIssues() {
  const url = `${CONFIG.apiBase}/repos/${CONFIG.owner}/${CONFIG.repo}/issues?state=all&per_page=${CONFIG.perPage}&sort=created&direction=asc`;
  const res = await fetch(url, { headers: { Accept: 'application/vnd.github.v3+json' } });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(`GitHub API ${res.status}: ${e.message || 'Erro'}`);
  }
  const data = await res.json();
  return data.filter(i => !i.pull_request && i.labels.some(l => CATS[l.name]));
}

function renderOverview() {
  ORDER.forEach(key => {
    const cat = CATS[key];
    const catIssues = issues.filter(i => i.labels.some(l => l.name === key));
    const total = catIssues.length;
    const done = catIssues.filter(i => i.state === 'closed').length;
    const el = $(`#count-${cat.id}`);
    if (el) el.textContent = total;
    const countEl = $(`#${cat.id}-count`);
    if (countEl) countEl.textContent = `${done}/${total}`;
  });
}

function renderCat(key) {
  const cat = CATS[key];
  const wrap = $(`#issues-${cat.id}`);
  if (!wrap) return;

  const catIssues = issues.filter(i => i.labels.some(l => l.name === key));

  if (!catIssues.length) {
    wrap.innerHTML = '<div class="empty-state glitch mono" data-t="VAZIO">NENHUMA ISSUE</div>';
    return;
  }

  wrap.innerHTML = catIssues.map(issue => {
    const state = issue.state === 'closed' ? 'closed' : 'open';
    const stateLabel = state === 'closed' ? 'FECHADO' : 'ABERTO';
    const labels = issue.labels
      .filter(l => l.name !== key)
      .map(l => `<span class="issue-label" style="border-color:#${l.color};color:#${l.color}">${esc(l.name).toUpperCase()}</span>`)
      .join('');
    const assignees = issue.assignees?.map(a => a.login).join(', ') || '—';
    const updated = fmtRel(issue.updated_at);

    return `
      <article class="issue-item" style="--cat-accent: ${cat.accent};" data-num="${issue.number}">
        <header class="issue-item-header">
          <h3 class="issue-item-title"><a href="${issue.html_url}" target="_blank" rel="noopener">#${issue.number} — ${esc(issue.title)}</a></h3>
          <span class="issue-state ${state}">${stateLabel}</span>
        </header>
        <div class="issue-meta">
          <time datetime="${issue.updated_at}">${updated}</time>
          <span class="sep">|</span>
          <span>${esc(assignees)}</span>
        </div>
        ${labels ? `<div class="issue-labels">${labels}</div>` : ''}
      </article>
    `;
  }).join('');
}

function renderAll() {
  ORDER.forEach(renderCat);
}

function updateStatus() {
  const st = $('#status');
  const sy = $('#sync');
  if (st) st.textContent = 'ONLINE';
  if (sy) sy.textContent = lastSync ? fmtRel(lastSync) : '—';
}

async function init() {
  $$('.issues').forEach(w => w.innerHTML = '<div class="loading glitch mono" data-t="CARREGANDO">CARREGANDO</div>');

  try {
    issues = await fetchIssues();
    lastSync = new Date().toISOString();
    renderOverview();
    renderAll();
    updateStatus();
  } catch (e) {
    console.error(e);
    $$('.issues').forEach(w => w.innerHTML = `<div class="error-state glitch mono" data-t="ERRO">FALHA: ${esc(e.message)}</div>`);
    const st = $('#status');
    if (st) st.textContent = 'ERRO';
  }

  setInterval(async () => {
    try {
      const fresh = await fetchIssues();
      const changed = fresh.length !== issues.length || fresh.some((f, i) => f.state !== issues[i]?.state || f.title !== issues[i]?.title);
      if (changed) {
        issues = fresh;
        lastSync = new Date().toISOString();
        renderOverview();
        renderAll();
        updateStatus();
      }
    } catch (e) {
      console.warn('refresh failed', e);
    }
  }, 5 * 60 * 1000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

window.BrasiliaTwT = { refresh: init, getIssues: () => issues };