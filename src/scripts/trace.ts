// "trace --self": menampilkan apa yang bisa dibaca situs mana pun dari browser pengunjung.
// Semua dihitung lokal. Tidak ada fetch, tidak ada penyimpanan, tidak ada yang dikirim.
type T = (k: string, v?: Record<string, string | number>) => string;

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 16);
}
function gpu(): string | null {
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return null;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    return ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
  } catch { return null; }
}
function canvasPrint(): string {
  const c = document.createElement("canvas"); c.width = 240; c.height = 40;
  const g = c.getContext("2d"); if (!g) return "";
  g.textBaseline = "top"; g.font = "16px Arial"; g.fillStyle = "#f60"; g.fillRect(100, 1, 62, 20);
  g.fillStyle = "#069"; g.fillText("trace --self ✓", 2, 15);
  return c.toDataURL();
}

export async function collect(t: T): Promise<Record<string, string>> {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { effectiveType?: string; downlink?: number }; userAgentData?: { platform?: string } };
  const mm = (q: string) => matchMedia(q).matches;
  const yes = (b: boolean) => (b ? t("trace_yes") : t("trace_no"));
  const out: Record<string, string> = {
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    lang: (navigator.languages ?? [navigator.language]).join(", "),
    platform: n.userAgentData?.platform || navigator.platform || t("trace_unknown"),
    screen: `${screen.width}×${screen.height} @${devicePixelRatio}x, ${screen.colorDepth}-bit`,
    cpu: navigator.hardwareConcurrency ? String(navigator.hardwareConcurrency) : t("trace_unknown"),
    mem: n.deviceMemory ? `≥ ${n.deviceMemory} GB` : t("trace_unknown"),
    touch: yes(navigator.maxTouchPoints > 0),
    scheme: mm("(prefers-color-scheme: dark)") ? "dark" : "light",
    motion: yes(mm("(prefers-reduced-motion: reduce)")),
    net: n.connection?.effectiveType ? `${n.connection.effectiveType}${n.connection.downlink ? `, ~${n.connection.downlink} Mbps` : ""}` : t("trace_unknown"),
    gpu: gpu() ?? t("trace_unknown"),
    ref: document.referrer ? new URL(document.referrer).hostname : t("trace_direct"),
    dnt: navigator.doNotTrack === "1" ? t("trace_yes") : t("trace_no"),
  };
  out.fp = await sha256(Object.values(out).join("|") + canvasPrint());
  return out;
}

export function initTrace(t: T, reduced: boolean) {
  const btn = document.getElementById("trace-run");
  const list = document.getElementById("trace-list");
  const sum = document.getElementById("trace-sum");
  if (!btn || !list || !sum) return;
  let busy = false;
  btn.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    const data = await collect(t);
    const rows = [...list.querySelectorAll<HTMLElement>("div[data-k]")];
    if (!reduced) { // garis pindai: baris terbuka saat garis melewatinya
      const bar = document.createElement("i"); bar.className = "scanline"; list.append(bar);
      rows.forEach((r) => { const d = r.querySelector("dd")!; d.classList.remove("hit"); d.innerHTML = '<span class="redact">████████████</span>'; });
      const H = list.clientHeight, T0 = performance.now(), D = 2200; let k = 0;
      await new Promise<void>((done) => { const f = (n: number) => {
        const y = Math.min(1, (n - T0) / D) * H; bar.style.transform = `translateY(${y}px)`;
        while (k < rows.length && rows[k]!.offsetTop + rows[k]!.offsetHeight / 2 <= y) { const d = rows[k]!.querySelector("dd")!; d.textContent = data[rows[k]!.dataset.k ?? ""] ?? t("trace_unknown"); d.classList.add("hit", "pop"); k++; }
        if (y < H) requestAnimationFrame(f); else done(); }; requestAnimationFrame(f); });
      bar.remove();
    } else for (const row of rows) {
      const dd = row.querySelector("dd")!;
      const v = data[row.dataset.k ?? ""] ?? t("trace_unknown");
      dd.classList.remove("hit");
      if (reduced) { dd.textContent = v; continue; }
      dd.textContent = "";
      for (let i = 0; i <= v.length; i += Math.max(1, Math.ceil(v.length / 12))) {
        dd.textContent = v.slice(0, i) + "█";
        await new Promise((r) => setTimeout(r, 12));
      }
      dd.textContent = v;
      dd.classList.add("hit");
    }
    const known = Object.values(data).filter((v) => v !== t("trace_unknown")).length;
    sum.textContent = (sum.dataset.tpl ?? "").replace("{n}", String(known));
    btn.textContent = btn.dataset.again ?? btn.textContent;
    busy = false;
  });
}
