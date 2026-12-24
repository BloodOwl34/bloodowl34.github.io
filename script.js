const account = "BloodOwl34";
const websiteRepository = "bloodowl34.github.io";
const fallbackRepositories = [
  {
    name: "Github",
    description: null,
    html_url: "https://github.com/BloodOwl34/Github",
    language: null,
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2018-07-23T17:13:30Z"
  }
];

const grid = document.querySelector("#repo-grid");
const search = document.querySelector("#repo-search");
const status = document.querySelector("#repo-status");
const statusLabel = document.querySelector("#repo-status-label");
const emptyState = document.querySelector("#empty-state");
const languageColors = {
  JavaScript: "#d8c85b",
  TypeScript: "#628bd3",
  HTML: "#df835d",
  CSS: "#8c75d8",
  Python: "#72a2c9",
  Java: "#c96e58",
  "C++": "#ae70c4",
  Go: "#63a5aa",
  Rust: "#c48663"
};
let repositories = fallbackRepositories;

function formatUpdated(dateString) {
  if (!dateString) return "Дата неизвестна";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Дата неизвестна";
  return "Обновлён " + new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function makeCard(repository) {
  const article = document.createElement("article");
  article.className = "repo-card";

  const head = document.createElement("div");
  head.className = "repo-card-head";
  const icon = document.createElement("span");
  icon.className = "repo-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "⌘";
  const type = document.createElement("span");
  type.className = "repo-type";
  type.textContent = repository.fork ? "Форк" : (repository.archived ? "Архив" : "Репозиторий");
  head.append(icon, type);

  const title = document.createElement("h3");
  const link = document.createElement("a");
  link.href = repository.html_url;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.append(document.createTextNode(repository.name + " "));
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  link.append(arrow);
  title.append(link);

  const description = document.createElement("p");
  description.className = "repo-description";
  description.textContent = repository.description || "Описание для этого репозитория пока не добавлено.";

  const meta = document.createElement("div");
  meta.className = "repo-meta";
  const language = document.createElement("span");
  language.className = "repo-language";
  const dot = document.createElement("i");
  dot.className = "language-dot";
  dot.style.backgroundColor = languageColors[repository.language] || "#a178c9";
  language.append(dot, document.createTextNode(repository.language || "Разное"));
  const stars = document.createElement("span");
  stars.className = "repo-stars";
  stars.textContent = "✦ " + (repository.stargazers_count || 0);
  const updated = document.createElement("span");
  updated.className = "repo-updated";
  updated.textContent = formatUpdated(repository.updated_at);
  meta.append(language, stars, updated);

  article.append(head, title, description, meta);
  return article;
}

function renderRepositories() {
  const query = search.value.trim().toLocaleLowerCase("ru");
  const visible = repositories.filter(function (repository) {
    const haystack = [repository.name, repository.description, repository.language].filter(Boolean).join(" ").toLocaleLowerCase("ru");
    return haystack.includes(query);
  });

  grid.replaceChildren();
  visible.forEach(function (repository) { grid.append(makeCard(repository)); });
  emptyState.hidden = visible.length > 0;
  grid.setAttribute("aria-busy", "false");
  document.querySelector("#repo-count").textContent = String(repositories.length);
  document.querySelector("#star-count").textContent = String(repositories.reduce(function (sum, repository) { return sum + (repository.stargazers_count || 0); }, 0));
  document.querySelector("#repo-footnote").textContent = repositories.length + (repositories.length === 1 ? " публичный репозиторий" : " публичных репозитория") + " · данные с GitHub";
}

function setStatus(message, offline) {
  status.classList.toggle("is-offline", Boolean(offline));
  statusLabel.textContent = message;
}

search.addEventListener("input", renderRepositories);
document.addEventListener("keydown", function (event) {
  if (event.key === "/" && document.activeElement !== search && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    search.focus();
  }
  if (event.key === "Escape" && document.activeElement === search) {
    search.value = "";
    renderRepositories();
    search.blur();
  }
});
document.querySelector("#year").textContent = String(new Date().getFullYear());
renderRepositories();

const syncController = new AbortController();
const syncTimeout = setTimeout(function () { syncController.abort(); }, 8000);
fetch("https://api.github.com/users/" + account + "/repos?per_page=100&sort=updated", {
  headers: { Accept: "application/vnd.github+json" },
  signal: syncController.signal
})
  .then(function (response) {
    if (!response.ok) throw new Error("GitHub API response " + response.status);
    return response.json();
  })
  .then(function (data) {
    repositories = data
      .filter(function (repository) { return repository.name.toLowerCase() !== websiteRepository; })
      .sort(function (a, b) { return new Date(b.updated_at) - new Date(a.updated_at); });
    setStatus("Список обновлён", false);
    renderRepositories();
  })
  .catch(function () {
    setStatus("Показаны сохранённые репозитории", true);
    renderRepositories();
  })
  .finally(function () {
    clearTimeout(syncTimeout);
  });
