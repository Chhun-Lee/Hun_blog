// GitHub Pages에서는 blog 폴더의 글을 자동으로 불러옵니다.
// 로컬 서버 및 API 실패 시에는 저장소의 로컬 목록을 사용합니다.
let blogList = [];
let listPromise;

const pageBase = new URL("./", window.location.href);
const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

function postURL(name) {
  const url = new URL(pageBase);
  url.searchParams.set("post", name);
  return url;
}

function postFileURL(name) {
  return new URL("blog/" + encodeURIComponent(name), pageBase);
}

async function readList(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("글 목록을 불러올 수 없습니다.");
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error("글 목록 형식이 올바르지 않습니다.");
  return data;
}

function initDataBlogList() {
  if (listPromise) return listPromise;
  listPromise = (async () => {
    const fallback = new URL("data/local_blogList.json", pageBase);
    let data;
    if (isLocal || localDataUsing) {
      data = await readList(fallback);
    } else {
      try {
        data = await readList(`https://api.github.com/repos/${siteConfig.username}/${siteConfig.repositoryName}/contents/blog`);
      } catch (error) {
        console.warn("GitHub API 사용 불가, 로컬 목록 사용:", error);
        data = await readList(fallback);
      }
    }
    blogList = data
      .filter(post => typeof post.name === "string" && (!post.type || post.type === "file") && extractFileInfo(post.name))
      .sort((a, b) => b.name.localeCompare(a.name));
    return blogList;
  })().catch(error => {
    listPromise = undefined;
    throw error;
  });
  return listPromise;
}

