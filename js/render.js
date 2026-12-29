const listView = document.getElementById("list-view");
const postView = document.getElementById("post-view");
const posts = document.getElementById("blog-posts");
const categories = document.getElementById("categories");
const pagination = document.getElementById("pagination");
const input = document.getElementById("search-input");
const pageSize = 10;
let routeVersion = 0;

function navigate(params = {}) {
  const target = new URL(pageBase);
  Object.entries(params).forEach(([key, value]) => {
    if (value) target.searchParams.set(key, value);
  });
  history.pushState({}, "", target);
  renderRoute();
  window.scrollTo({ top: 0, behavior: "auto" });
}

function makeLink(label, className, href, onClick) {
  const link = document.createElement("a");
  link.textContent = label;
  link.className = className;
  link.href = href;
  if (onClick) link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onClick();
  });
  return link;
}

function showMessage(container, message) {
  const paragraph = document.createElement("p");
  paragraph.className = "status-message";
  paragraph.textContent = message;
  container.replaceChildren(paragraph);
}

function createCard(post) {
  const info = extractFileInfo(post.name);
  const row = document.createElement("article");
  row.className = "post-row";
  const body = document.createElement("div");
  body.className = "post-summary";

  const meta = document.createElement("div");
  meta.className = "post-meta";
  if (info.category) {
    const target = new URL(pageBase);
    target.searchParams.set("category", info.category);
    meta.append(makeLink(info.category, "tag", target, () => navigate({ category: info.category })));
  }
  const date = document.createElement("time");
  date.dateTime = info.date.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
  date.textContent = formatDate(info.date);
  meta.append(date);
  const title = document.createElement("h2");
  title.append(makeLink(info.title, "post-link", postURL(post.name), () => navigate({ post: post.name })));
  body.append(meta, title);
  if (info.description) {
    const description = document.createElement("p");
    description.className = "post-description";
    description.textContent = info.description;
    body.append(description);
  }
  row.append(body);

  if (info.thumbnail) {
    const thumbnail = makeLink("", "post-thumbnail", postURL(post.name), () => navigate({ post: post.name }));
    thumbnail.setAttribute("aria-label", info.title);
    const image = document.createElement("img");
    image.src = info.thumbnail;
    image.alt = "";
    image.loading = "lazy";
    image.addEventListener("error", () => thumbnail.remove());
    thumbnail.append(image);
    row.append(thumbnail);
  }
  return row;
}

function renderCategories(active, keyword) {
  const counts = new Map();
  blogList.forEach(post => {
    const category = extractFileInfo(post.name).category;
    if (category) counts.set(category, (counts.get(category) || 0) + 1);
  });
  categories.replaceChildren();
  const items = [["", "전체", blogList.length], ...Array.from(counts).sort(([a],[b]) => a.localeCompare(b)).map(([name, count]) => [name, name, count])];
  items.forEach(([value, name, count]) => {
    const target = new URL(pageBase);
    if (value) target.searchParams.set("category", value);
    if (keyword) target.searchParams.set("search", keyword);
    const link = makeLink(`${name} ${count}`, "category-filter", target, () => navigate({ category: value, search: keyword }));
    if (active.toLowerCase() === value.toLowerCase()) link.setAttribute("aria-current", "true");
    categories.append(link);
  });
}

function renderPagination(total, page, params) {
  pagination.replaceChildren();
  pagination.hidden = total <= 1;
  if (total <= 1) return;
  function add(label, targetPage, disabled = false, selected = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.disabled = disabled;
    if (selected) button.setAttribute("aria-current", "page");
    button.addEventListener("click", () => navigate({ ...params, page: targetPage === 1 ? "" : targetPage }));
    pagination.append(button);
  }
  add("이전", page - 1, page <= 1);
  const start = Math.max(1, Math.min(page - 2, total - 4));
  for (let i = start; i <= Math.min(total, start + 4); i++) add(String(i), i, false, i === page);
  add("다음", page + 1, page >= total);
}

function renderList(params) {
  const category = params.get("category") || "";
  const keyword = params.get("search") || "";
  const needle = keyword.trim().toLowerCase();
  input.value = keyword;
  const result = blogList.filter(post => {
    const info = extractFileInfo(post.name);
    return (!category || info.category.toLowerCase() === category.toLowerCase()) &&
      (!needle || [info.title, info.description, info.category].join(" ").toLowerCase().includes(needle));
  });
  const total = Math.ceil(result.length / pageSize);
  const page = Math.max(1, Math.min(total || 1, Number.parseInt(params.get("page"), 10) || 1));
  document.getElementById("list-title").textContent = "블로그";
  document.getElementById("post-count").textContent = `${result.length}개의 글`;
  renderCategories(category, keyword);
  posts.replaceChildren(...result.slice((page - 1) * pageSize, page * pageSize).map(createCard));
  if (!result.length) showMessage(posts, keyword || category ? "검색 결과가 없습니다." : "아직 작성된 글이 없습니다.");
  renderPagination(total, page, { category, search: keyword });
}

async function renderRoute() {
  const version = ++routeVersion;
  const params = new URLSearchParams(window.location.search);
  const name = params.get("post");
  const title = siteConfig.blogTitle || "Hun_dev_blog";
  document.title = title;
  if (name) {
    input.value = "";
    listView.hidden = true;
    postView.hidden = false;
    const article = document.getElementById("contents");
    showMessage(article, "글을 불러오는 중입니다.");
    try {
      const info = extractFileInfo(name);
      if (!info || name.includes("/") || name.includes("\\")) throw new Error("잘못된 글 주소입니다.");
      const response = await fetch(postFileURL(name));
      if (!response.ok) throw new Error("글을 불러올 수 없습니다.");
      const text = await response.text();
      if (version !== routeVersion) return;
      renderArticle(info, text);
      document.title = info.title + " | " + title;
    } catch (error) {
      if (version === routeVersion) showMessage(article, "글을 찾을 수 없습니다. 전체 글 목록에서 다시 선택해주세요.");
      console.error(error);
    }
  } else {
    postView.hidden = true;
    listView.hidden = false;
    input.value = params.get("search") || "";
    try {
      await initDataBlogList();
      if (version === routeVersion) renderList(params);
    } catch (error) {
      if (version === routeVersion) showMessage(posts, "글 목록을 불러오지 못했습니다. 잠시 후 새로고침해주세요.");
      console.error(error);
    }
  }
}

const homeLink = document.getElementById("blog-title");
homeLink.firstChild.textContent = siteConfig.blogTitle || "Hun_dev_blog";
[homeLink, document.getElementById("back-link")].forEach(link => {
  link.href = pageBase.href;
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    navigate();
  });
});

document.getElementById("search-form").addEventListener("submit", event => {
  event.preventDefault();
  navigate({ search: input.value.trim() });
});
input.addEventListener("search", () => {
  if (!input.value) navigate();
});
window.addEventListener("popstate", renderRoute);
renderRoute();

