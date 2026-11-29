/**
 * BrasiliaTwT — Progress Tracker (Punk Edition)
 * Busca issues do GitHub e renderiza progresso por categoria
 * Sem build, sem dependências, vanilla JS
 */

// ==========================================================================
// Configuração
// ==========================================================================
const CONFIG = {
  owner: 'hypexxbr',
  repo: 'brasiliaTwT',
  perPage: 100,
  apiBase: 'https://api.github.com'
};

// Mapeamento: label da categoria -> { id, título, cor (token CSS), ícone SVG }
const CATEGORIES = {
  'categoria:visual': {
    id: 'visual',
    title: 'Requisitos Visuais',
    // Usa --accent-deep (#4928C2) — Deep purple
    accent: 'var(--accent-deep)',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="0"/><path d="M8 21h8"/><path d="M12 17v4"/></svg>`
  },
  'categoria:estrategia': {
    id: 'estrategia',
    title: 'Estratégia',
    // Usa --accent (#BF40FA) — Shock magenta
    accent: 'var(--accent)',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>`
  },
  'categoria:tech': {
    id: 'tech',
    title: 'Tecnologia',
    // Usa --accent-darker (#5B2A62) — Darker purple
    accent: 'var(--accent-darker)',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="0"/><path d="M8 21h8"/><path d="M12 17v4"/><path d="M2 9h20"/><path d="M2 15h20"/></svg>`
  },
  'categoria:juridico': {
    id: 'juridico',
    title: 'Jurídico & Ética',
    // Usa --border-bright (--accent) — Shock magenta para alerta
    accent: 'var(--border-bright)',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`
  }
};

// Ordem de exibição
const CATEGORY_ORDER = ['categoria:visual', 'categoria:estrategia', 'categoria:tech', 'categoria:juridico'];

// ==========================================================================
// Estado
// ==========================================================================
let allIssues = [];
let lastUpdated = null;

