const REPOSITORY = "hypexxbr/brasiliaTwT";
const REFRESH_INTERVAL = 5 * 60 * 1000;
const CATEGORIES = [
  {
    id: "visual",
    label: "categoria:visual",
    name: "Requisitos visuais",
    shortName: "VISUAL",
    accent: "var(--accent-deep)",
  },
  {
    id: "estrategia",
    label: "categoria:estrategia",
    name: "Estratégia",
    shortName: "ESTRATÉGIA",
    accent: "var(--accent)",
  },
  {
    id: "tech",
    label: "categoria:tech",
    name: "Tecnologia",
    shortName: "TECH",
    accent: "var(--accent-darker)",
  },
  {
    id: "juridico",
    label: "categoria:juridico",
    name: "Jurídico & ética",
    shortName: "JURÍDICO",
    accent: "var(--accent)",
  },
];

const elements = {
  categoryGrid: document.querySelector("#category-grid"),
  closedCount: document.querySelector("#closed-count"),
  connectionStatus: document.querySelector("#connection-status"),
  issueCountLabel: document.querySelector("#issue-count-label"),
  issueGroups: document.querySelector("#issue-groups"),
  issueSearch: document.querySelector("#issue-search"),
  openCount: document.querySelector("#open-count"),
  overallPercent: document.querySelector("#overall-percent"),
  overallProgress: document.querySelector("#overall-progress"),
  overallSummary: document.querySelector("#overall-summary"),
  totalCount: document.querySelector("#total-count"),
};

let allIssues = [];
let lastSnapshot = "";
let hasLoaded = false;
let isFetching = false;

function getCategory(issue) {
  const labels = issue.labels.map((label) => label.name.toLowerCase());
  return CATEGORIES.find((category) => labels.includes(category.label));
}

async function fetchIssues() {
  const issues = [];
  let page = 1;

  while (true) {
    const url = new URL(`https://api.github.com/repos/${REPOSITORY}/issues`);
    url.searchParams.set("state", "all");
    url.searchParams.set("per_page", "100");
    url.searchParams.set("page", String(page));

    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    if (!response.ok) {
      if (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0") {
        throw new Error("Limite temporário da API do GitHub. Tenta de novo daqui a pouco.");
      }
      throw new Error(`O GitHub respondeu com erro ${response.status}.`);
    }

    const batch = await response.json();
    issues.push(
      ...batch.filter(
        (item) =>
          !item.pull_request &&
          // Issues do radar de trends são relatórios semanais, não tarefas do projeto.
          !item.labels.some((label) => label.name.toLowerCase() === "radar-trends"),
      ),
    );

    if (batch.length < 100) {
      break;
    }
    page += 1;
  }

  return issues;
}

function setProgress(element, percent, label) {
  element.setAttribute("aria-valuenow", String(percent));
  if (label) {
    element.setAttribute("aria-label", label);
  }
  element.querySelector(".progress-fill").style.width = `${percent}%`;
}

function createCategoryCard(category, issues) {
  const closed = issues.filter((issue) => issue.state === "closed").length;
  const percent = issues.length ? Math.round((closed / issues.length) * 100) : 0;
  const card = document.createElement("article");
  card.className = "category-card";
  card.style.setProperty("--card-accent", category.accent);

  const top = document.createElement("div");
  top.className = "category-card__top";

  const heading = document.createElement("div");
  const tag = document.createElement("p");
  tag.className = "category-card__tag";
  tag.textContent = category.shortName;
  const title = document.createElement("h3");
  title.textContent = category.name;
  heading.append(tag, title);

  const percentage = document.createElement("span");
  percentage.className = "category-card__percent";
  percentage.textContent = `${percent}%`;
  top.append(heading, percentage);

  const progress = document.createElement("div");
  progress.className = "progress-track";
  progress.setAttribute("role", "progressbar");
  progress.setAttribute("aria-valuemin", "0");
  progress.setAttribute("aria-valuemax", "100");
  progress.setAttribute("aria-valuenow", String(percent));
  progress.setAttribute("aria-label", `${category.name}: ${percent}% concluído`);
  const fill = document.createElement("span");
  fill.className = "progress-fill";
  fill.style.width = `${percent}%`;
  progress.append(fill);

  const meta = document.createElement("p");
  meta.className = "category-card__meta";
  const completed = document.createElement("span");
  completed.textContent = `${closed} de ${issues.length} concluídas`;
  const remaining = document.createElement("span");
  remaining.textContent = `${issues.length - closed} abertas`;
  meta.append(completed, remaining);

  const link = document.createElement("a");
  link.className = "category-card__link";
  link.href = `#grupo-${category.id}`;
  link.textContent = "Ver issues ↓";

  card.append(top, progress, meta, link);
  return card;
}

