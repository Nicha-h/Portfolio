"use client";

import { useEffect, useRef, useState } from "react";

export interface Task {
  id: string;
  title: string;
}

type Mode = "phone" | "tablet" | "desktop";

export const PHONE_QUERY = "(max-width: 760px), (max-height: 500px) and (pointer: coarse)";
const SKILLS_VIEW_KEY = "nicha-skills-view";
const MIN_W = 260;
const MIN_H = 140;

export function useWindowManager() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [topId, setTopId] = useState<string | null>(null);
  const [clock, setClock] = useState("");
  const tipRef = useRef<HTMLDivElement>(null);
  const focusTaskRef = useRef<(id: string) => void>(() => {});

  useEffect(() => {
    const tip = tipRef.current!;
    const ac = new AbortController();
    const { signal } = ac;

    const phoneMQ = matchMedia(PHONE_QUERY);
    const modeOf = (): Mode => (phoneMQ.matches ? "phone" : innerWidth <= 1100 ? "tablet" : "desktop");
    let mode: Mode | null = null;
    let z = 10;
    let cascade = 0;
    let topWin: HTMLElement | null = null;
    let userArranged = false;
    const openers = new WeakMap<HTMLElement, Element | null>();
    const wins = [...document.querySelectorAll<HTMLElement>(".win")];
    const $ = (id: string) => document.getElementById(id) as HTMLElement;
    const contentOf = (w: HTMLElement) => w.querySelector<HTMLElement>(".content")!;
    const isOpen = (w: HTMLElement) => w.dataset.state === "open";
    const setOpen = (w: HTMLElement, open: boolean) => {
      if (open) w.dataset.state = "open";
      else delete w.dataset.state;
    };
    const desk = $("desktop");
    const area = () => {
      const W = desk.offsetWidth;
      return { W, H: desk.offsetHeight, left: W <= 1100 ? 104 : 120 };
    };
    const zoom = () => desk.getBoundingClientRect().width / desk.offsetWidth || 1;
    const fits = (w: HTMLElement, l: number, t: number) => {
      const { W, H } = area();
      return l + w.offsetWidth <= W - 8 && t + w.offsetHeight <= H - 8;
    };

    const covers = (w: HTMLElement, l: number, t: number, id: string) => {
      const o = $(id);
      return (
        isOpen(o) &&
        l < o.offsetLeft + o.offsetWidth &&
        l + w.offsetWidth > o.offsetLeft &&
        t < o.offsetTop + o.offsetHeight &&
        t + w.offsetHeight > o.offsetTop
      );
    };

    function place(w: HTMLElement, l: number, t: number) {
      w.style.left = l + "px";
      w.style.top = t + "px";
    }
    function clamp(w: HTMLElement) {
      if (mode === "phone" || !isOpen(w)) return;
      const { W, H } = area();
      if (w.style.width && w.offsetWidth > W - 8) w.style.width = Math.max(MIN_W, W - 8) + "px";
      if (w.style.height && w.offsetHeight > H - 8) w.style.height = Math.max(MIN_H, H - 8) + "px";
      place(
        w,
        Math.max(0, Math.min(W - Math.min(w.offsetWidth, W), w.offsetLeft)),
        Math.max(0, Math.min(H - 60, w.offsetTop)),
      );
    }

    function renderTasks() {
      wins.forEach((w) => w.toggleAttribute("data-active", mode !== "phone" && w === topWin));
      setTasks(wins.filter(isOpen).map((w) => ({ id: w.id, title: w.dataset.title ?? w.id })));
      setTopId(topWin?.id ?? null);
    }

    function front(w: HTMLElement) {
      w.style.zIndex = String(++z);
      if (w !== topWin) {
        topWin = w;
        renderTasks();
      }
    }

    function placeNew(w: HTMLElement) {
      const { W, H, left } = area();
      const p = $("projects");
      const a = $("about");
      let spot: [number, number];
      if (w.id.startsWith("p-") && isOpen(p)) {
        const k = cascade++ % 4;
        const below: [number, number] = [p.offsetLeft, p.offsetTop + p.offsetHeight + 16];
        spot =
          fits(w, ...below) && !covers(w, ...below, "contact")
            ? [below[0] + k * 26, below[1]]
            : [
                Math.min(W - w.offsetWidth - 12, p.offsetLeft + 120 + k * 26),
                Math.min(H - w.offsetHeight - 12, p.offsetTop + 50 + k * 26),
              ];
      } else if (w.id === "skills" && isOpen(a) && fits(w, a.offsetLeft, a.offsetTop + a.offsetHeight + 18)) {
        spot = [a.offsetLeft, a.offsetTop + a.offsetHeight + 18];
      } else {
        const k = cascade++ % 5;
        spot = [Math.min(W - w.offsetWidth - 12, left + 60 + k * 30), Math.min(H - w.offsetHeight - 12, 30 + k * 28)];
      }
      place(w, Math.max(0, spot[0]), Math.max(8, spot[1]));
      w.dataset.placed = "1";
    }

    function open(id: string, fromUser = true) {
      const w = $(id);
      if (fromUser) {
        userArranged = true;
        openers.set(w, document.activeElement);
      }
      if (!isOpen(w)) {
        setOpen(w, true);
        if (mode !== "phone" && !w.dataset.placed) placeNew(w);
        renderTasks();
      }
      front(w);
      if (fromUser) contentOf(w).focus({ preventScroll: true });
    }
    function close(w: HTMLElement, restoreFocus = true) {
      if (!isOpen(w)) return;
      setOpen(w, false);
      if (topWin === w) topWin = null;
      renderTasks();
      const opener = openers.get(w);
      if (restoreFocus && opener instanceof HTMLElement && document.contains(opener) && opener.offsetParent !== null) {
        opener.focus({ preventScroll: true });
      }
    }

    function stack(items: [id: string, x: number, width?: number][], top: number) {
      const { H } = area();
      const GAP = 18;
      let y = top;
      for (const [id, x, width] of items) {
        const w = $(id);
        w.style.width = width ? width + "px" : "";
        w.style.height = "";
        setOpen(w, true);
        if (y + w.offsetHeight > H - 10) {
          setOpen(w, false);
          w.style.width = "";
          break;
        }
        place(w, x, y);
        w.dataset.placed = "1";
        front(w);
        y += w.offsetHeight + GAP;
      }
    }

    function arrange() {
      wins.forEach((w) => {
        setOpen(w, false);
        w.style.width = w.style.height = w.style.left = w.style.top = "";
        delete w.dataset.placed;
      });
      cascade = 0;
      topWin = null;
      if (mode === "phone") {
        renderTasks();
        return;
      }
      const { W, left } = area();
      if (mode === "desktop") {
        const bx = Math.min(620, W - 470);
        const desk = (topL: number, topR: number) => {
          wins.forEach((w) => setOpen(w, false));
          stack([["about", 150], ["skills", 150]], topL);
          stack([["projects", bx], ["contact", bx + 80, 340]], topR);
        };
        desk(40, 90);
        if (!isOpen($("contact"))) desk(24, 24);
      } else {
        const ww = Math.min(440, W - left - 24);
        if (W - left >= ww * 2 + 36) {
          stack([["about", left, ww], ["skills", left, ww]], 16);
          stack([["projects", left + ww + 24, ww], ["contact", left + ww + 24, 320]], 16);
        } else {
          stack([["about", left, ww], ["projects", W - ww - 16, ww], ["contact", W - 336, 320]], 16);
        }
      }
      front($("about"));
      renderTasks();
    }

    function onResize() {
      const m = modeOf();
      document.body.dataset.mode = m;
      if (m !== mode) {
        mode = m;
        userArranged = false;
        arrange();
      } else if (!userArranged) arrange();
      else wins.forEach(clamp);
    }

    focusTaskRef.current = (id) => {
      const w = $(id);
      front(w);
      contentOf(w).focus({ preventScroll: true });
    };

    document.querySelectorAll<HTMLElement>("[data-open]").forEach((b) =>
      b.addEventListener(
        "click",
        (e) => {
          e.preventDefault();
          open(b.dataset.open!);
        },
        { signal },
      ),
    );
    document.querySelectorAll<HTMLElement>("[data-close]").forEach((b) =>
      b.addEventListener(
        "click",
        (e) => {
          e.stopPropagation();
          userArranged = true;
          close(b.closest<HTMLElement>(".win")!);
        },
        { signal },
      ),
    );
    document.querySelectorAll<HTMLElement>("[data-back]").forEach((b) =>
      b.addEventListener(
        "click",
        (e) => {
          e.stopPropagation();
          close(b.closest<HTMLElement>(".win")!, false);
          open("projects");
        },
        { signal },
      ),
    );
    document
      .querySelector("[data-home]")
      ?.addEventListener("click", () => wins.forEach((w) => close(w, false)), { signal });
    wins.forEach((w) => w.addEventListener("pointerdown", () => front(w), { signal }));
    addEventListener(
      "keydown",
      (e) => {
        if (e.key !== "Escape") return;
        if (tipFor) {
          tipFor.blur();
          hideTip();
          return;
        }
        if (!topWin) return;
        close(topWin);
      },
      { signal },
    );

    document.querySelectorAll<HTMLElement>(".titlebar").forEach((bar) => {
      bar.addEventListener(
        "pointerdown",
        (e) => {
          if (mode === "phone" || (e.target as Element).closest("button")) return;
          const w = bar.parentElement!;
          const k = zoom();
          const sx = e.clientX / k - w.offsetLeft;
          const sy = e.clientY / k - w.offsetTop;
          bar.setPointerCapture(e.pointerId);
          bar.style.cursor = "grabbing";
          const move = (ev: PointerEvent) => {
            userArranged = true;
            hideTip();
            w.style.left = Math.max(-w.offsetWidth + 80, Math.min(innerWidth / k - 80, ev.clientX / k - sx)) + "px";
            w.style.top = Math.max(0, Math.min(innerHeight / k - 110, ev.clientY / k - sy)) + "px";
          };
          const up = () => {
            bar.removeEventListener("pointermove", move);
            bar.style.cursor = "";
          };
          bar.addEventListener("pointermove", move);
          bar.addEventListener("pointerup", up, { once: true });
          bar.addEventListener("pointercancel", up, { once: true });
        },
        { signal },
      );
    });

    document.querySelectorAll<HTMLElement>("[data-resize]").forEach((handle) => {
      handle.addEventListener(
        "pointerdown",
        (e) => {
          if (mode === "phone") return;
          e.preventDefault();
          const w = handle.closest<HTMLElement>(".win")!;
          const dir = handle.dataset.resize!;
          const k = zoom();
          const { W, H } = area();
          const sx = e.clientX / k;
          const sy = e.clientY / k;
          const l0 = w.offsetLeft;
          const t0 = w.offsetTop;
          const w0 = w.offsetWidth;
          const h0 = w.offsetHeight;
          const label = w.querySelector<HTMLElement>("[data-size]")!;
          const showSize = () => (label.textContent = `${w.offsetWidth} × ${w.offsetHeight}`);
          handle.setPointerCapture(e.pointerId);
          document.body.style.cursor = getComputedStyle(handle).cursor;
          document.body.style.userSelect = "none";
          w.dataset.resizing = "";
          showSize();
          const move = (ev: PointerEvent) => {
            userArranged = true;
            hideTip();
            const dx = ev.clientX / k - sx;
            const dy = ev.clientY / k - sy;
            if (dir.includes("e")) w.style.width = Math.max(MIN_W, Math.min(W - l0 - 4, w0 + dx)) + "px";
            if (dir.includes("s")) w.style.height = Math.max(MIN_H, Math.min(H - t0 - 4, h0 + dy)) + "px";
            if (dir.includes("w")) {
              const l = Math.max(0, Math.min(l0 + w0 - MIN_W, l0 + dx));
              w.style.left = l + "px";
              w.style.width = l0 + w0 - l + "px";
            }
            if (dir.includes("n")) {
              const t = Math.max(0, Math.min(t0 + h0 - MIN_H, t0 + dy));
              w.style.top = t + "px";
              w.style.height = t0 + h0 - t + "px";
            }
            showSize();
          };
          const up = () => {
            handle.removeEventListener("pointermove", move);
            delete w.dataset.resizing;
            document.body.style.cursor = document.body.style.userSelect = "";
          };
          handle.addEventListener("pointermove", move);
          handle.addEventListener("pointerup", up, { once: true });
          handle.addEventListener("pointercancel", up, { once: true });
        },
        { signal },
      );
    });

    let tipFor: HTMLElement | null = null;
    function showTip(el: HTMLElement) {
      tipFor = el;
      tip.textContent = el.dataset.tip ?? "";
      positionTip();
      requestAnimationFrame(() => (tip.dataset.show = ""));
    }
    function positionTip() {
      if (!tipFor) return;
      const k = zoom();
      const b = tipFor.getBoundingClientRect();
      const r = { left: b.left / k, top: b.top / k, bottom: b.bottom / k, width: b.width / k };
      const tw = tip.offsetWidth;
      const th = tip.offsetHeight;
      const x = Math.max(8, Math.min(innerWidth / k - tw - 8, r.left + r.width / 2 - tw / 2));
      const below = r.top - th - 10 < 8;
      if (below) tip.dataset.below = "";
      else delete tip.dataset.below;
      tip.style.left = x + "px";
      tip.style.top = (below ? r.bottom + 10 : r.top - th - 10) + "px";
      const ax = r.left + r.width / 2 - x;
      tip.style.setProperty("--ax", ax + "px");
      tip.style.setProperty("--ox", ax + "px");
    }
    function hideTip(el?: HTMLElement) {
      if (!el || el === tipFor) {
        delete tip.dataset.show;
        tipFor = null;
      }
    }
    wins.forEach((w) => w.addEventListener("animationend", positionTip, { signal }));

    const logosView = $("skill-logos");
    const listView = $("skill-list");
    const segButtons = [...document.querySelectorAll<HTMLElement>("[data-view]")];
    function setView(v: "logos" | "list") {
      logosView.hidden = v === "list";
      if (v === "list") listView.removeAttribute("hidden");
      else listView.setAttribute("hidden", "until-found");
      segButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
      $("skill-hint").textContent = v === "list" ? "every skill as text" : "hover or tap a logo";
      hideTip();
      try {
        localStorage.setItem(SKILLS_VIEW_KEY, v);
      } catch {}
      const w = $("skills");
      if (mode !== "phone" && isOpen(w)) {
        const { H } = area();
        if (w.offsetTop + w.offsetHeight > H - 8) {
          place(w, w.offsetLeft, Math.max(8, H - w.offsetHeight - 8));
          front(w);
        }
      }
    }
    listView.setAttribute("hidden", "until-found");
    delete listView.dataset.collapsed;
    segButtons.forEach((b) =>
      b.addEventListener("click", () => setView(b.dataset.view as "logos" | "list"), { signal }),
    );
    listView.addEventListener("beforematch", () => setView("list"), { signal });
    try {
      if (localStorage.getItem(SKILLS_VIEW_KEY) === "list") setView("list");
    } catch {}

    document.querySelectorAll<HTMLElement>("#skill-logos ul").forEach((list) => {
      const items = [...list.querySelectorAll<HTMLElement>("[data-tip]")];
      items.forEach((b, i) => (b.tabIndex = i ? -1 : 0));
      list.addEventListener(
        "keydown",
        (e) => {
          const i = items.indexOf(document.activeElement as HTMLElement);
          if (i < 0) return;
          const next = ({ ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 } as Record<string, number>)[e.key];
          if (next === undefined) return;
          e.preventDefault();
          const j = (next + items.length) % items.length;
          items[i].tabIndex = -1;
          items[j].tabIndex = 0;
          items[j].focus();
        },
        { signal },
      );
    });
    document.querySelectorAll<HTMLElement>("[data-tip]").forEach((el) => {
      el.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "mouse") showTip(el);
      }, { signal });
      el.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "mouse" && document.activeElement !== el) hideTip(el);
      }, { signal });
      el.addEventListener("focus", () => showTip(el), { signal });
      el.addEventListener("blur", () => hideTip(el), { signal });
    });
    document
      .querySelectorAll(".content")
      .forEach((c) => c.addEventListener("scroll", () => hideTip(), { passive: true, signal }));
    addEventListener(
      "pointerdown",
      (e) => {
        if (!(e.target as Element).closest("[data-tip]")) hideTip();
      },
      { signal },
    );

    let rt: ReturnType<typeof setTimeout> | undefined;
    addEventListener(
      "resize",
      () => {
        clearTimeout(rt);
        rt = setTimeout(onResize, 120);
      },
      { signal },
    );

    const tick = () => setClock(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    tick();
    const clockTimer = setInterval(tick, 30000);
    onResize();
    document.fonts?.ready.then(() => {
      if (!signal.aborted && !userArranged) arrange();
    });

    return () => {
      ac.abort();
      clearInterval(clockTimer);
      clearTimeout(rt);
    };
  }, []);

  return { tasks, topId, clock, tipRef, focusTask: (id: string) => focusTaskRef.current(id) };
}
