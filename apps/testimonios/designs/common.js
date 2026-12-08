(() => {
    const D = window.TH;
    const F = window.FACES;
    const $ = (s, el = document) => el.querySelector(s);
    const $$ = (s, el = document) => [...el.querySelectorAll(s)];
    const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const fold = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const famous = F.filter((f) => f.rank !== undefined).sort((a, b) => a.rank - b.rank);
    const others = F.filter((f) => f.rank === undefined);
    window.THX = { famous, others, esc, fold };

    // Wall of faces: famous mixed in at fixed rhythm so they always appear above the fold.
    $$("[data-wall]").forEach((wall) => {
        const n = Number(wall.dataset.wall) || F.length;
        const list = [];
        let fi = 0, oi = 0;
        for (let i = 0; i < n; i++) {
            const pickFamous = i % 7 === 3 && fi < famous.length;
            list.push(pickFamous ? famous[fi++] : others[oi++ % others.length]);
        }
        wall.innerHTML = list
            .map((f) => `<li class="tile" data-name="${esc(f.name)}" data-role="${esc(f.role)}"><img src="${f.img}" alt="${esc(f.name)}" /></li>`)
            .join("");
        if (wall.hasAttribute("data-live") && !reduced) {
            const pool = others.slice(n);
            let p = 0;
            setInterval(() => {
                const tiles = $$(".tile", wall).filter((t) => !famous.some((f) => f.name === t.dataset.name));
                const t = tiles[Math.floor(Math.random() * tiles.length)];
                const next = pool[p++ % pool.length] || others[Math.floor(Math.random() * others.length)];
                if (!t || !next) return;
                const img = $("img", t);
                t.classList.add("swap");
                setTimeout(() => {
                    img.src = next.img;
                    img.alt = next.name;
                    t.dataset.name = next.name;
                    t.dataset.role = next.role;
                    t.classList.remove("swap");
                }, 450);
            }, 900);
        }
    });

    const STARS = window.STARS || [];
    $$("[data-stars]").forEach((sw) => {
        sw.insertAdjacentHTML(
            "beforeend",
            STARS.map((f) => `<div class="tile" data-name="${esc(f.name)}" data-role="${esc(f.role)}"><img src="${f.img}" alt="${esc(f.name)}" /><span class="nm">${esc(f.name)}</span></div>`).join(""),
        );
        const fit = () => {
            const cs = getComputedStyle(sw);
            const cols = cs.gridTemplateColumns.split(" ").length;
            const cc = parseInt(cs.getPropertyValue("--card-c"), 10) || cols;
            const cr = parseInt(cs.getPropertyValue("--card-r"), 10) || 1;
            const cardCells = cc >= cols ? cols : cc * cr;
            const avail = Math.min(STARS.length, parseInt(cs.getPropertyValue("--max"), 10) || STARS.length);
            const n = Math.max(0, Math.floor((avail + cardCells) / cols) * cols - cardCells);
            $$(".tile", sw).forEach((t, i) => (t.hidden = i >= n));
        };
        fit();
        addEventListener("resize", fit);
    });

    // Hover/tap label for any tile.
    const tip = document.createElement("div");
    tip.className = "tip";
    tip.hidden = true;
    document.body.append(tip);
    const showTip = (t) => {
        tip.innerHTML = `<strong>${esc(t.dataset.name)}</strong>${t.dataset.role ? `<span>${esc(t.dataset.role)}</span>` : ""}`;
        tip.hidden = false;
        const r = t.getBoundingClientRect();
        const tw = tip.offsetWidth;
        tip.style.left = `${Math.max(8, Math.min(innerWidth - tw - 8, r.left + r.width / 2 - tw / 2))}px`;
        tip.style.top = `${r.bottom + 8 + scrollY}px`;
    };
    document.addEventListener("mouseover", (e) => {
        const t = e.target.closest(".tile");
        if (t) showTip(t);
        else tip.hidden = true;
    });
    document.addEventListener("click", (e) => {
        const t = e.target.closest(".tile");
        if (t) showTip(t);
    });

    // Names set as running text.
    $$("[data-names]").forEach((el) => {
        el.innerHTML = famous.map((f) => `<span>${esc(f.name)}</span>`).join(" ");
    });

    const cite = (q) => `<figcaption class="cite"><b>${esc(q.name)}</b><span>${esc(q.role)}</span></figcaption>`;
    const q1 = $("#q-feature");
    if (q1) q1.innerHTML = `<blockquote>${esc(D.featuredQuote.text)}</blockquote>${cite(D.featuredQuote)}`;
    const q2 = $("#q-obama");
    if (q2)
        q2.innerHTML = `<p class="q-label">Una carta que llegó a la Casa Blanca</p><blockquote>${esc(D.obamaQuote.text).replace(
            "I have forwarded one of them, along with your letter, to President Obama.",
            "<mark>I have forwarded one of them, along with your letter, to President Obama.</mark>",
        )}</blockquote>${cite(D.obamaQuote)}`;
    const qg = $("#q-grid");
    if (qg) qg.innerHTML = D.quotes.map((q) => `<li><blockquote>${esc(q.text)}</blockquote>${cite(q)}</li>`).join("");

    $$("[data-shelf]").forEach((shelf) => {
        const items = D.collections[shelf.dataset.shelf].slice(0, Number(shelf.dataset.limit) || undefined);
        shelf.innerHTML = items
            .map(([file, title, year]) => `<li class="book"><div class="cover"><img src="${D.bookPath}${file}" alt="" /></div><span class="b-title">${esc(title)}</span>${year ? `<span class="b-year">${esc(year)}</span>` : ""}</li>`)
            .join("");
    });

    const ll = $("#letters");
    if (ll) ll.innerHTML = D.letters.map((l) => `<li><time>${esc(l.date)}</time><b>${esc(l.name)}</b><span>${esc(l.role)}</span><q>${esc(l.text)}</q></li>`).join("");

    // Searchable people grid.
    const grid = $("#people");
    if (grid) {
        const all = [...famous, ...others];
        grid.innerHTML = all
            .map((f) => `<li class="person" data-q="${esc(fold(`${f.name} ${f.role}`))}"><div class="tile" data-name="${esc(f.name)}" data-role="${esc(f.role)}"><img src="${f.img}" alt="" /></div><span class="p-name">${esc(f.name)}</span></li>`)
            .join("");
        const count = $("#people-count");
        const input = $("#people-search");
        const update = () => {
            const q = fold(input.value.trim());
            let n = 0;
            $$(".person", grid).forEach((p) => {
                const ok = !q || p.dataset.q.includes(q);
                p.hidden = !ok;
                n += ok;
            });
            if (count) count.textContent = n;
        };
        if (input) input.addEventListener("input", update);
        if (count) count.textContent = all.length;
    }

    const form = $("#contact-form");
    if (form)
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const s = $(".form-status", form);
            s.textContent = form.checkValidity() ? "Gracias. Le responderemos en breve." : "Complete nombre, correo y mensaje.";
            if (form.checkValidity()) form.reset();
        });

    const toggle = $(".menu-toggle");
    if (toggle)
        toggle.addEventListener("click", () => {
            const open = toggle.getAttribute("aria-expanded") !== "true";
            toggle.setAttribute("aria-expanded", String(open));
            document.body.classList.toggle("nav-open", open);
        });
})();
