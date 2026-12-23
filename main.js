const chinese = new URLSearchParams(location.search).get("lang") !== "en";
const label = (en, zh) => chinese ? zh : en;
const language = document.querySelector(".language");
const journal = document.body.classList.contains("journal");
const post = document.body.classList.contains("post");
if (chinese) {
  document.documentElement.lang = "zh-Hans";
  document.title = post ? document.querySelector("h1").dataset.zh + " · 刘才凤" : journal ? "生活 · 刘才凤" : "刘才凤 · Caifeng Liu";
  document.querySelector("nav").ariaLabel = "主导航";
  for (const element of document.querySelectorAll("[data-zh]")) {
    element.textContent = element.dataset.zh;
  }
  language.lang = language.hreflang = "en";
} else {
  for (const link of document.querySelectorAll('a[href^="life.html"], a[href^="index.html"], a[href^="focusnav.html"], a[href^="dash-vln.html"]')) {
    link.search = "?lang=en";
  }
}
language.hidden = false;

const theme = document.querySelector(".theme");
function setNight(night) {
  document.documentElement.classList.toggle("night", night);
  theme.querySelector("use").setAttribute("href", night ? "#sun" : "#moon");
  theme.ariaLabel = theme.title = night ? label("Daytime", "切换至白天") : label("Nightfall", "切换至夜晚");
}
try { setNight(localStorage.getItem("caifeng-theme") === "night"); }
catch { setNight(false); }
theme.hidden = false;
theme.onclick = () => {
  const night = !document.documentElement.classList.contains("night");
  setNight(night);
  try { localStorage.setItem("caifeng-theme", night ? "night" : "day"); } catch {}
};

const nav = [...document.querySelectorAll('nav a[href^="#"]')];
const sections = nav.map(link => document.querySelector(link.hash));
function updateSection() {
  if (journal || post) {
    language.href = label("?lang=zh", "?lang=en") + location.hash;
    return;
  }
  const bottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 3;
  let active = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= 140) active = i;
  });
  if (bottom) {
    const target = sections.findIndex(section => '#' + section.id === location.hash);
    active = target >= 0 && sections[target].getBoundingClientRect().top >= 65
      ? target : sections.length - 1;
  }
  nav.forEach((link, i) => {
    if (i === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  const anchor = active === 0 ? "" : "#" + sections[active].id;
  language.href = label("?lang=zh", "?lang=en") + anchor;
}
window.addEventListener("scroll", updateSection, { passive: true });
window.addEventListener("resize", updateSection);
window.addEventListener("hashchange", updateSection);
window.addEventListener("load", updateSection);
updateSection();

if (!journal && !post) setupResearch();
function setupResearch() {
  // The thumbnail and enlarged view share the same slide and caption.
  const viewer = document.querySelector("dialog");
  const closeButton = viewer.querySelector(".close");
  closeButton.ariaLabel = label("Close figure", "关闭大图");
  closeButton.onclick = () => viewer.close();
  viewer.onclick = event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  };

  function controls(change) {
    const bar = document.createElement("span");
    bar.className = "controls";
    for (const delta of [-1, 1]) {
      const button = document.createElement("button");
      button.ariaLabel = delta < 0 ? label("Previous image", "上一张") : label("Next image", "下一张");
      button.innerHTML = '<svg aria-hidden="true"><use href="#arrow"/></svg>';
      button.onclick = () => change(delta);
      bar.append(button);
    }
    return bar;
  }

  for (const gallery of document.querySelectorAll(".gallery")) {
    if (!gallery.querySelector("template")) continue;
    const link = gallery.querySelector("a");
    const caption = gallery.querySelector("figcaption span");
    const first = link.querySelector("img");
    first.dataset.caption = first.dataset.zh = caption.textContent;
    const slides = [first, ...gallery.querySelector("template").content.querySelectorAll("img")];
    if (chinese) slides.forEach(image => { image.alt = image.dataset.zhAlt; });
    let index = 0;

    function showLarge() {
      const image = slides[index].cloneNode();
      image.loading = "eager";
      const original = viewer.querySelector(".full-image");
      original.href = image.getAttribute("src");
      original.title = label("Open original image in a new tab", "在新标签页打开原图");
      original.replaceChildren(image);
      viewer.querySelector("#full-caption").textContent = caption.textContent;
    }

    function change(delta) {
      index = (index + delta + slides.length) % slides.length;
      const slide = slides[index];
      link.querySelector("img").replaceWith(slide);
      link.href = slide.getAttribute("src");
      caption.textContent = label(slide.dataset.caption, slide.dataset.zh);
      if (viewer.open) showLarge();
    }
    gallery.querySelector("figcaption").append(controls(change));
    link.onclick = event => {
      if (!viewer.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showLarge();
      viewer.querySelector(".controls")?.remove();
      viewer.querySelector(".full-controls").append(controls(change));
      viewer.onkeydown = e => {
        if (e.key === "ArrowLeft") change(-1);
        if (e.key === "ArrowRight") change(1);
      };
      viewer.showModal();
    };
  }

  for (const toggle of document.querySelectorAll(".bib-toggle")) {
    const citation = document.getElementById(toggle.getAttribute("aria-controls"));
    const copy = citation.querySelector(".copy");
    const source = citation.querySelector("pre");
    citation.querySelector("[download]").href = "data:text/plain;charset=utf-8," + encodeURIComponent(source.textContent + "\n");
    toggle.hidden = false;
    toggle.onclick = () => {
      citation.hidden = !citation.hidden;
      toggle.setAttribute("aria-expanded", String(!citation.hidden));
    };
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(source.textContent);
        copy.textContent = label("Copied", "已复制");
      } catch {
        window.getSelection().selectAllChildren(source);
        copy.textContent = label("Text selected for copying", "已选中，请手动复制");
      }
      setTimeout(() => { copy.textContent = label("Copy BibTeX", "复制引用"); }, 2800);
    };
  }
}
