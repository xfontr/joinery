// Lab data: real projects and blocks, with made-up runs so every state shows.
const PROJECTS = [
    {
        id: "testimonios",
        title: "Testimonios para la Historia",
        active: true,
        done: 24,
        total: 30,
        diary: "2026-12-20 · estimate · #716 · 5 SP, about 1 h from pick to PR",
        waiting: [{ n: 713, title: "Review the build as a whole", block: "build-review" }],
        inflight: [
            {
                n: 745,
                title: "Volume 15 and the Covid volume's own term are missing",
                block: "libro-page",
                run: { state: "working", kind: "this window", age: "4m" },
            },
            {
                n: 750,
                title: "List the 78 prologues by volume",
                block: "prologos-page",
                run: { state: "working", kind: "unattended", age: "12m" },
            },
        ],
        ready: [{ n: 751, title: "Show all 116 letters on one page", block: "reconocimientos-page" }],
        canFile: [{ block: "cutover-runbook", title: "Cutover runbook" }],
        blocked: [{ n: 752, title: "Go live", block: "go-live", by: 713 }],
    },
    {
        id: "marina-roustan",
        title: "Marina Roustan",
        done: 31,
        total: 33,
        diary: "2026-12-18 · friction · #690 · consent banner shifted the hero on iOS",
        waiting: [],
        inflight: [
            {
                n: 741,
                title: "Keep the phone menu inside the safe area",
                block: "quality-sweep",
                run: { state: "needs-you", kind: "unattended", age: "38m", note: "halted: commented on #741" },
            },
        ],
        ready: [],
        canFile: [{ block: "ai-review", title: "AI review" }],
        blocked: [],
    },
    {
        id: "alba-tomico",
        title: "Alba Tomico",
        done: 17,
        total: 26,
        diary: "2026-12-17 · estimate · #702 · 8 SP, about 1 h 40 min",
        waiting: [],
        inflight: [
            {
                n: 738,
                title: "Book a session from the therapy page",
                block: "contacto-page",
                run: { state: "finished", kind: "unattended", age: "6m", unread: true, note: "PR #749 open" },
            },
        ],
        ready: [
            { n: 739, title: "Write the about page", block: "sobre-mi-page" },
            { n: 740, title: "Publications index", block: "articulos-page" },
        ],
        canFile: [{ block: "cutover-runbook", title: "Cutover runbook" }],
        blocked: [],
    },
    { id: "huella-legal", title: "Huella Legal", done: 58, total: 58, waiting: [], inflight: [], ready: [], canFile: [], blocked: [] },
    {
        id: "developer-portal-front-door",
        title: "Developer portal front door",
        done: 14,
        total: 14,
        waiting: [],
        inflight: [],
        ready: [],
        canFile: [],
        blocked: [],
    },
];

const RUN = {
    working: { icon: "loading codicon-modifier-spin", color: "c-blue", word: "working" },
    "needs-you": { icon: "warning", color: "c-yellow", word: "needs you" },
    finished: { icon: "pass-filled", color: "c-green", word: "finished" },
};

