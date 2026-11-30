# BrasiliaTwT

Repositório de referência para acompanhar o estado atual de cada objetivo do projeto **BrasiliaTwT** (presente no TikTok, Instagram, Twitter/X).

---

## 📋 Visão Geral dos Objetivos

| Categoria | Status | Progresso |
|-----------|--------|-----------|
| [Requisitos Visuais](./visual-requirements.md) | 🟡 Em andamento | 0/10 |
| [Estratégia](./strategy.md) | 🟡 Em andamento | 0/5 |
| [Tecnologia](./technology.md) | 🟡 Em andamento | 0/5 |
| [Jurídico & Ética](./legal-ethics.md) | ⚪ Não iniciado | 0/3 |
| [Automação](./automacao.md) | 🟡 Em andamento | 0/7 |

---

## 🎯 Próximos Passos Imediatos

1. Definir posicionamento e público-alvo (Estratégia)
2. Esboçar paleta de cores e tipografia (Requisitos Visuais)
3. Configurar contas com 2FA e Drive compartilhado (Tecnologia)

---

## 🌐 Site de Acompanhamento (Punk Edition)

[Abrir o site de acompanhamento](https://hypexxbr.github.io/brasiliaTwT/) (GitHub Pages — servido de `/docs`)

Site brutalista feito na raça — HTML/CSS/JS vanilla, sem build, sem dependências.

### Features
- **Dados em tempo real** — puxa issues direto da API do GitHub
- **Auto-refresh** a cada 5 min (silencioso, só atualiza se mudou)
- **Design system punk** documentado em `.claude/skills/frontend-design.md`
- **Acessibilidade AAA** — contraste, focus visible neon, reduced motion, print styles
- **Tipografia:** Space Grotesk + Anton + JetBrains Mono
- **Paleta:** Void `#040607` / Ghost `#E3D9FC` / Shock `#BF40FA` / Deep `#4928C2` / Darker `#5B2A62`

---

## 🎨 Design System (Punk)

Documentado em **[.claude/skills/frontend-design.md](.claude/skills/frontend-design.md)** — source of truth vivo.

| Decisão | Escolha |
|---------|---------|
| **Display** | `Space Grotesk` 700 / `Anton` 400 (mega) |
| **Mono** | `JetBrains Mono` 400/500 |
| **UI Fallback** | `DM Sans` 400/500 |
| **Espaçamento** | 2, 6, 14, 28, 52, 88, 140px (assimétrico) |
| **Motion** | `cut` (0ms), `snap` (60-120ms), `glitch` (steps), `bounce` (overshoot) |
| **Copy** | Punk/DIY/anti-corporativo — "Feito na raça", "Zero budget", "PRs welcome" |

**Regra:** Não crie `design-tokens.json`, `tailwind.config.js`, `theme.ts`. O `.md` + `style.css` **são** o design system.

---

## 📁 Estrutura do Repositório

```
brasiliaTwT/
├── README.md                 # Este arquivo
├── visual-requirements.md    # Checklist de identidade visual
├── strategy.md               # Checklist de estratégia
├── technology.md             # Checklist de tecnologia
├── legal-ethics.md           # Checklist jurídico e ética
├── automacao.md              # Workflow de automação das redes sociais
├── scripts/
│   └── radar_trends.py       # Gera o radar de trends semanal
├── .github/
│   └── workflows/
│       └── radar-trends.yml  # Action semanal que abre a issue do radar
├── .claude/
│   └── skills/
│       └── frontend-design.md  # Design system punk (source of truth)
├── docs/                     # Site de acompanhamento (punk edition) — GitHub Pages
│   ├── index.html
│   ├── style.css
│   └── app.js
└── assets/                   # Pasta para assets futuros (logos, fontes, etc.)
    └── .gitkeep
```

---

## 📱 Redes Sociais

- **TikTok**: @BrasiliaTwT
- **Instagram**: @BrasiliaTwT
- **Twitter/X**: @BrasiliaTwT

---

## 🔧 Issues no GitHub

28 issues abertas organizadas por 4 labels:
- `categoria:visual` (10) — Deep purple
- `categoria:estrategia` (5) — Shock magenta
- `categoria:tech` (4) — Darker purple
- `categoria:juridico` (9) — Shock magenta (alerta)

Ver todas: https://github.com/hypexxbr/brasiliaTwT/issues

---

*Última atualização: 2026-11-29 — Punk Edition v1.0*
