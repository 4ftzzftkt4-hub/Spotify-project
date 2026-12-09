/* Review browser: summary, star filters, sorting, search and "load more" in groups of 8.
   Statistics always come from the full dataset; the list shows the filtered,
   sorted, searched subset 8 at a time. Used for the editor-only DEMO preview. */
(function () {
  const PAGE = 8;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const starsHTML = (r) => `<span class="stars" style="--fill:${(r / 5) * 100}%" role="img" aria-label="${r} out of 5 stars"><span aria-hidden="true">★★★★★</span></span>`;
  const fmtDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });

  function init(root) {
    if (root.dataset.ready) return;
    root.dataset.ready = "1";
    fetch(root.dataset.src).then((r) => r.json()).then((data) => mount(root, data.reviews || [])).catch(() => {
      root.querySelector("[data-rb-list]").innerHTML = `<p class="muted">Couldn’t load the demo reviews.</p>`;
    });
  }

  function mount(root, all) {
    const $ = (s) => root.querySelector(s);
    const state = { rating: 0, sort: "newest", q: "", shown: PAGE };

    /* ---------- summary from the complete dataset ---------- */
    const total = all.length;
    const avg = total ? all.reduce((s, r) => s + r.rating, 0) / total : 0;
    const dist = [5, 4, 3, 2, 1].map((n) => ({ n, count: all.filter((r) => r.rating === n).length }));
    $("[data-rb-avg]").textContent = avg.toFixed(1);
    $("[data-rb-avg-stars]").innerHTML = starsHTML(Math.round(avg * 10) / 10);
    $("[data-rb-total]").textContent = `${total} review${total === 1 ? "" : "s"}`;
    $("[data-rb-dist]").innerHTML = dist.map((d) => {
      const pct = total ? Math.round((d.count / total) * 100) : 0;
      return `<button type="button" class="rb-dist__row" data-rating="${d.n}" aria-label="Show ${d.n}-star reviews (${d.count})">
        <span class="rb-dist__label">${d.n} ★</span>
        <span class="rb-dist__bar"><span style="width:${pct}%"></span></span>
        <span class="rb-dist__count">${d.count}</span></button>`;
    }).join("");

    /* ---------- controls ---------- */
    $("[data-rb-filters]").innerHTML = [{ n: 0, label: "All reviews", count: total }]
      .concat(dist.map((d) => ({ n: d.n, label: `${d.n} star${d.n === 1 ? "" : "s"}`, count: d.count })))
      .map((f) => `<button type="button" class="rb-chip" data-rating="${f.n}" aria-pressed="${f.n === 0}">${f.label} <span>${f.count}</span></button>`)
      .join("");

    const matching = () => {
      const q = state.q.trim().toLowerCase();
      let list = all.filter((r) => (!state.rating || r.rating === state.rating) && (!q || (r.title + " " + r.body).toLowerCase().includes(q)));
      const byDate = (a, b) => b.date.localeCompare(a.date) || b.id - a.id;
      if (state.sort === "newest") list.sort(byDate);
      if (state.sort === "highest") list.sort((a, b) => b.rating - a.rating || byDate(a, b));
      if (state.sort === "lowest") list.sort((a, b) => a.rating - b.rating || byDate(a, b));
      return list;
    };

    const card = (r) => `<article class="rb-card">
      <div class="rb-card__top">${starsHTML(r.rating)}<span class="rb-badge">Demo</span></div>
      <h3 class="rb-card__title">${esc(r.title)}</h3>
      <p class="rb-card__body">${esc(r.body)}</p>
      <p class="rb-card__meta">${esc(r.author)} · ${esc(r.finish)} · ${fmtDate(r.date)}</p>
    </article>`;

    function render(appendFrom) {
      const list = matching();
      const visible = list.slice(0, state.shown);
      const listEl = $("[data-rb-list]");
      if (appendFrom != null) {
        listEl.insertAdjacentHTML("beforeend", visible.slice(appendFrom).map(card).join(""));
        [...listEl.children].slice(appendFrom).forEach((el, i) => { el.style.animationDelay = `${i * 35}ms`; el.classList.add("is-new"); });
      } else {
        listEl.innerHTML = visible.length ? visible.map(card).join("") : `<p class="rb-none">No reviews match your search.</p>`;
      }
      $("[data-rb-status]").textContent = list.length
        ? `Showing ${visible.length} of ${list.length} review${list.length === 1 ? "" : "s"}`
        : "0 reviews";
      const more = $("[data-rb-more]");
      const done = $("[data-rb-done]");
      const remaining = list.length - visible.length;
      more.hidden = remaining <= 0;
      more.textContent = "Load more reviews";
      done.hidden = !(list.length && remaining <= 0);
      root.querySelectorAll("[data-rb-filters] [data-rating]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.rating) === state.rating)));
    }

    const reset = () => { state.shown = PAGE; render(); };

    root.addEventListener("click", (e) => {
      const f = e.target.closest("[data-rating]");
      if (f) { state.rating = Number(f.dataset.rating); reset(); }
      if (e.target.closest("[data-rb-more]")) {
        const before = Math.min(state.shown, matching().length);
        state.shown += PAGE;
        render(before);
      }
    });
    $("[data-rb-sort]").addEventListener("change", (e) => { state.sort = e.target.value; reset(); });
    let t;
    $("[data-rb-search]").addEventListener("input", (e) => {
      clearTimeout(t);
      t = setTimeout(() => { state.q = e.target.value; reset(); }, 180);
    });

    render();
  }

  const boot = (scope = document) => scope.querySelectorAll("[data-review-browser]").forEach(init);
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => boot()) : boot();
  document.addEventListener("shopify:section:load", (e) => boot(e.target));
  window.ReviewBrowser = { boot };
})();
