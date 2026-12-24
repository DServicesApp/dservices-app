"use strict";
(() => {
  const css = `
  .sh{display:grid;gap:14px;color:#252525}
  .sh-hero{background:#4b5320;color:#fff;border-radius:18px 18px 6px 6px;padding:18px;border-bottom:4px solid #f28c28}
  .sh-hero small{display:block;opacity:.85}
  .sh-hero b{display:block;font-size:30px;margin:4px 0 14px}
  .sh-stages{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;font-size:11px;text-align:center}
  .sh-stages span{border-top:6px solid #ffffff40;padding-top:6px}
  .sh-stages .on{border-color:#f28c28;font-weight:bold}
  .sh-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));background:#fff;border:1px solid #dfe4dc;border-radius:12px}
  .sh-stats div{padding:14px;font-size:12px;color:#687078}
  .sh-stats strong{display:block;font-size:21px;color:#4b5320;margin-top:4px;overflow-wrap:anywhere}
  .sh-box{background:#fff;border:1px solid #dfe4dc;border-radius:12px;padding:14px}
  .sh-box h3{margin:0 0 12px;font-size:15px;color:#4b5320}
  .sh-row{display:grid;grid-template-columns:90px 1fr 45px;gap:8px;align-items:center;font-size:13px;margin-top:9px}
  .sh-row i{display:block;height:10px;border-radius:5px;background:#eef0ea;overflow:hidden}
  .sh-row i u{display:block;height:100%;background:#f28c28}
  .sh-row em{text-align:right;font-style:normal}
  .sh-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .sh-actions button{min-height:48px;border:1px solid #4b5320;border-radius:10px;background:#fff;color:#4b5320;font-weight:bold}`;

  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const show = v => v === undefined || v === null || v === "" ? "—" : String(v);

  function stats(list) {
    const wrap = el("div", "sh-stats");
    list.forEach(([label, value]) => {
      const item = el("div", "", label);
      item.appendChild(el("strong", "", show(value)));
      wrap.appendChild(item);
    });
    return wrap;
  }

  // rows: [{ name, value }]
  function bars(title, rows = [], emptyText) {
    const box = el("section", "sh-box");
    box.appendChild(el("h3", "", title));
    if (!rows.length) box.appendChild(el("div", "", emptyText));
    const max = Math.max(1, ...rows.map(r => Number(r.value) || 0));
    rows.forEach(r => {
      const row = el("div", "sh-row");
      const track = el("i");
      const fill = el("u");
      fill.style.width = (Number(r.value) || 0) / max * 100 + "%";
      track.appendChild(fill);
      row.append(el("span", "", r.name), track, el("em", "", show(r.value)));
      box.appendChild(row);
    });
    return box;
  }

  function actions(list) {
    const wrap = el("div", "sh-actions");
    list.forEach(([label, page]) => {
      const button = el("button", "", label);
      button.type = "button";
      button.addEventListener("click", () => openMenuPage({ label: page, page }));
      wrap.appendChild(button);
    });
    return wrap;
  }

  window.renderMazaoDashboard = (workspace, d = {}) => {
    const root = el("div", "sh");
    const hero = el("section", "sh-hero");
    hero.append(el("small", "", "Msimu wa sasa"), el("b", "", d.msimu || "Haujawekwa"));
    const stages = el("div", "sh-stages");
    // d.hatua: 1 = Kupanda ... 4 = Mavuno
    ["Kupanda", "Palizi", "Kukua", "Mavuno"].forEach((name, i) =>
      stages.appendChild(el("span", i < (d.hatua || 0) ? "on" : "", name)));
    hero.appendChild(stages);

    root.append(
      hero,
      stats([["Ekari zilizolimwa", d.ekari], ["Mavuno", d.mavuno],
             ["Mauzo (TZS)", d.mauzo], ["Matumizi (TZS)", d.matumizi]]),
      bars("Akiba ghalani", d.ghala, "Hakuna mazao ghalani. Ongeza kupitia Ghala."),
      actions([["Rekodi mavuno", "MAVUNO"], ["Fungua ghala", "GHALA"],
               ["Rekodi mauzo", "MAUZO"], ["Rekodi matumizi", "MATUMIZI"]])
    );
    workspace.replaceChildren(root);
  };

  window.renderMifugoDashboard = (workspace, d = {}) => {
    const root = el("div", "sh");
    const hero = el("section", "sh-hero");
    hero.append(el("small", "", "Jumla ya mifugo"), el("b", "", show(d.jumla)),
                el("small", "", "Wanaohitaji matibabu: " + show(d.wagonjwa)));

    root.append(
      hero,
      bars("Mifugo kwa aina", d.aina, "Hakuna mifugo. Sajili kupitia Utambulisho."),
      stats([["Uzalishaji leo", d.uzalishaji], ["Wenye mimba", d.mimba],
             ["Mapato (TZS)", d.mapato], ["Matumizi (TZS)", d.matumizi]]),
      actions([["Sajili mfugo", "UTAMBULISHO"], ["Rekodi matibabu", "AFYA & MATIBABU"],
               ["Rekodi uzalishaji", "UZALISHAJI"], ["Rekodi uzazi", "UZAZI"]])
    );
    workspace.replaceChildren(root);
  };
})();
