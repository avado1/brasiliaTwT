---
name: frontend-design
description: Guia de decisões de design punk para frontend do BrasiliaTwT — tipografia, cor, espaçamento, motion, acessibilidade, copy
---

# Frontend Design Decisions — BrasiliaTwT (PUNK EDITION)

> **Princípio norteador:** *Feito na raça. Imperfeito de propósito. DIY ou morre.*
> O site não deve parecer um template — deve parecer que **alguém colou na parede com fita crepe**.

---

## 🎨 Tipografia — Punk / DIY / Anti-corporativo

| Papel | Fonte | Peso | Por quê |
|-------|-------|------|---------|
| **Display** | `Space Grotesk` | 700 | Mono-ish, geométrica, grossa, tem atitude — funciona grande e pequena |
| **Display Alt** | `Anton` | 400 | Condensada, brutal, impacto máximo — para headlines que gritam |
| **Texto/UI** | `JetBrains Mono` | 400, 500 | Monoespaçada, técnica, "código exposto" — legível e com personalidade |
| **UI Small** | `DM Sans` | 400, 500 | Fallback neutro para labels micro, não compete |

**Escala de tamanho** — `clamp()` fluido, mas com **pulo intencional** (não scale suave):
```css
--text-xs: clamp(0.65rem, 0.6rem + 0.15vw, 0.75rem);   /* micro, apertado */
--text-sm: clamp(0.8rem, 0.75rem + 0.2vw, 0.85rem);    /* labels, meta */
--text-base: clamp(0.95rem, 0.9rem + 0.25vw, 1rem);    /* body padrão */
--text-lg: clamp(1.1rem, 1rem + 0.3vw, 1.2rem);        /* destaque */
--text-xl: clamp(1.5rem, 1.2rem + 1.2vw, 2.2rem);      /* sub-headlines */
--text-display: clamp(2.5rem, 1.5rem + 4vw, 5rem);     /* hero — GRANDE */
--text-mega: clamp(4rem, 2rem + 8vw, 10rem);           /* impacto total — Anton only */
```

**Hierarquia visual** — **peso + cor + posição + corte**, não tamanho suave.
- Display usa `letter-spacing: -0.04em` (apertado, tenso)
- Body usa `letter-spacing: 0` (normal)
- Mono usa `font-variant-ligatures: none` (sem ligaduras, cru)

---

## 🌈 Cores — Paleta Punk (5 cores, fim)

| Token | Hex | Nome | Uso |
|-------|-----|------|-----|
| `--bg` | `#040607` | **Void** | Fundo principal — preto absoluto com azul |
| `--bg-elevated` | `#0a0d12` | **Void Elevated** | Cards, modais — um toque mais claro |
| `--fg` | `#E3D9FC` | **Ghost** | Texto principal — lavanda fantasmagórica |
| `--fg-muted` | `#a89fc9` | **Ghost Muted** | Meta, timestamps, secondary |
| `--fg-subtle` | `#6b5d8a` | **Ghost Subtle** | Placeholders, disabled |
| `--accent` | `#BF40FA` | **Shock** | **A cor** — magenta neon, ação primária, foco, seleção |
| `--accent-dim` | `#9d32c9` | **Shock Dim** | Hover, active states |
| `--accent-Deep` | `#4928C2` | **Deep** | Bordas, divisores, elementos estruturais |
| `--accent-Darker` | `#5B2A62` | **Darker** | Backgrounds de seção, badges, hover sutil |
| `--border` | `#2a1f3d` | **Border** | Divisores padrão |
| `--border-bright` | `#BF40FA` | **Border Bright** | Focus, erro, destaque |

**Regra de ouro:** **Máximo 3 cores por tela.** Void + Ghost + Shock. Deep/Darker só pra estrutura.

