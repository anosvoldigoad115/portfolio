// Benang merah antara tools dan proyek (bagian skills). Arahkan kursor = pratinjau, klik/ketuk = tetap menempel.
const NS = "http://www.w3.org/2000/svg";

export function initTies() {
  const box = document.querySelector<HTMLElement>("#tie");
  if (!box) return;
  const board = box.querySelector<HTMLElement>(".tie-board")!;
  const svg = box.querySelector<SVGSVGElement>(".tie-svg")!;
  const cards = [...box.querySelectorAll<HTMLElement>(".tie-card")];
  const chips = [...box.querySelectorAll<HTMLElement>(".skill[data-p]")];
  const top = document.querySelector<HTMLElement>(".top");
  let pinned: HTMLElement | null = null;
  let active: HTMLElement | null = null;
  let pairs: { card: HTMLElement; chip: HTMLElement; path: SVGPathElement; dot: SVGCircleElement }[] = [];
  let raf = 0;

  const offset = () => box.style.setProperty("--tie-top", top && getComputedStyle(top).position === "sticky" ? `${top.offsetHeight}px` : "0px");

  function place() {
    raf = 0;
    const o = box!.getBoundingClientRect();
    const edge = board.getBoundingClientRect().bottom;
    const pos = pairs.map(({ card, chip }) => ({ a: card.getBoundingClientRect(), b: chip.getBoundingClientRect() }));
    pairs.forEach(({ path, dot }, i) => {
      const { a, b } = pos[i]!;
      const hidden = b.top < edge - 6;                       // kotak sudah lewat di belakang papan proyek
      path.style.display = dot.style.display = hidden ? "none" : "";
      if (hidden) return;
      const x1 = a.left + a.width / 2 - o.left, y1 = a.bottom - o.top, x2 = b.left + b.width / 2 - o.left, y2 = b.top - o.top;
      const sag = Math.min(26, Math.hypot(x2 - x1, y2 - y1) * 0.07);
      path.setAttribute("d", `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${((x1 + x2) / 2).toFixed(1)} ${((y1 + y2) / 2 + sag).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
      dot.setAttribute("cx", x2.toFixed(1)); dot.setAttribute("cy", y2.toFixed(1));
    });
  }
  const queue = () => { if (active && !raf) raf = requestAnimationFrame(place); };

  function show(el: HTMLElement | null) {
    if (el === active) return;
    active = el;
    const id = el?.dataset.id;
    const links = !el ? [] : id
      ? chips.filter((c) => c.dataset.p!.split(" ").includes(id)).map((chip) => ({ card: el, chip }))
      : cards.filter((c) => el.dataset.p!.split(" ").includes(c.dataset.id!)).map((card) => ({ card, chip: el }));
    svg.replaceChildren();
    pairs = links.map((l) => {
      const path = document.createElementNS(NS, "path"), dot = document.createElementNS(NS, "circle");
      path.setAttribute("pathLength", "1"); dot.setAttribute("r", "3.5");
      svg.append(path, dot);
      return { ...l, path, dot };
    });
    const hit = new Set<HTMLElement>(links.flatMap((l) => [l.card, l.chip]));
    [...cards, ...chips].forEach((e) => e.classList.toggle("hit", hit.has(e)));
    box!.classList.toggle("on", !!el);
    if (!el) return;
    box!.classList.add("used");
    svg.classList.remove("draw");
    place();
    void svg.getBoundingClientRect();
    svg.classList.add("draw");
  }
  function pin(el: HTMLElement | null) {
    pinned = el;
    [...cards, ...chips].forEach((e) => e.setAttribute("aria-pressed", String(e === el)));
    show(el);
  }

  [...cards, ...chips].forEach((el) => {
    el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") show(el); });
    el.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") show(pinned); });
    el.addEventListener("click", () => pin(pinned === el ? null : el));
  });
  document.addEventListener("click", (e) => { if (pinned && !(e.target as Element).closest(".tie-card, .skill[data-p]")) pin(null); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && pinned) pin(null); });
  box.addEventListener("transitionend", queue);             // kotak yang masih bergeser saat muncul: posisi benang dihitung ulang
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", () => { offset(); queue(); });
  offset();
}