const FEATURES = [
    ["All projects and their queues", { a: "One root per project, queues under it", b: "Projects view", c: "Other projects list" }, "0050 v1", "v1"],
    ["Active project first", { a: "The branch's project is the top root, expanded", b: "First group in Now, expanded in Projects", c: "The large card at the top" }, "Owner", "v1"],
    ["Tickets in flight with their run state", { a: "In flight under each project, icon per state", b: "The Now view, across projects", c: "In flight rows with chips" }, "Owner", "v1"],
    ["Summary line: needs you · running · new", { a: "View message above the tree", b: "Now view message", c: "Chips at the top" }, "Benchmark", "v1"],
    ["Count badge on the activity icon", { a: "Runs that need you", b: "Runs that need you", c: "Runs that need you" }, "Benchmark", "v1"],
    ["Unread dot: finished since you looked", { a: "Blue dot on the row", b: "Blue dot on the row", c: "\"new\" chip" }, "Benchmark", "v1"],
    ["Project rollup: its worst state as its icon", { a: "Project root icon", b: "Projects view roots", c: "Other projects icons" }, "Benchmark", "v1"],
    ["File a block", { a: "Inline + on a Can file row", b: "Inline + in Projects", c: "File button" }, "0050 v1", "v1"],
    ["Pick: worktree → window with Claude on /start-issue", { a: "Inline ▷ on a Ready row", b: "Inline ▷ in Projects", c: "Pick button" }, "0050 v1", "v1"],
    ["Run unattended: /ship-issue, capped by joinery.maxRuns", { a: "Inline ⏩ on a Ready row", b: "Inline ⏩ in Projects", c: "Run button" }, "0050 v1", "v1"],
    ["Open a run's window and attach", { a: "Inline window icon on an In flight row", b: "Inline in Now", c: "Open button" }, "0050 v1", "v1"],
    ["Status bar: the branch's ticket, click for its brief", { a: "#745 on the left", b: "#745 on the left", c: "#745 on the left" }, "0050 v1", "v1"],
    ["Status bar: running count, yellow when a run needs you", { a: "Left, after the ticket", b: "Left, after the ticket", c: "Left, after the ticket" }, "Benchmark", "v1"],
    ["Red CI on the branch's PR", { a: "Red status bar item", b: "Red status bar item", c: "Red status bar item" }, "0050 later", "later"],
    ["Inbox of owner gates across projects", { a: "Waiting on you root above the projects", b: "Top group in Now", c: "Waiting on you card" }, "0050 later", "v1"],
    ["The project's latest diary line", { a: "Dim line under the project", b: "Dim line under the project", c: "Footer line on the card" }, "0050 later", "drop"],
];

const LEDE = {
    a: "A · One tree. Every project is a root, with the current branch's project first and expanded. A one-line summary sits above the tree. Native TreeView only. Inline actions show on hover or selection, as VS Code does.",
    b: "B · Now + Projects. Two stacked native views: Now holds everything moving or waiting on you, grouped by project with the active one first, and Projects is the full map underneath. Structure and live state are split, as in Nx Console.",
    c: "C · Webview home. One HTML view: summary chips, a card for the active project with visible buttons, and a compact list of the others. Freer layout, but its own styling and keyboard handling to build.",
};

let direction = "b";
let later = false;
const open = new Set(["p:testimonios", "q:testimonios:waiting", "q:testimonios:inflight", "q:testimonios:ready", "q:testimonios:canFile", "q:testimonios:blocked", "now:testimonios", "now:marina-roustan", "now:alba-tomico", "now:inbox", "inbox"]);
const $ = (s) => document.querySelector(s);
const ic = (name, color = "") => `<i class="codicon codicon-${name} ${color}"></i>`;

function worst(p) {
    const states = p.inflight.map((t) => t.run.state);
    if (states.includes("needs-you")) return ["warning", "c-yellow"];
    if (p.waiting.length) return ["account", "c-yellow"];
    if (states.includes("working")) return ["loading codicon-modifier-spin", "c-blue"];
    if (p.inflight.some((t) => t.run.unread)) return ["pass-filled", "c-green"];
    if (p.done === p.total) return ["pass", "c-dim"];

    return ["circle-large-outline", "c-dim"];
}

function counts(p) {
    const parts = [];
    if (p.waiting.length) parts.push(`${p.waiting.length} waiting on you`);
    if (p.inflight.length) parts.push(`${p.inflight.length} in flight`);
    if (p.ready.length) parts.push(`${p.ready.length} ready`);
    if (p.canFile.length) parts.push(`${p.canFile.length} to file`);

    return parts.length ? parts.join(" · ") : `done ${p.done}/${p.total}`;
}

function totals() {
    const runs = PROJECTS.flatMap((p) => p.inflight.map((t) => t.run));

    return {
        needs: runs.filter((r) => r.state === "needs-you").length,
        running: runs.filter((r) => r.state === "working").length,
        fresh: runs.filter((r) => r.unread).length,
        gates: PROJECTS.reduce((n, p) => n + p.waiting.length, 0),
    };
}

function row({ key, depth, icon, label, desc = "", inline = [], unread = false, cls = "", twisty }) {
    const tw = twisty === undefined ? "" : open.has(key) ? "chevron-down" : "chevron-right";

    return `<div class="row ${cls} ${twisty !== undefined ? "is-clickable" : ""}" data-key="${key || ""}" style="padding-left:${8 + depth * 8}px">
        <span class="twisty" ${twisty !== undefined ? `data-toggle="${key}"` : ""}>${tw ? ic(tw) : ""}</span>
        <span class="icon">${icon || ""}</span>
        <span class="label">${label}</span>${unread ? '<span class="unread" title="Finished since you looked"></span>' : ""}
        <span class="desc">${desc}</span>
        <span class="inline">${inline.join("")}</span>
    </div>`;
}