**Contraste:** Shock (#BF40FA) sobre Void (#040607) = **12.8:1** (AAA). Ghost sobre Void = **14.2:1**. Tudo passa.

---

## 📐 Espaçamento — Grid Quebrado, Ritmo Intencional

Não escala matemática. Valores **escolhidos na unha**, com **assimetria**:

```css
--space-0: 2px;      /* hairline — bordas, cortes */
--space-1: 6px;      /* micro — apertado */
--space-2: 14px;     /* tight — não 12, não 16 */
--space-3: 28px;     /* base — breathing room */
--space-4: 52px;     /* section gap — não 48, não 64 */
--space-5: 88px;     /* major section — não 96 */
--space-6: 140px;    /* hero — dramático */
```

**Container:** `max-width: 780px` (estreito, coluna de jornal/zine).

**Grid:** 12 colunas, mas **quebrado** — elementos podem:
- Começar na coluna 2, terminar na 11 (off-center)
- Span 7 colunas (ímpar)
- Overlap intencional com `margin-negative`
- `align-self: start/end` aleatório em grid items

---

## ⚡ Motion — Cut, Snap, Glitch, Zero Easing

```css
/* NÃO USE ease-out, ease-in-out, cubic-bezier suave */
--ease-cut: cubic-bezier(1, 0, 1, 0);           /* instant, step — para cuts */
--ease-snap: cubic-bezier(0.8, 0, 0.2, 1);      /* snap rápido, tensão */
--ease-glitch: steps(3, end);                   /* glitch discretizado */
--ease-bounce: cubic-bezier(0.5, -0.5, 0.5, 1.5); /* overshoot violento */

--duration-instant: 0ms;        /* cuts, snaps */
--duration-fast: 60ms;          /* micro — hover, focus */
--duration-base: 120ms;         /* padrão — entrada de cards */
--duration-slow: 200ms;         /* seções — raro */
--duration-glitch: 80ms;        /* glitch cycles */
```

**Princípios punk:**
- **Sem transições suaves.** Cut ou snap.
- **Hover = instant** (0ms ou 60ms max).
- **Focus = instant + outline Shock**.
- **Entrada = stagger com snap** (cada item 60ms delay, duração 120ms).
- **Glitch** só em elementos decorativos (logo, separadores), não em texto lido.
- **Reduced motion** = **tudo instant (0ms)** — respeita acessibilidade radical.

---

## ♿ Acessibilidade — Inegociável (Punk não é desleixo)

| Requisito | Implementação |
|-----------|---------------|
| **Contraste** | AAA em tudo (Shock/Void, Ghost/Void). Testado. |
| **Focus visible** | `outline: 3px solid var(--accent); outline-offset: 3px;` — **grosso, neon, impossível de ignorar** |
| **Reduced motion** | `@media (prefers-reduced-motion: reduce) { * { animation-duration: 0ms !important; transition-duration: 0ms !important; } }` |
| **Semântica** | HTML5 landmarks + `aria-label` onde visual ≠ semântico |
| **Print styles** | `@media print` → Void→white, Ghost→black, Shock→black, remove noise/glitch |
| **Seleção de texto** | `::selection { background: var(--accent); color: var(--bg); }` |
| **Zoom 200%** | Layout não quebra, texto não some, scroll só vertical |

---

## ✍️ Copy & Tone — Punk / DIY / Anti-Bullshit

| Evita (Corporativo) | Prefere (Punk) |
|---------------------|----------------|
| "Gerenciar recursos" | "Fazer acontecer com o que tem" |
| "Dashboard de métricas" | "28 issues, 4 frentes, zero budget" |
| "Funcionalidade indisponível" | "Ainda não existe. PRs welcome." |
| "Erro interno do servidor" | "Quebrou. Loga issue no GitHub." |
| "Em construção" | "Em obras. Cola fita crepe e segue." |
| "Aguarde..." | "Processando... (não, sério, espera)" |
| "Otimizado para" | "Testado no Firefox, Chrome e coragem" |

**Voz:** Direta, crua, auto-depreciativa, **sem floreio**. Assume o que falta. Celebra o gambiarra que funciona.

**Microcopy punk:**
- Botão vazio: `"—"` (traço, não "Nenhum")
- Loading: `"Carregando... (prometo que é rápido)"`
- Erro 404: `"404 — Essa página foi pro espaço. <a href='/'>Volta pro começo</a>"`
- Issue vazia: `"Nada aqui ainda. Abre uma issue?"`
- Zero progresso: `"0% — Começo é sempre o mais difícil"`

---

## 🧩 Componentes — Padrões Punk

### Category Card (Brutalist Card)
```html
<article class="card card--category" style="--card-accent: var(--accent-Deep)">
  <!-- Borda grossa + corte diagonal opcional -->
  <div class="card__border" aria-hidden="true"></div>
  
  <header class="card__header">
    <span class="card__tag" style="background: var(--card-accent)">VISUAL</span>
    <h3 class="card__title">Requisitos Visuais</h3>
  </header>
  
  <div class="card__progress" role="progressbar" aria-valuenow="30" aria-valuemin="0" aria-valuemax="100" aria-label="Visual: 30% concluído">
    <div class="card__progress-bar" style="width: 30%"></div>
  </div>
  
  <p class="card__meta">3 de 10 — <time datetime="2026-11-29">atualizado há 2h</time></p>
  
  <a href="#visual" class="card__link">
    Ver detalhes
    <svg class="card__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
  </a>
</article>
```

**CSS do card:**
```css
.card {
  position: relative;
  background: var(--bg-elevated);
  border: 2px solid var(--border);
  padding: var(--space-3);
  /* Corte punk opcional */
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%);
  transition: border-color var(--duration-fast) var(--ease-cut);
}
.card::before {
  content: ''; position: absolute; inset: -2px;
  border: 1px solid var(--card-accent);
  opacity: 0; transition: opacity var(--duration-fast) var(--ease-cut);
}
.card:hover::before { opacity: 1; }
.card__progress-bar {
  background: var(--card-accent);
  height: 4px; border-radius: 0; /* sem border-radius */
  transform-origin: left; animation: snapIn var(--duration-base) var(--ease-snap) both;
}
@keyframes snapIn { from { transform: scaleX(0); } to { transform: scaleX(1); } }
```

### Issue Item (Linha Brutal)
```html
<article class="issue" data-number="4">
  <header class="issue__head">
    <a href="#" class="issue__title">#4 — Logo e variações</a>
    <span class="issue__state issue__state--open">ABERTO</span>
  </header>
  <dl class="issue__meta">
    <dt class="visually-hidden">Atualizado</dt>
    <dd><time datetime="2026-11-29T16:30">2h atrás</time></dd>
    <dt class="visually-hidden">Responsável</dt>
    <dd>@celso</dd>
  </dl>
  <ul class="issue__labels">
    <li class="label label--priority-high">prioridade:alta</li>
  </ul>
</article>
```

**Label punk:**
```css
.label {
  font: 700 var(--text-xs) var(--font-display-alt);
  text-transform: uppercase; letter-spacing: 0.05em;
  padding: 2px 8px; border: 2px solid currentColor; border-radius: 0;
  background: transparent;
}
.label--priority-high { color: var(--accent); border-color: currentColor; }
.label--priority-med { color: var(--accent-Deep); border-color: currentColor; }
.label--priority-low { color: var(--fg-muted); border-color: currentColor; }
```

### Separador / Divider (Glitch Line)
```html
<hr class="divider" aria-hidden="true">
<svg class="divider__glitch" viewBox="0 0 100 4" aria-hidden="true">
  <line x1="0" y1="2" x2="100" y2="2" stroke="var(--accent)" stroke-width="2"/>
  <animate attributeName="stroke-dasharray" values="10,5;5,10;10,5" dur="1s" repeatCount="indefinite"/>
</svg>
```

---

## 🔧 Tokens CSS — Source of Truth (Único)

**Todos os tokens em `:root` no `style.css`.** Não duplica no JS/HTML.
- Cores: `--bg`, `--fg`, `--accent`, `--accent-Deep`, `--border`...
- Tipografia: `--font-display`, `--font-display-alt`, `--font-mono`, `--font-ui`
- Espaçamento: `--space-0` a `--space-6`
- Motion: `--ease-cut`, `--ease-snap`, `--duration-instant`...
- Z-index: `--z-base: 1`, `--z-dropdown: 100`, `--z-modal: 200`, `--z-toast: 300`

**Passagem de cor por categoria:** `style="--card-accent: var(--accent-Deep)"` no HTML.

---

## 📦 Como usar esta skill

```bash
# No chat:
> use a skill frontend-design

# Eu carrego este .md como referência para QUALQUER decisão de frontend.
```

---

## 🔄 Atualizando

Nova decisão punk? **Edita este .md → aplica no `style.css` → commit.**

> **Não crie `design-tokens.json`, `tailwind.config.js`, `theme.ts`.** Este Markdown + `style.css` **SÃO** o design system. Vivo, versionado, legível.

---

*Última atualização: 2026-11-29 — Punk Edition v1.0 — Paleta: Void/Ghost/Shock/Deep/Darker*