function formatRelativeDate(dateString) {
  const ageInSeconds = Math.max(0, (Date.now() - new Date(dateString).getTime()) / 1000);
  const units = [
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
  ];
  const formatter = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });

  for (const [unit, secondsPerUnit] of units) {
    if (ageInSeconds >= secondsPerUnit) {
      const value = Math.floor(ageInSeconds / secondsPerUnit);
      return formatter.format(-value, unit);
    }
  }
  return "agora";
}

function createIssueRow(issue) {
  const row = document.createElement("article");
  row.className = "issue-row";
  row.dataset.searchText = [
    issue.title,
    ...issue.labels.map((label) => label.name),
  ].join(" ").toLocaleLowerCase("pt-BR");

  const title = document.createElement("a");
  title.className = "issue-row__title";
  title.href = issue.html_url;
  title.target = "_blank";
  title.rel = "noreferrer";
  const number = document.createElement("span");
  number.textContent = `#${issue.number}`;
  title.append(number, document.createTextNode(issue.title));

  const state = document.createElement("span");
  state.className = `issue-row__state${issue.state === "closed" ? " issue-row__state--closed" : ""}`;
  state.textContent = issue.state === "closed" ? "FECHADA" : "ABERTA";

  const meta = document.createElement("div");
  meta.className = "issue-row__meta";
  const updated = document.createElement("time");
  updated.dateTime = issue.updated_at;
  updated.textContent = `atualizada ${formatRelativeDate(issue.updated_at)}`;
  meta.append(updated);

  for (const label of issue.labels) {
    const chip = document.createElement("span");
    chip.className = "issue-label";
    chip.textContent = label.name;
    meta.append(chip);
  }

  if (issue.assignee) {
    const assignee = document.createElement("span");
    assignee.textContent = `@${issue.assignee.login}`;
    meta.append(assignee);
  }

  row.append(title, state, meta);
  return row;
}

function createIssueGroup(category, issues) {
  const section = document.createElement("section");
  section.className = "issue-group";
  section.id = `grupo-${category.id}`;
  section.setAttribute("aria-labelledby", `grupo-titulo-${category.id}`);

  const heading = document.createElement("div");
  heading.className = "issue-group__heading";
  const title = document.createElement("h3");
  title.id = `grupo-titulo-${category.id}`;
  title.textContent = category.name;
  const count = document.createElement("span");
  count.textContent = `${issues.length} ${issues.length === 1 ? "issue" : "issues"}`;
  heading.append(title, count);

  const list = document.createElement("div");
  list.className = "issue-list";
  list.dataset.categoryId = category.id;
  const sortedIssues = [...issues].sort((a, b) => {
    if (a.state !== b.state) {
      return a.state === "open" ? -1 : 1;
    }
    return b.number - a.number;
  });

  if (sortedIssues.length) {
    for (const issue of sortedIssues) {
      list.append(createIssueRow(issue));
    }
  } else {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Nada aqui ainda. Abre uma issue!";
    list.append(empty);
  }

  section.append(heading, list);
  return section;
}

