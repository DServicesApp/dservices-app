"use strict";
(() => {
  const MANAGERS = ["OWNER", "ACCOUNT_OWNER", "ADMIN"];
  const TEACHERS = ["USER", "TEACHER", "MWALIMU"];

  const role = () => String(window.currentUser?.role || window.currentUser?.ROLE || "")
    .trim().toUpperCase().replace(/[\s-]+/g, "_");

  // Menyu zinazoruhusiwa kwa kila nafasi
  window.rmsPages = () => {
    if (MANAGERS.includes(role()))
      return ["MUHTASARI", "WEKA TAARIFA", "UCHAKATAJI", "MATOKEO", "RIPOTI", "MPANGILIO"];
    if (TEACHERS.includes(role()))
      return ["MUHTASARI", "WEKA TAARIFA", "MATOKEO"];
    return [];
  };

  const style = document.createElement("style");
  style.textContent = `
  .rm{display:grid;gap:14px;color:#252525}
  .rm-hero{background:#4b5320;color:#fff;border-radius:16px;padding:18px;display:flex;gap:16px;align-items:center}
  .rm-ring{width:96px;height:96px;flex:0 0 96px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#f28c28 var(--p),#ffffff33 0)}
  .rm-ring b{width:72px;height:72px;border-radius:50%;background:#4b5320;display:grid;place-items:center;font-size:20px}
  .rm-hero h3{margin:0 0 6px;font-size:18px}
  .rm-hero p{margin:0;font-size:13px}
  .rm-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px}
  .rm-stats div,.rm-box{background:#fff;border:1px solid #dfe4dc;border-radius:12px;padding:13px}
  .rm-stats div{font-size:12px;color:#687078}
  .rm-stats strong{display:block;font-size:22px;color:#4b5320}
  .rm-box h3{margin:0 0 10px;font-size:15px;color:#4b5320}
  .rm-task{padding:10px 0;border-top:1px solid #eef0ea;font-size:13px}
  .rm-task small{float:right}
  .rm-task progress{width:100%;height:8px;accent-color:#f28c28}
  .rm-grades{display:flex;gap:8px;height:130px;align-items:flex-end;text-align:center;font-size:12px}
  .rm-grades div{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end}
  .rm-grades i{background:#4b5320;border-radius:6px 6px 0 0;margin:3px 0}
  .rm-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .rm-actions button{min-height:48px;border:0;border-radius:10px;background:#f28c28;color:#252525;font-weight:bold}`;
  document.head.appendChild(style);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const show = v => v ?? "—";

  /* data = {
       mtihani, progress (0-100), wanafunzi, masomo, wastani, ufaulu,
       kazi: [{ darasa, somo, zilizowekwa, jumla }],
       madaraja: { A, B, C, D, F }
     }
     Server itume data ya mwalimu husika tu. */
  window.renderRmsDashboard = (workspace, data = {}) => {
    const pages = window.rmsPages();
    if (!pages.length) {
      workspace.textContent = "Huna ruhusa ya kuona matokeo.";
      return;
    }
    const boss = MANAGERS.includes(role());
    const root = el("div", "rm");

    const hero = el("section", "rm-hero");
    const ring = el("div", "rm-ring");
    const pct = Math.max(0, Math.min(100, Number(data.progress) || 0));
    ring.style.setProperty("--p", pct + "%");
    ring.appendChild(el("b", "", data.progress == null ? "—" : pct + "%"));
    const info = el("div");
    info.append(
      el("h3", "", data.mtihani || "Hakuna mtihani uliochaguliwa"),
      el("p", "", boss ? "Alama zilizowekwa shule nzima" : "Alama ulizoweka kwenye masomo yako"));
    hero.append(ring, info);

    const stats = el("div", "rm-stats");
    [[boss ? "Wanafunzi" : "Wanafunzi wako", data.wanafunzi],
     [boss ? "Masomo" : "Masomo yako", data.masomo],
     ["Wastani", data.wastani],
     ["Ufaulu (%)", data.ufaulu]].forEach(([label, value]) => {
      const card = el("div", "", label);
      card.appendChild(el("strong", "", show(value)));
      stats.appendChild(card);
    });

    const tasks = el("section", "rm-box");
    tasks.appendChild(el("h3", "", boss ? "Maendeleo ya uwekaji alama" : "Kazi zako"));
    if (!data.kazi?.length) tasks.appendChild(el("div", "", "Hakuna masomo yaliyopangwa bado."));
    (data.kazi || []).forEach(k => {
      const row = el("div", "rm-task", k.darasa + ", " + k.somo);
      row.appendChild(el("small", "", k.zilizowekwa + "/" + k.jumla));
      const bar = el("progress");
      bar.max = Number(k.jumla) || 1;
      bar.value = Number(k.zilizowekwa) || 0;
      row.appendChild(bar);
      tasks.appendChild(row);
    });

    const chart = el("section", "rm-box");
    chart.appendChild(el("h3", "", "Mgawanyo wa madaraja"));
    const grades = el("div", "rm-grades");
    const counts = ["A", "B", "C", "D", "F"].map(g => Number(data.madaraja?.[g]) || 0);
    const max = Math.max(1, ...counts);
    ["A", "B", "C", "D", "F"].forEach((g, i) => {
      const col = el("div", "", String(counts[i]));
      const bar = el("i");
      bar.style.height = counts[i] / max * 70 + "%";
      col.append(bar, el("span", "", g));
      grades.appendChild(col);
    });
    chart.appendChild(grades);

    const labels = {
      "WEKA TAARIFA": "Weka alama", "UCHAKATAJI": "Chakata matokeo",
      "MATOKEO": "Angalia matokeo", "RIPOTI": "Fungua ripoti", "MPANGILIO": "Mpangilio"
    };
    const actions = el("div", "rm-actions");
    pages.filter(p => labels[p]).forEach(page => {
      const b = el("button", "", labels[page]);
      b.type = "button";
      b.addEventListener("click", () => openMenuPage({ label: page, page }));
      actions.appendChild(b);
    });

    root.append(hero, actions, stats, tasks, chart);
    workspace.replaceChildren(root);
  };
})();
