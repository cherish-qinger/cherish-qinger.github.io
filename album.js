(() => {
  const album = document.querySelector(".album");
  const imageLink = album.querySelector(".album-image");
  const image = imageLink.querySelector(".art");
  const cover = {
    image: image.getAttribute("src"),
    title: label(image.alt, "阳光下的人像，画面下方是铺满金黄银杏叶的小路")
  };
  const pages = [cover, ...(window.lifePages || []).filter(page => page.image || page.title || page.text)];
  const front = album.querySelector(".frontispiece");
  const writing = album.querySelector(".writing");
  const turn = album.querySelector(".turn");
  const prev = turn.querySelector(".previous");
  const next = turn.querySelector(".next");
  let current = 0;
  album.ariaLabel = label("Photo album", "生活相册");
  imageLink.ariaLabel = label("View full image", "查看大图");
  turn.hidden = pages.length === 1;

  function showPage(number) {
    if (number < 0 || number >= pages.length) return;
    current = number;
    const page = pages[current];
    const title = label(page.titleEn || page.title, page.title) || "";
    front.hidden = current !== 0;
    writing.hidden = current === 0;
    writing.querySelector("h2").textContent = current ? title : "";
    writing.querySelector(".when").textContent = page.date || "";
    writing.querySelector(".note").textContent = label(page.textEn || page.text, page.text) || "";
    writing.scrollTop = 0;
    image.alt = page.image ? title : cover.title;
    image.src = imageLink.href = page.image || cover.image;
    album.setAttribute("aria-labelledby", current ? "entry-title" : "album-title");
    prev.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    turn.querySelector(".counter").textContent = (current + 1) + " / " + pages.length;
    language.hash = current ? "page-" + current : "";
  }
  function goToPage(number) {
    if (number < 0 || number >= pages.length) return;
    location.hash = number ? "page-" + number : "top";
    if (matchMedia("(max-width: 680px)").matches) window.scrollTo(0, 0);
  }
  function readPage() {
    const number = Number(location.hash.match(/^#page-(\d+)$/)?.[1]);
    showPage(pages[number] ? number : 0);
  }
  prev.onclick = () => goToPage(current - 1);
  next.onclick = () => goToPage(current + 1);
  window.addEventListener("hashchange", readPage);
  readPage();

  const dialog = document.querySelector(".lightbox");
  const canvas = dialog.querySelector(".canvas");
  const big = canvas.querySelector("img");
  const close = dialog.querySelector(".dismiss");
  dialog.ariaLabel = label("Image viewer", "查看照片");
  close.ariaLabel = label("Close", "关闭");
  imageLink.onclick = event => {
    if (!dialog.showModal || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    canvas.classList.remove("large");
    big.src = image.src;
    big.alt = image.alt;
    dialog.showModal();
  };
  close.onclick = () => dialog.close();
  canvas.onclick = event => {
    if (event.target !== big) return dialog.close();
    const bounds = big.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    const zoom = canvas.classList.toggle("large");
    canvas.scrollLeft = zoom ? x * big.clientWidth - event.clientX : 0;
    canvas.scrollTop = zoom ? y * big.clientHeight - event.clientY : 0;
  };
  document.addEventListener("keydown", event => {
    if (dialog.open || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === "ArrowLeft") goToPage(current - 1);
    if (event.key === "ArrowRight") goToPage(current + 1);
  });
})();