const act = (name, icon, title, arg) =>
    `<span class="icon-btn" data-action="${name}" data-arg="${arg}" title="${title}">${ic(icon)}</span>`;

function ticketRow(p, t, queue, depth) {
    const num = `<span class="num">#${t.n}</span>${t.title}`;

    if (queue === "inflight") {
        const r = RUN[t.run.state];

        return row({
            key: `t:${t.n}`,
            depth,
            icon: ic(r.icon, r.color),
            label: num,
            desc: `${r.word} · ${t.run.kind} · ${t.run.age}${t.run.note ? ` · ${t.run.note}` : ""}`,
            unread: t.run.unread,
            inline: [act("attach", "window", "Open its window and attach", t.n), act("issue", "link-external", "Open the issue", t.n)],
        });
    }

    if (queue === "waiting") return row({ key: `t:${t.n}`, depth, icon: ic("account", "c-yellow"), label: num, desc: t.block, inline: [act("issue", "link-external", "Open the issue", t.n)] });
    if (queue === "ready")
        return row({
            key: `t:${t.n}`,
            depth,
            icon: ic("issue-opened", "c-dim"),
            label: num,
            desc: t.block,
            inline: [act("pick", "play", "Pick: worktree + Claude on /start-issue", t.n), act("ship", "run-all", "Run unattended: /ship-issue", t.n)],
        });
    if (queue === "blocked") return row({ key: `t:${t.n}`, depth, icon: ic("circle-slash", "c-dim"), label: num, desc: `blocked by #${t.by}`, cls: "is-dim" });

    return row({ key: `f:${p.id}:${t.block}`, depth, icon: ic("issue-draft", "c-dim"), label: t.title, desc: t.block, inline: [act("file", "add", "File this block", `${p.id} ${t.block}`)] });
}

const QUEUES = [
    ["waiting", "Waiting on you"],
    ["inflight", "In flight"],
    ["ready", "Ready"],
    ["canFile", "Can file"],
    ["blocked", "Blocked"],
];

function projectRows(p, depth) {
    const [icon, color] = worst(p);
    const key = `p:${p.id}`;
    let html = row({
        key,
        depth,
        icon: ic(icon, color),
        label: p.active ? `<b>${p.id}</b>` : p.id,
        desc: (p.active ? "this branch · " : "") + counts(p),
        twisty: true,
        cls: p.done === p.total ? "is-dim" : "",
    });
    if (!open.has(key)) return html;
    if (later && p.diary) html += row({ depth: depth + 1, icon: ic("book", "c-dim"), label: `${p.diary}<i class="later-tag">later</i>`, cls: "is-diary" });

    for (const [q, name] of QUEUES) {
        const items = p[q];
        if (!items.length) continue;
        const qk = `q:${p.id}:${q}`;
        html += row({ key: qk, depth: depth + 1, label: name, desc: String(items.length), twisty: true });
        if (open.has(qk)) html += items.map((t) => ticketRow(p, t, q, depth + 2)).join("");
    }

    if (p.done === p.total) html += row({ depth: depth + 1, icon: ic("check-all", "c-dim"), label: `All ${p.total} blocks done`, cls: "is-dim" });

    return html;
}

function message() {
    const t = totals();
    const parts = [];
    if (t.needs) parts.push(`<b class="c-yellow">${t.needs} needs you</b>`);
    if (t.gates) parts.push(`<span class="c-yellow">${t.gates} waiting on you</span>`);
    if (t.running) parts.push(`<span class="c-blue">${t.running} running</span>`);
    if (t.fresh) parts.push(`<span class="c-green">${t.fresh} finished</span>`);

    return parts.join(" · ");
}

const titleBar = (title) => `<div class="sb-title">${title}<span class="actions">
    <span class="icon-btn" title="Refresh">${ic("refresh")}</span>
    <span class="icon-btn" title="Collapse all">${ic("collapse-all")}</span>
    <span class="icon-btn" title="More">${ic("ellipsis")}</span></span></div>`;

