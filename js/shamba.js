"use strict";

(() => {

  /* ===============================
     MAZAO & MIFUGO SMART DASHBOARD
     VERSION 1.0
  ================================= */
  const STYLE_ID = "sh-smart-dashboard-styles";
  const css = `

  .sh{
    display:grid;
    gap:12px;
    color:#252525;
    width:100%;
  }

  /* WELCOME CARD */
  .sh-hero{
    background:#0077B6;
    color:#fff;
    border-radius:12px;
    padding:10px 14px;
    border-bottom:3px solid #f28c28;
  }

  .sh-hero small{
    display:block;
    opacity:.92;
    font-size:11px;
    line-height:1.4;
  }

  .sh-hero b{
    display:block;
    font-size:24px;
    font-weight:800;
    margin:2px 0 6px;
    line-height:1.2;
  }

.sh-hero-grid{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:5px;
  text-align:center;
}

.sh-hero-item{
  font-size:11px;
  color:#fff;
}

.sh-hero-item strong{
  display:block;
  font-size:22px;
  font-weight:800;
  margin-top:3px;
}

  /* FARM STAGES */
  .sh-stages{
    display:grid;
    grid-template-columns:repeat(4,1fr);
    gap:5px;
    font-size:11px;
    text-align:center;
    margin-top:8px;
  }

  .sh-stages span{
    border-top:4px solid #ffffff50;
    padding-top:5px;
    opacity:.8;
  }

  .sh-stages .on{
    border-color:#f28c28;
    font-weight:bold;
    opacity:1;
  }

  /* STATISTICS */
  .sh-stats{
    display:grid;
    grid-template-columns:repeat(4,minmax(0,1fr));
    gap:8px;
    background:transparent;
    border:none;
    border-radius:0;
  }

  .sh-stats div{
    background:#fff;
    border:1px solid #dfe4dc;
    border-radius:11px;
    padding:12px 5px;
    font-size:11px;
    color:#687078;
    text-align:center;
    display:flex;
    flex-direction:column;
    justify-content:center;
    align-items:center;
    min-width:0;
    overflow-wrap:anywhere;
  }

  .sh-stats strong{
    display:block;
    font-size:21px;
    font-weight:800;
    color:#0077B6;
    margin-top:5px;
    text-align:center;
    line-height:1.2;
    overflow-wrap:anywhere;
  }

  /* BOXES */
  .sh-box{
    background:#fff;
    border:1px solid #dfe4dc;
    border-radius:12px;
    padding:13px;
    min-width:0;
  }

  .sh-box h3{
    margin:0 0 12px;
    font-size:14px;
    color:#0077B6;
    font-weight:800;
  }

  /* BAR CHART */
  .sh-row{
    display:grid;
    grid-template-columns:90px 1fr 45px;
    gap:8px;
    align-items:center;
    font-size:12px;
    margin-top:10px;
  }

  .sh-row i{
    display:block;
    height:9px;
    border-radius:5px;
    background:#eef0ea;
    overflow:hidden;
  }

  .sh-row i u{
    display:block;
    height:100%;
    background:#f28c28;
    border-radius:5px;
    text-decoration:none;
  }

  .sh-row em{
    text-align:right;
    font-style:normal;
    font-weight:bold;
  }

  /* QUICK ACTIONS */
  .sh-actions{
    display:grid;
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:8px;
  }

  .sh-actions button{
    min-height:44px;
    padding:8px;
    border:1px solid #0077B6;
    border-radius:10px;
    background:#fff;
    color:#0077B6;
    font-size:12px;
    font-weight:bold;
    cursor:pointer;
    transition:.2s;
  }

  .sh-actions button:active{
    background:#0077B6;
    color:#fff;
  }

  /* MOBILE */
  @media(max-width:480px){

    .sh{
      gap:10px;
    }

    .sh-hero{
      padding:9px 12px;
    }

    .sh-hero b{
      font-size:22px;
    }

    .sh-stats{
      grid-template-columns:repeat(2,minmax(0,1fr));
    }

    .sh-stats div{
      min-height:70px;
      padding:10px 5px;
    }

    .sh-stats strong{
      font-size:22px;
    }

    .sh-row{
      grid-template-columns:75px 1fr 40px;
    }

  }

  `;

  /* ==========================
     INJECT CSS
  ============================= */
  if(!document.getElementById(STYLE_ID)){

    const style = document.createElement("style");

    style.id = STYLE_ID;
    style.textContent = css;

    document.head.appendChild(style);

  }

  /* =======================
     HELPERS
  =========================== */
  const el = (tag,cls,text) => {
    const node = document.createElement(tag);

    if(cls) node.className = cls;

    if(text !== undefined){
      node.textContent = text;
    }

    return node;

  };

  const show = v =>
    v === undefined || v === null || v === ""
      ? "—"
      : String(v);

  /* =============================
     STATISTICS
  ================================= */
  function stats(list){
    const wrap = el("div","sh-stats");

    list.forEach(([label,value]) => {

      const item = el("div","",label);

      item.appendChild(
        el("strong","",show(value))
      );

      wrap.appendChild(item);

    });

    return wrap;

  }

  /* ============================
     BAR CHART
  ============================== */
  function bars(title,rows = [],emptyText){

    const box = el("section","sh-box");

    box.appendChild(
      el("h3","",title)
    );

    if(!rows.length){

      box.appendChild(
        el("div","",emptyText)
      );

    }

    const max = Math.max(
      1,
      ...rows.map(r => Number(r.value) || 0)
    );

    rows.forEach(r => {

      const row = el("div","sh-row");

      const track = el("i");

      const fill = el("u");

      fill.style.width =
        Math.max(0,Number(r.value) || 0) / max * 100 + "%";

      track.appendChild(fill);

      row.append(
        el("span","",r.name),
        track,
        el("em","",show(r.value))
      );

      box.appendChild(row);

    });

    return box;

  }

  /* =========================
     QUICK ACTIONS
  =========================== */
  function actions(list){
    const wrap = el("div","sh-actions");

    list.forEach(([label,page]) => {

      const button = el("button","",label);

      button.type = "button";

      button.addEventListener("click",() => {

        if(typeof window.openMenuPage === "function"){

          window.openMenuPage({
            label:page,
            page:page
          });

        }else{

          console.error(
            "openMenuPage haijapatikana kwenye DServices."
          );

        }

      });

      wrap.appendChild(button);

    });

    return wrap;

  }

  /* ================================
     MAZAO DASHBOARD
  ================================== */
  window.renderMazaoDashboard = (workspace,d = {}) => {
    if(!workspace) return;

    const root = el("div","sh");

    /* WELCOME */

    const hero = el("section","sh-hero");

    hero.append(
      el("small","","Msimu wa sasa"),
      el("b","",d.msimu || "Haujawekwa")
    );

    /* FARM STAGES */

    const stages = el("div","sh-stages");

    ["Kupanda","Palizi","Kukua","Mavuno"].forEach((name,i) => {

      stages.appendChild(
        el(
          "span",
          i < (Number(d.hatua) || 0) ? "on" : "",
          name
        )
      );

    });

    hero.appendChild(stages);

    /* DASHBOARD CONTENT */
    root.append(

      hero,

      stats([
        ["Ekari zilizolimwa",d.ekari],
        ["Mavuno",d.mavuno],
        ["Mauzo (TZS)",d.mauzo],
        ["Matumizi (TZS)",d.matumizi]
      ]),

      bars(
        "Akiba ghalani",
        d.ghala,
        "Hakuna mazao ghalani. Ongeza kupitia Ghala."
      ),

      actions([
        ["Rekodi mavuno","MAVUNO"],
        ["Fungua ghala","GHALA"],
        ["Rekodi mauzo","MAUZO"],
        ["Rekodi matumizi","MATUMIZI"]
      ])

    );

    workspace.replaceChildren(root);

  };

  /* ============================
     MIFUGO DASHBOARD
  ================================ */
  window.renderMifugoDashboard = (workspace,d = {}) => {
    if(!workspace) return;

    const root = el("div","sh");

    /* WELCOME */

    /* WELCOME */
const hero = el("section","sh-hero");
const heroGrid = el("div","sh-hero-grid");

[
  ["Jumla ya Mifugo",d.jumla],
  ["Inahitaji Matibabu",d.wagonjwa]
].forEach(([label,value]) => {

  const item = el("div","sh-hero-item");

  item.append(
    el("div","",label),
    el("strong","",show(value))
  );

  heroGrid.appendChild(item);

});

hero.appendChild(heroGrid);

    /* DASHBOARD CONTENT */
    root.append(

      hero,

      bars(
        "Mifugo kwa aina",
        d.aina,
        "Hakuna mifugo. Sajili kupitia Utambulisho."
      ),

      stats([
        ["Uzalishaji leo",d.uzalishaji],
        ["Wenye mimba",d.mimba],
        ["Mapato (TZS)",d.mapato],
        ["Matumizi (TZS)",d.matumizi]
      ]),

      actions([
        ["Sajili mfugo","UTAMBULISHO"],
        ["Rekodi matibabu","AFYA & MATIBABU"],
        ["Rekodi uzalishaji","UZALISHAJI"],
        ["Rekodi uzazi","UZAZI"]
      ])

    );

    workspace.replaceChildren(root);

  };

})();