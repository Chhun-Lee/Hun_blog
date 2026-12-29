// Markdown 및 Jupyter 글에 공통으로 적용하는 읽기 화면.
function renderArticle(info, text) {
  const article = document.getElementById("contents");
  article.replaceChildren();

  const header = document.createElement("header");
  header.className = "article-header";

  const meta = document.createElement("div");
  meta.className = "post-meta";
  if (info.category) {
    const category = document.createElement("a");
    category.className = "tag";
    const link = new URL(pageBase);
    link.searchParams.set("category", info.category);
    category.href = link.href;
    category.textContent = info.category;
    meta.append(category);
  }
  const date = document.createElement("time");
  date.dateTime = info.date.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
  date.textContent = formatDate(info.date);
  meta.append(date);
  const author = users[info.author] || users[0];
  if (author && author.username) {
    const authorName = document.createElement("span");
    authorName.textContent = author.username;
    meta.append(authorName);
  }
  const title = document.createElement("h1");
  title.textContent = info.title;
  header.append(meta, title);
  if (info.description) {
    const description = document.createElement("p");
    description.className = "article-description";
    description.textContent = info.description;
    header.append(description);
  }
  if (info.thumbnail) {
    const image = document.createElement("img");
    image.className = "article-thumbnail";
    image.src = info.thumbnail;
    image.alt = info.title;
    header.append(image);
  }
  article.append(header);

  const body = document.createElement("div");
  body.className = "article-body";
  body.innerHTML = info.fileType === "ipynb" ? convertIpynvToHtml(text) : marked.parse(text);

  body.querySelectorAll("table").forEach(table => {
    const wrapper = document.createElement("div");
    wrapper.className = "table-scroll";
    table.replaceWith(wrapper);
    wrapper.append(table);
  });

  body.querySelectorAll("pre").forEach(pre => {
    const code = pre.querySelector("code");
    if (code && typeof hljs !== "undefined") hljs.highlightElement(code);
    const source = (code || pre).textContent;
    const wrapper = document.createElement("div");
    wrapper.className = "code-wrapper";
    pre.replaceWith(wrapper);
    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "copy-button";
    copy.textContent = "복사";
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(source);
        copy.textContent = "복사됨";
      } catch {
        copy.textContent = "복사 실패";
      }
      setTimeout(() => { copy.textContent = "복사"; }, 1600);
    });
    wrapper.append(pre, copy);
  });

  if (info.fileType === "ipynb") {
    const download = document.createElement("button");
    download.type = "button";
    download.className = "download-button";
    download.textContent = "Notebook 다운로드";
    download.addEventListener("click", () => {
      const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = info.title + ".ipynb";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    article.append(download);
  }
  article.append(body);
}