function inboxRows(depth) {
    const gates = PROJECTS.flatMap((p) => p.waiting.map((t) => ({ p, t })));
    let html = row({ key: "inbox", depth, icon: ic("inbox", "c-yellow"), label: `Waiting on you<i class="later-tag">later</i>`, desc: `${gates.length} across projects`, twisty: true });
    if (open.has("inbox")) html += gates.map(({ p, t }) => ticketRow(p, t, "waiting", depth + 1).replace(`${t.block}</span>`, `${p.id} · ${t.block}</span>`)).join("");

    return html;
}

function renderA() {
    let html = titleBar("Joinery") + `<div class="view-head">${ic("chevron-down")}Workflows</div>`;
    html += `<div class="view-message">${message()}</div><div class="tree">`;
    if (later) html += inboxRows(0);
    html += PROJECTS.map((p) => projectRows(p, 0)).join("");

    return html + "</div>";
}

function renderB() {
    let html = titleBar("Joinery") + `<div class="view-head">${ic("chevron-down")}Now<span class="desc">across projects</span></div>`;
    html += `<div class="view-message">${message()}</div><div class="tree">`;

    for (const p of PROJECTS) {
        const live = [...p.waiting.map((t) => ["waiting", t]), ...p.inflight.map((t) => ["inflight", t])];
        if (!live.length) continue;
        const key = `now:${p.id}`;
        const [icon, color] = worst(p);
        html += row({ key, depth: 0, icon: ic(icon, color), label: p.active ? `<b>${p.id}</b>` : p.id, desc: p.active ? "this branch" : "", twisty: true });
        if (open.has(key)) html += live.map(([q, t]) => ticketRow(p, t, q, 1)).join("");
    }

    html += `</div><div class="view-head">${ic("chevron-down")}Projects<span class="desc">the full map</span></div><div class="tree">`;
    html += PROJECTS.map((p) => projectRows(p, 0)).join("");

    return html + "</div>";
}

function wvTicket(p, t, q) {
    if (q === "inflight") {
        const r = RUN[t.run.state];
        const chip = t.run.unread ? '<span class="chip new">new</span>' : "";

        return `<div class="wv-row">${ic(r.icon, r.color)}<span class="t"><b>#${t.n}</b> ${t.title}</span>${chip}
            <span class="meta">${r.word} · ${t.run.kind} · ${t.run.age}</span>
            <span class="btns"><button class="btn" data-action="attach" data-arg="${t.n}">Open</button></span></div>`;
    }

    if (q === "waiting")
        return `<div class="wv-row">${ic("account", "c-yellow")}<span class="t"><b>#${t.n}</b> ${t.title}</span>
            <span class="btns"><button class="btn" data-action="issue" data-arg="${t.n}">Open issue</button></span></div>`;
    if (q === "ready")
        return `<div class="wv-row">${ic("issue-opened", "c-dim")}<span class="t"><b>#${t.n}</b> ${t.title}</span>
            <span class="btns"><button class="btn primary" data-action="pick" data-arg="${t.n}">Pick</button><button class="btn" data-action="ship" data-arg="${t.n}">Run</button></span></div>`;
    if (q === "blocked") return `<div class="wv-row">${ic("circle-slash", "c-dim")}<span class="t c-dim"><b>#${t.n}</b> ${t.title}</span><span class="meta">blocked by #${t.by}</span></div>`;

    return `<div class="wv-row">${ic("issue-draft", "c-dim")}<span class="t">${t.title}</span><span class="meta">${t.block}</span>
        <span class="btns"><button class="btn" data-action="file" data-arg="${p.id} ${t.block}">File</button></span></div>`;
}