// ==========================================================================
// Utilitários
// ==========================================================================
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatRelativeTime(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now - d;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'agora';
  if (diffMins < 60) return `${diffMins}min`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return formatDate(dateStr);
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, c => ({ '&': '&', '<': '<', '>': '>', '"': '"', "'": ''' })[c]);
}

// ==========================================================================
// Fetch GitHub Issues
// ==========================================================================
async function fetchAllIssues() {
  const url = `${CONFIG.apiBase}/repos/${CONFIG.owner}/${CONFIG.repo}/issues?state=all&per_page=${CONFIG.perPage}&sort=created&direction=asc`;
  const res = await fetch(url, {
    headers: { Accept: 'application/vnd.github.v3+json' }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`GitHub API ${res.status}: ${err.message || 'Erro desconhecido'}`);
  }

  const data = await res.json();
  return data.filter(item => !item.pull_request && item.labels.some(l => CATEGORIES[l.name]));
}

// ==========================================================================
// Render — Overview Cards (Brutalist)
// ==========================================================================
function renderOverview() {
  const grid = $('#categories-grid');
  if (!grid) return;

  const cardsHtml = CATEGORY_ORDER.map(catKey => {
    const cat = CATEGORIES[catKey];
    const catIssues = allIssues.filter(issue => issue.labels.some(l => l.name === catKey));
    const total = catIssues.length;
    const done = catIssues.filter(i => i.state === 'closed').length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    // Passa a cor via CSS custom property --card-accent
    const style = `--card-accent: ${cat.accent};`;

    return `
      <article class="category-card" style="${style}" data-category="${cat.id}">
        <header class="category-card-header">
          <span class="category-card-tag">${cat.title.toUpperCase()}</span>
          <h3 class="category-card-title">${escapeHtml(cat.title)}</h3>
        </header>
        <div class="category-card-progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${cat.title}: ${pct}% concluído">
          <div class="progress-bar"><div class="progress-fill" style="width: ${pct}%"></div></div>
          <span class="progress-text">${pct}%</span>
        </div>
        <p class="category-card-meta">${done} de ${total} — <time datetime="${new Date().toISOString().split('T')[0]}">${formatRelativeTime(lastUpdated || new Date().toISOString())}</time></p>
        <a href="#${cat.id}" class="category-card-link">
          Ver detalhes
          <svg class="card__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
        </a>
      </article>
    `;
  }).join('');

  grid.innerHTML = cardsHtml;
  animateProgressBars();
}

function animateProgressBars() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target.querySelector('.progress-fill');
        if (fill) {
          const width = fill.style.width;
          fill.style.width = '0%';
          requestAnimationFrame(() => { fill.style.width = width; });
        }
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  $$('.category-card').forEach(card => observer.observe(card));
}

// ==========================================================================
// Render — Issues por categoria (Linha Brutal)
// ==========================================================================
function renderCategoryIssues(categoryKey) {
  const cat = CATEGORIES[categoryKey];
  const container = $(`#issues-${cat.id}`);
  if (!container) return;

  const catIssues = allIssues.filter(issue => issue.labels.some(l => l.name === categoryKey));

  if (catIssues.length === 0) {
    container.innerHTML = '<div class="empty-state">Nenhuma issue nesta categoria ainda.</div>';
    return;
  }

  const html = catIssues.map(issue => {
    const stateClass = issue.state === 'closed' ? 'closed' : 'open';
    const stateLabel = issue.state === 'closed' ? 'FECHADO' : 'ABERTO';
    const labelsHtml = issue.labels
      .filter(l => l.name !== categoryKey)
      .map(l => `<span class="issue-label" style="border-color: #${l.color}; color: #${l.color}">${escapeHtml(l.name).toUpperCase()}</span>`)
      .join('');

    const assignees = issue.assignees?.map(a => a.login).join(', ') || '—';
    const updated = formatRelativeTime(issue.updated_at);

    return `
      <article class="issue-item" style="--issue-accent: ${cat.accent};" data-number="${issue.number}">
        <header class="issue-item-header">
          <h4 class="issue-item-title"><a href="${issue.html_url}" target="_blank" rel="noopener">#${issue.number} — ${escapeHtml(issue.title)}</a></h4>
          <span class="issue-item-state issue-item-state--${stateClass}">${stateLabel}</span>
        </header>
        <dl class="issue-item-meta">
          <dt class="visually-hidden">Atualizado</dt>
          <dd><time datetime="${issue.updated_at}">${updated}</time></dd>
          <dt class="visually-hidden">Responsável</dt>
          <dd>${escapeHtml(assignees)}</dd>
        </dl>
        ${labelsHtml ? `<ul class="issue-item-labels">${labelsHtml}</ul>` : ''}
      </article>
    `;
  }).join('');

  container.innerHTML = html;
}

function renderAllCategories() {
  CATEGORY_ORDER.forEach(key => renderCategoryIssues(key));
}

// ==========================================================================
// Atualizar timestamp no header
// ==========================================================================
function updateLastUpdated() {
  const el = $('#last-updated');
  if (!el || !lastUpdated) return;
  el.innerHTML = `Última sync: <strong>${formatRelativeTime(lastUpdated)}</strong> (${formatDate(lastUpdated)})`;
}

// ==========================================================================
// Commit hash no footer
// ==========================================================================
function setCommitHash() {
  const el = $('#commit-hash');
  if (!el) return;
  const meta = document.querySelector('meta[name="commit-hash"]');
  el.textContent = meta ? meta.content : '—';
}

// ==========================================================================
// Error handling UI
// ==========================================================================
function showError(message) {
  $$('.issues-list').forEach(c => c.innerHTML = `<div class="error-state">${escapeHtml(message)}</div>`);
  $('#categories-grid').innerHTML = `<div class="error-state" style="grid-column: 1/-1; text-align:center; padding:${CONFIG.space || '2rem'}">${escapeHtml(message)}</div>`;
  const heroMeta = $('#last-updated');
  if (heroMeta) heroMeta.innerHTML = `<span style="color: var(--accent)">${escapeHtml(message)}</span>`;
}

// ==========================================================================
// Init
// ==========================================================================
async function init() {
  try {
    $$('.issues-list').forEach(c => c.innerHTML = '<div class="loading-state">Carregando do GitHub...</div>');

    allIssues = await fetchAllIssues();
    lastUpdated = new Date().toISOString();

    renderOverview();
    renderAllCategories();
    updateLastUpdated();
    setCommitHash();

    // Auto-refresh a cada 5 min
    setInterval(async () => {
      try {
        const fresh = await fetchAllIssues();
        if (fresh.length !== allIssues.length || fresh.some((f, i) => f.state !== allIssues[i]?.state || f.title !== allIssues[i]?.title)) {
          allIssues = fresh;
          lastUpdated = new Date().toISOString();
          renderOverview();
          renderAllCategories();
          updateLastUpdated();
        }
      } catch (e) {
        console.warn('Auto-refresh falhou:', e);
      }
    }, 5 * 60 * 1000);

  } catch (err) {
    console.error('Erro ao carregar:', err);
    showError(`Falha ao carregar do GitHub: ${err.message}. Repo público? Token configurado?`);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

window.BrasiliaTwT = { allIssues: () => allIssues, refresh: init };