function render(issues) {
  allIssues = issues;
  const closed = issues.filter((issue) => issue.state === "closed").length;
  const open = issues.length - closed;
  const percent = issues.length ? Math.round((closed / issues.length) * 100) : 0;

  elements.overallPercent.replaceChildren(
    document.createTextNode(String(percent)),
    Object.assign(document.createElement("span"), { textContent: "%" }),
  );
  elements.openCount.textContent = String(open);
  elements.closedCount.textContent = String(closed);
  elements.totalCount.textContent = String(issues.length);
  elements.overallSummary.textContent =
    `${closed} de ${issues.length} issues fechadas · ` +
    `${open} ${open === 1 ? "aberta" : "abertas"} na fila`;
  setProgress(elements.overallProgress, percent, `Progresso total do projeto: ${percent}%`);

  const groupedIssues = new Map(
    CATEGORIES.map((category) => [
      category.id,
      issues.filter((issue) => getCategory(issue)?.id === category.id),
    ]),
  );
  const cards = CATEGORIES.map((category) =>
    createCategoryCard(category, groupedIssues.get(category.id)),
  );
  elements.categoryGrid.replaceChildren(...cards);

  const issueGroups = CATEGORIES.map((category) =>
    createIssueGroup(category, groupedIssues.get(category.id)),
  );
  const uncategorized = issues.filter((issue) => !getCategory(issue));
  if (uncategorized.length) {
    issueGroups.push(
      createIssueGroup(
        { id: "sem-categoria", name: "Sem categoria" },
        uncategorized,
      ),
    );
  }
  elements.issueGroups.replaceChildren(...issueGroups);
  filterIssues();
}

function filterIssues() {
  const query = elements.issueSearch.value.trim().toLocaleLowerCase("pt-BR");
  const rows = [...elements.issueGroups.querySelectorAll(".issue-row")];
  let visibleCount = 0;

  for (const row of rows) {
    const matches = !query || row.dataset.searchText.includes(query);
    row.hidden = !matches;
    if (matches) {
      visibleCount += 1;
    }
  }

  for (const group of elements.issueGroups.querySelectorAll(".issue-group")) {
    const visibleRows = group.querySelectorAll(".issue-row:not([hidden])").length;
    const hasIssues = group.querySelector(".issue-row") !== null;
    group.hidden = hasIssues && visibleRows === 0;
    if (!hasIssues && query) {
      group.hidden = true;
    }
  }

  elements.issueCountLabel.textContent = query
    ? `${visibleCount} de ${rows.length} issues`
    : `${allIssues.length} issues no repositório`;
  const empty = elements.issueGroups.querySelector(".filter-empty");
  if (visibleCount === 0 && query) {
    if (!empty) {
      const message = document.createElement("p");
      message.className = "empty-state filter-empty";
      message.textContent = "Nada encontrado. Tenta outro termo.";
      elements.issueGroups.append(message);
    }
  } else {
    empty?.remove();
  }
}

async function refreshIssues() {
  if (isFetching) {
    return;
  }
  isFetching = true;
  elements.connectionStatus.dataset.state = "loading";
  elements.connectionStatus.textContent = hasLoaded
    ? "Atualizando dados do GitHub..."
    : "Conectando ao GitHub...";

  try {
    const issues = await fetchIssues();
    const snapshot = JSON.stringify(
      issues.map(({ number, state, title, updated_at, labels, assignee }) => ({
        number,
        state,
        title,
        updated_at,
        labels: labels.map((label) => label.name),
        assignee: assignee?.login ?? null,
      })),
    );

    if (!hasLoaded || snapshot !== lastSnapshot) {
      render(issues);
      lastSnapshot = snapshot;
    }

    hasLoaded = true;
    elements.connectionStatus.dataset.state = "success";
    elements.connectionStatus.textContent =
      `Conectado · atualizado ${new Intl.DateTimeFormat("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date())}`;
  } catch (error) {
    elements.connectionStatus.dataset.state = "error";
    elements.connectionStatus.textContent = hasLoaded
      ? `Não deu pra atualizar; mostrando os últimos dados. ${error.message}`
      : `${error.message} As issues continuam disponíveis no GitHub.`;

    if (!hasLoaded) {
      elements.categoryGrid.replaceChildren();
      elements.issueGroups.replaceChildren();
      const message = document.createElement("p");
      message.className = "empty-state";
      message.textContent = "Quebrou por aqui. Abre as issues direto no GitHub e tenta recarregar a página.";
      elements.issueGroups.append(message);
      elements.issueCountLabel.textContent = "Dados indisponíveis";
    }
  } finally {
    isFetching = false;
  }
}

elements.issueSearch.addEventListener("input", filterIssues);
refreshIssues();
window.setInterval(refreshIssues, REFRESH_INTERVAL);