function renderC() {
    const t = totals();
    const active = PROJECTS.find((p) => p.active);
    let html = titleBar("Joinery") + '<div class="wv"><div class="wv-summary">';
    if (t.needs) html += `<span class="chip warn">${ic("warning")} ${t.needs} needs you</span>`;
    if (t.gates) html += `<span class="chip warn">${ic("account")} ${t.gates} waiting on you</span>`;
    if (t.running) html += `<span class="chip run">${ic("loading codicon-modifier-spin")} ${t.running} running</span>`;
    if (t.fresh) html += `<span class="chip new">${ic("pass-filled")} ${t.fresh} finished</span>`;
    html += "</div>";

    if (later) {
        const gates = PROJECTS.flatMap((p) => p.waiting.map((g) => ({ p, g })));
        html += `<div class="card"><div class="card-head"><h3>Waiting on you</h3><i class="later-tag">later</i><span class="sub">${gates.length} across projects</span></div><div class="card-sec">`;
        html += gates.map(({ p, g }) => wvTicket(p, g, "waiting")).join("") + "</div></div>";
    }

    html += `<div class="card is-active"><div class="card-head"><h3>${active.title}</h3><span class="sub">this branch · ${active.done}/${active.total} blocks</span></div>
        <div class="progress"><span style="width:${(active.done / active.total) * 100}%"></span></div>`;

    for (const [q, name] of QUEUES) {
        if (!active[q].length) continue;
        html += `<div class="card-sec"><h4>${name} · ${active[q].length}</h4>${active[q].map((x) => wvTicket(active, x, q)).join("")}</div>`;
    }

    if (later) html += `<div class="card-sec c-dim">${ic("book")} ${active.diary}</div>`;
    html += '</div><div class="card"><div class="card-head"><h3>Other projects</h3></div><div class="others">';

    for (const p of PROJECTS.filter((x) => !x.active)) {
        const [icon, color] = worst(p);

        const live = p.inflight.map((x) => {
            const r = RUN[x.run.state];

            return `<div class="wv-row" style="grid-column:2/4">${ic(r.icon, r.color)}<span class="t">#${x.n} ${x.title}</span>${x.run.unread ? '<span class="chip new">new</span>' : ""}<span class="meta">${r.word} · ${x.run.age}</span><span class="btns"><button class="btn" data-action="attach" data-arg="${x.n}">Open</button></span></div>`;
        });

        html += `<div class="other">${ic(icon, color)}<span>${p.title}</span><span class="counts">${counts(p)}</span>${live.join("")}</div>`;
    }

    return html + "</div></div></div>";
}

function renderStatus() {
    const t = totals();
    let html = `<span class="sb-item remote">${ic("remote")}</span>
        <span class="sb-item">${ic("git-branch")} feature/testimonios/745-volume-15…</span>
        <span class="sb-item is-clickable" data-action="brief" data-arg="745" title="Show the brief (pnpm issue:brief)">${ic("issue-opened")} #745</span>`;
    if (t.running) html += `<span class="sb-item is-clickable" data-action="focus" title="Show runs">${ic("loading codicon-modifier-spin")} ${t.running}</span>`;
    if (t.needs) html += `<span class="sb-item warn is-clickable" data-action="focus" title="A run stopped and needs you">${ic("warning")} ${t.needs} needs you</span>`;
    if (later) html += `<span class="sb-item err is-clickable" data-action="ci" title="CI on PR #747 (pnpm ci:failures)">${ic("error")} CI: lint failed</span>`;
    html += `<span class="sb-item right">Ln 12, Col 4</span><span class="sb-item">Spaces: 4</span><span class="sb-item">Vue</span><span class="sb-item">${ic("bell")}</span>`;
    $("#statusbar").innerHTML = html;
    $("#badge").textContent = t.needs ? String(t.needs) : "";
}

const CODE = [
    '<span class="k">&lt;script</span> <span class="t">setup</span> <span class="t">lang</span>=<span class="s">"ts"</span><span class="k">&gt;</span>',
    '<span class="k">const</span> VOLUME_PAGES = {',
    '    <span class="s">"volumen-14"</span>: <span class="s">"/volumen-14/"</span>,',
    '    <span class="cm">// volume 15 and the Covid volume go here</span>',
    "} <span class=\"k\">as const</span>;",
    "",
    '<span class="k">const</span> { data } = <span class="k">await</span> useFetch(<span class="s">`/api/books/${slug}`</span>);',
    '<span class="k">&lt;/script&gt;</span>',
];

let editor = "code";

function renderEditor() {
    const tabs = [`<span class="tab ${editor === "code" ? "is-on" : ""}">${ic("file-code")} [slug].vue</span>`];
    if (editor === "brief") tabs.push(`<span class="tab is-on">${ic("issue-opened")} #745 brief</span>`);
    $("#editor-tabs").innerHTML = tabs.join("");
    $("#editor-body").innerHTML =
        editor === "brief"
            ? `<div class="brief"><h1>#745 Volume 15 and the Covid volume's own term are missing from VOLUME_PAGES</h1>
                <div class="meta">open · bug · app:testimonios · In Progress · Testimonios para la Historia → libro-page</div>
                <pre>pnpm issue:brief 745

The volume 15 page /elementor-pagina-30407/ is the volume's only page on the live site,
and VOLUME_PAGES never listed it. Until it does, its term redirects to /.

Acceptance criteria
- [ ] Volume 15 renders at its own URL
- [ ] The Covid volume's term resolves to its page

Referenced: docs/decisions/0051-testimonios-content.md</pre></div>`
            : CODE.map((l, i) => `<div class="code-line"><span class="ln">${i + 1}</span><span>${l}</span></div>`).join("");
}

function toast(icon, color, text, cmd) {
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `${ic(icon, color)}<div>${text}${cmd ? `<code>${cmd}</code>` : ""}</div><span class="icon-btn close">${ic("close")}</span>`;
    el.querySelector(".close").onclick = () => el.remove();
    $("#toasts").prepend(el);
    setTimeout(() => el.remove(), 9000);
}

const ACTIONS = {
    file: (arg) => {
        const [project, block] = arg.split(" ");
        toast("pass-filled", "c-green", `Filed <b>${block}</b> in ${project} as #753.`, `pnpm workflow:file ${project} ${block} --yes`);
    },
    pick: (n) =>
        toast(
            "loading codicon-modifier-spin",
            "c-blue",
            `Picking #${n}: worktree ready, Claude started, opening its window…`,
            `git worktree add .claude/worktrees/${n}-… origin/master\npnpm worktree:prepare .claude/worktrees/${n}-…\nclaude --bg -n "#${n}" "/start-issue ${n}"\ncode -n .claude/worktrees/${n}-…  → claude attach <session>`,
        ),
    ship: (n) =>
        toast(
            "warning",
            "c-yellow",
            `#${n} not started: 1 unattended run is already going and <b>joinery.maxRuns</b> is 1. Run it anyway?`,
            `claude --bg -n "#${n}" "/ship-issue ${n}"`,
        ),
    attach: (n) => toast("window", "", `Opening the window on #${n}'s worktree and attaching to its session.`, `code -n .claude/worktrees/${n}-…\nclaude attach <session>   (from claude agents --json --cwd …)`),
    issue: (n) => toast("link-external", "", `Opening #${n} on GitHub.`),
    brief: () => {
        editor = "brief";
        renderEditor();
    },
    focus: () => toast("info", "c-blue", "Focuses the Joinery view on the runs."),
    ci: () => toast("error", "c-red", "PR #747: lint failed in @joinery/testimonios.", "pnpm ci:failures"),
};

function renderSidebar() {
    $("#sidebar").innerHTML = { a: renderA, b: renderB, c: renderC }[direction]();
}

function renderFeatures() {
    $("#features").innerHTML = FEATURES.map(
        ([name, where, src, decision]) =>
            `<tr><td>${name}</td><td>${where[direction]}</td><td class="src">${src}</td><td class="decision is-${decision}">${decision}</td></tr>`,
    ).join("");
}

function render() {
    $("#lede").textContent = LEDE[direction];
    renderSidebar();
    renderStatus();
    renderEditor();
    renderFeatures();
}

document.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-direction]");

    if (tab) {
        direction = tab.dataset.direction;
        document.querySelectorAll("[data-direction]").forEach((b) => b.classList.toggle("is-on", b === tab));
        render();

        return;
    }

    const action = e.target.closest("[data-action]");

    if (action) {
        e.stopPropagation();
        ACTIONS[action.dataset.action](action.dataset.arg);

        return;
    }

    const r = e.target.closest(".row");

    if (r && r.querySelector("[data-toggle]")) {
        const key = r.dataset.key;
        open.has(key) ? open.delete(key) : open.add(key);
        renderSidebar();

        return;
    }

    if (r) {
        document.querySelectorAll(".row.is-selected").forEach((x) => x.classList.remove("is-selected"));
        r.classList.add("is-selected");
    }
});

document.addEventListener("change", (e) => {
    if (e.target.id === "later") {
        later = e.target.checked;
        render();
    }
});

render();
