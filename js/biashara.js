/* =============================
   DSERVICES - BIASHARA DASHBOARD
   FILE: biashara.js
   VERSION: 1.1.0
   DATA INTEGRATION:
==================================== */
(function () {
  "use strict";

  const CFG = {
    green: "#4b5320",
    green2: "#64752a",
    orange: "#f28c28",
    bg: "#f4f6f8",
    text: "#20251c",
    muted: "#687064",
    border: "#e2e6df",
    refreshMs: 60000
  };

  const MONTHS = [
    "JANUARI", "FEBRUARI", "MACHI", "APRILI", "MEI", "JUNI",
    "JULAI", "AGOSTI", "SEPTEMBA", "OKTOBA", "NOVEMBA", "DESEMBA"
  ];

  const money = n => "TSh " + (Number(n) || 0).toLocaleString("en-US");
  const num = n => (Number(n) || 0).toLocaleString("en-US");
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));

  function dateOf(value) {
    if (!value) return null;
    const d = value instanceof Date ? new Date(value) : new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  function isoDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }
  function startOfDay(d) {
    const x = new Date(d); x.setHours(0,0,0,0); return x;
  }
  function endOfDay(d) {
    const x = new Date(d); x.setHours(23,59,59,999); return x;
  }
  function validStatus(row) {
    return !["CANCELLED", "CANCELED", "VOID", "IMEFUTWA", "DELETED"].includes(
      String(row.status || row.STATUS || "").toUpperCase()
    );
  }
  function getUserName() {
    const u = window.currentUser || window.currentUserData || window.user || {};
    const full = u.FULL_NAME || u.fullName || u.NAME || u.name || u.JINA || u.jina || "";
    const parts = String(full).trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "Mtumiaji";
    const proper = s => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
    return proper(parts[0]) + (parts.length > 1 ? " " + proper(parts[parts.length - 1]) : "");
  }

  function styles() {
    if (document.getElementById("dsBizStyles")) return;
    const style = document.createElement("style");
    style.id = "dsBizStyles";
    style.textContent = `
      .biz-dashboard{margin:-12px 0 24px;padding:0;color:${CFG.text};font-family:inherit}
      .biz-welcome{display:flex;align-items:center;justify-content:space-between;gap:12px;background:linear-gradient(110deg,${CFG.green},#65772a);color:#fff;border-radius:14px;padding:15px 18px;margin-bottom:12px}
      .biz-welcome h2{font-size:19px;margin:0 0 4px;font-weight:800}.biz-welcome p{margin:0;font-size:12px;opacity:.9}
      .biz-status{background:#fff;color:${CFG.green};font-size:11px;font-weight:800;border-radius:20px;padding:7px 12px;white-space:nowrap}
      .biz-period{background:#fff;border:1px solid ${CFG.border};border-radius:14px;padding:11px;margin-bottom:13px;box-shadow:0 2px 8px #18220b08}
      .biz-period-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}
      .biz-period-btn{border:1px solid ${CFG.border};border-radius:10px;background:#f7f8fa;color:#252a22;padding:10px 5px;font-weight:800;font-size:12px;cursor:pointer}
      .biz-period-btn.active{background:${CFG.orange};border-color:${CFG.orange};color:#fff}
      .biz-period-bottom{display:flex;align-items:center;justify-content:space-between;gap:9px;margin-top:10px}
      .biz-date-range{display:flex;align-items:center;gap:7px;flex-wrap:wrap;color:${CFG.muted};font-size:12px}
      .biz-date-range input,.biz-filter-select{border:1px solid #d8ddd5;border-radius:9px;background:#fff;color:${CFG.text};padding:9px 10px;min-width:0}
      .biz-refresh{border:0;border-radius:9px;background:${CFG.green};color:#fff;padding:10px 15px;font-weight:700;cursor:pointer}
      .biz-panel{background:#fff;border:1px solid ${CFG.border};border-radius:14px;overflow:hidden;margin-bottom:13px;box-shadow:0 2px 9px #17210b08}
      .biz-panel-title{display:flex;align-items:center;gap:9px;background:${CFG.green};color:#fff;padding:10px 14px;font-weight:800;font-size:15px}
      .biz-panel-body{padding:12px}
      .biz-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
      .biz-stat{position:relative;min-width:0;overflow:hidden;border:1px solid #e5e9e1;border-radius:12px;padding:13px 12px;background:linear-gradient(135deg,#f0f8f1,#fff)}
      .biz-stat:nth-child(2),.biz-stat:nth-child(5){background:linear-gradient(135deg,#fff2e7,#fff)}
      .biz-stat:nth-child(3),.biz-stat:nth-child(6){background:linear-gradient(135deg,#f5f3e8,#fff)}
      .biz-stat-label{font-size:12px;color:#485044;margin-bottom:7px;line-height:1.3}
      .biz-stat-value{font-size:clamp(14px,2.2vw,21px);font-weight:900;overflow-wrap:anywhere}
      .biz-stat-icon{font-size:21px;margin-bottom:6px}
      .biz-two-col{display:grid;grid-template-columns:1fr 1.1fr;gap:12px}
      .biz-track-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
      .biz-track-label{font-size:14px;font-weight:800}
      .biz-product-select{appearance:auto;border:1px solid #dfe4dc;border-radius:10px;background:#fff;color:${CFG.green};font-weight:800;padding:9px 12px;min-width:112px;max-width:100%;box-shadow:0 1px 3px #0000000a}
      .biz-track-note{font-size:11px;color:${CFG.muted};margin:8px 0 10px}
      .biz-track-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
      .biz-track-item{border-bottom:1px solid #edf0eb;padding:8px 2px;display:flex;align-items:center;justify-content:space-between;gap:7px;font-size:12px}
      .biz-track-item strong{text-align:right;font-size:13px}
      .biz-analysis-row{display:grid;grid-template-columns:minmax(90px,1fr) minmax(60px,1.4fr) 38px;gap:8px;align-items:center;padding:9px 0;border-bottom:1px solid #edf0eb;font-size:12px}
      .biz-bar{height:10px;border-radius:10px;background:#e8ebe7;overflow:hidden}.biz-bar span{display:block;height:100%;border-radius:10px;background:${CFG.green}}
      .biz-activity-wrap{overflow:auto}
      .biz-table{width:100%;border-collapse:collapse;min-width:520px;font-size:12px}
      .biz-table th,.biz-table td{padding:9px 8px;text-align:left;border-bottom:1px solid #e9ece7;white-space:nowrap}
      .biz-table th{background:#f4f6f2;color:#39412f}
      .biz-promo{height:100%;min-height:180px;border-radius:14px;background:linear-gradient(145deg,${CFG.green},#344016);color:#fff;padding:20px;display:flex;flex-direction:column;justify-content:center;position:relative;overflow:hidden}
      .biz-promo:after{content:"";position:absolute;height:13px;left:-10px;right:-10px;bottom:12px;background:${CFG.orange};transform:rotate(-5deg)}
      .biz-promo h3{font-size:20px;margin:0 0 8px}.biz-promo p{font-size:13px;line-height:1.5;margin:0;max-width:260px}
      .biz-empty{padding:18px;text-align:center;color:${CFG.muted};font-size:13px}
      .biz-hidden{display:none!important}
      @media(max-width:650px){
        .biz-period-tabs{grid-template-columns:repeat(3,minmax(0,1fr))}
        .biz-period-btn{font-size:11px;padding:9px 3px}
        .biz-period-bottom{align-items:flex-start}
        .biz-date-range{flex:1}
        .biz-date-range input{width:100%;max-width:145px}
        .biz-two-col{grid-template-columns:1fr}
        .biz-stats{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
        .biz-stat{padding:10px 8px}
        .biz-stat-label{font-size:10px}.biz-stat-value{font-size:13px}
        .biz-welcome{padding:13px}.biz-welcome h2{font-size:16px}
      }
      @media(max-width:370px){
        .biz-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
        .biz-track-grid{grid-template-columns:1fr}
      }`;
    document.head.appendChild(style);
  }

  function getPeriodRange(period, year, month, from, to) {
    const now = new Date();
    let a, b;
    if (period === "TODAY") { a = startOfDay(now); b = endOfDay(now); }
    else if (period === "YEAR") { a = new Date(year,0,1); b = new Date(year,11,31,23,59,59,999); }
    else if (period === "ALL") { a = new Date(2000,0,1); b = endOfDay(now); }
    else if (period === "CUSTOM") { a = startOfDay(dateOf(from) || now); b = endOfDay(dateOf(to) || now); }
    else { a = new Date(year,month,1); b = new Date(year,month+1,0,23,59,59,999); }
    return {start:a,end:b};
  }

  function inRange(row, range) {
    const d = dateOf(row.date || row.DATE || row.createdAt || row.timestamp);
    return d && d >= range.start && d <= range.end && validStatus(row);
  }
  function productId(row) {
    return String(row.productId ?? row.PRODUCT_ID ?? row.product_id ?? row.id ?? "");
  }
  function qty(row) { return Number(row.quantity ?? row.qty ?? row.QTY ?? 0) || 0; }
  function amount(row, fallback) {
    return Number(row.total ?? row.amount ?? row.TOTAL ?? row.AMOUNT ??
      (qty(row) * Number(row[fallback] || 0))) || 0;
  }

  function calc(data, range) {
    const sales = (data.sales || []).filter(r => inRange(r,range));
    const purchases = (data.purchases || []).filter(r => inRange(r,range));
    const expenses = (data.expenses || []).filter(r => inRange(r,range));
    const revenue = sales.reduce((s,r)=>s+amount(r,"unitPrice"),0);
    const purchaseCost = purchases.reduce((s,r)=>s+amount(r,"unitCost"),0);
    const otherExpenses = expenses.reduce((s,r)=>s+Number(r.amount || r.AMOUNT || 0),0);
    const cogs = sales.reduce((s,r)=>{
      const q=qty(r), cost=Number(r.unitCost ?? r.costPrice ?? r.averageCost ?? 0);
      return s + (Number(r.costOfGoodsSold) || q*cost);
    },0);
    const gross = revenue-cogs;
    const net = gross-otherExpenses;
    const debts = (data.debts || []).filter(validStatus).reduce((s,r)=>s+Number(r.amount||r.balance||0),0);
    const stockValue = (data.products || []).reduce((s,p)=>s+(Number(p.stock||0)*Number(p.averageCost||p.purchasePrice||0)),0);
    return {sales,purchases,expenses,revenue,purchaseCost,otherExpenses,cogs,gross,net,debts,stockValue};
  }

  function renderDashboard(workspace, data) {
    styles();
    const now = new Date();
    const state = {period:"MONTH", year:now.getFullYear(), month:now.getMonth(),
      from:isoDate(new Date(now.getFullYear(),now.getMonth(),1)), to:isoDate(now),
      product:"ALL"};
    const products = data.products || [];
    const productName = p => p.name || p.productName || p.PRODUCT_NAME || p.jina || "Bidhaa";
    const productKey = p => String(p.id ?? p.productId ?? p.PRODUCT_ID ?? "");
    const selectedProduct = () => products.find(p=>productKey(p)===state.product);
    const range = () => getPeriodRange(state.period,state.year,state.month,state.from,state.to);
    const summary = () => calc(data,range());

    workspace.innerHTML = `
      <div class="biz-dashboard">
        <section class="biz-welcome">
          <div><h2>Karibu, ${esc(getUserName())}</h2><p>Muhtasari wa shughuli za biashara yako.</p></div>
          <span class="biz-status">BIASHARA</span>
        </section>

        <section class="biz-period">
          <div class="biz-period-tabs">
            <button class="biz-period-btn" data-period="TODAY">▣ &nbsp; LEO</button>
            <button class="biz-period-btn active" data-period="MONTH">▦ &nbsp; MWEZI</button>
            <button class="biz-period-btn" data-period="YEAR">▥ &nbsp; MWAKA</button>
            <button class="biz-period-btn" data-period="ALL">∞ &nbsp; MIAKA YOTE</button>
            <button class="biz-period-btn" data-period="CUSTOM">▣ &nbsp; TAREHE MAALUMU</button>
          </div>
          <div class="biz-period-bottom">
            <div class="biz-date-range">
              <input type="date" id="bizFrom" value="${state.from}" aria-label="Tarehe ya kuanzia">
              <span>hadi</span>
              <input type="date" id="bizTo" value="${state.to}" aria-label="Tarehe ya mwisho">
              <select class="biz-filter-select" id="bizYear" aria-label="Mwaka">${Array.from({length:12},(_,i)=>now.getFullYear()-i).map(y=>`<option value="${y}" ${y===state.year?"selected":""}>${y}</option>`).join("")}</select>
              <select class="biz-filter-select" id="bizMonth" aria-label="Mwezi">${MONTHS.map((m,i)=>`<option value="${i}" ${i===state.month?"selected":""}>${m}</option>`).join("")}</select>
            </div>
            <button class="biz-refresh" id="bizRefresh">⟳ &nbsp; Sasisha</button>
          </div>
        </section>

        <section class="biz-panel">
          <div class="biz-panel-title">▥ &nbsp; Muhtasari wa Biashara</div>
          <div class="biz-panel-body"><div class="biz-stats" id="bizStats"></div></div>
        </section>

        <div class="biz-two-col">
          <section class="biz-panel">
            <div class="biz-panel-title biz-track-head">
              <span>⬡ &nbsp; Ufuatiliaji wa Bidhaa</span>
              <select id="bizProduct" class="biz-product-select" aria-label="Chagua bidhaa">
                <option value="ALL">Zote⌄</option>
                ${products.map(p=>`<option value="${esc(productKey(p))}">${esc(productName(p))}</option>`).join("")}
              </select>
            </div>
            <div class="biz-panel-body">
              <div class="biz-track-note" id="bizProductPeriod">Bidhaa zote · kipindi kilichochaguliwa</div>
              <div class="biz-track-grid" id="bizProductStats"></div>
              <div style="margin-top:10px;text-align:right">
                <button class="biz-refresh" id="bizViewProduct" type="button">Taarifa za bidhaa →</button>
              </div>
            </div>
          </section>

          <section class="biz-panel">
            <div class="biz-panel-title">▥ &nbsp; Uchambuzi wa Biashara</div>
            <div class="biz-panel-body" id="bizAnalysis"></div>
          </section>
        </div>

        <div class="biz-two-col" style="grid-template-columns:1.6fr 1fr">
          <section class="biz-panel">
            <div class="biz-panel-title">◷ &nbsp; Shughuli za Hivi Karibuni <span style="margin-left:auto;font-size:11px">Tazama zote →</span></div>
            <div class="biz-activity-wrap" id="bizActivities"></div>
          </section>
          <section class="biz-promo">
            <h3>Biashara Yako<br>Inaendelea Kukua!</h3>
            <p>Endelea kufuatilia, kupanga na kuongeza faida.</p>
            <strong style="margin-top:28px">DServices</strong>
          </section>
        </div>
      </div>`;

    const $ = id => workspace.querySelector("#"+id);

    function periodLabel() {
      if(state.period==="TODAY") return "Leo";
      if(state.period==="MONTH") return MONTHS[state.month]+" "+state.year;
      if(state.period==="YEAR") return "Mwaka "+state.year;
      if(state.period==="ALL") return "Tangu biashara ilipoanza";
      return state.from+" hadi "+state.to;
    }

    function renderStats() {
      const s=summary();
      const cards=[
        ["🛒","Jumla ya Mauzo",money(s.revenue)],
        ["🧺","Manunuzi (Gharama)",money(s.purchaseCost)],
        ["▣","Matumizi Mengine",money(s.otherExpenses)],
        ["📈","Faida Ghafi",money(s.gross)],
        ["🏆","Faida Halisi",money(s.net)],
        ["🤝","Madeni ya Wateja",money(s.debts)]
      ];
      $("bizStats").innerHTML=cards.map(c=>`<div class="biz-stat"><div class="biz-stat-icon">${c[0]}</div><div class="biz-stat-label">${c[1]}</div><div class="biz-stat-value">${c[2]}</div></div>`).join("");
    }

    function renderProductTracking() {
      const s=summary();
      const chosen=selectedProduct();
      const relevantSales=s.sales.filter(r=>state.product==="ALL"||productId(r)===state.product);
      const relevantPurchases=s.purchases.filter(r=>state.product==="ALL"||productId(r)===state.product);
      const soldQty=relevantSales.reduce((a,r)=>a+qty(r),0);
      const boughtQty=relevantPurchases.reduce((a,r)=>a+qty(r),0);
      const revenue=relevantSales.reduce((a,r)=>a+amount(r,"unitPrice"),0);
      const cost=relevantSales.reduce((a,r)=>a+(Number(r.costOfGoodsSold)||qty(r)*Number(r.unitCost??r.costPrice??r.averageCost??chosen?.averageCost??chosen?.purchasePrice??0)),0);
      const stock=chosen ? Number(chosen.stock||0) :
        products.reduce((a,p)=>a+Number(p.stock||0),0);
      const purchaseValue=relevantPurchases.reduce((a,r)=>a+amount(r,"unitCost"),0);
      const gross=revenue-cost;
      $("bizProductPeriod").textContent=(chosen?productName(chosen):"Bidhaa zote")+" · "+periodLabel();
      const rows=[
        ["Bidhaa zilizonunuliwa",num(boughtQty)],
        ["Bidhaa zilizouzwa",num(soldQty)],
        ["Stock iliyopo",num(stock)],
        ["Gharama ya manunuzi",money(purchaseValue)],
        ["Thamani ya mauzo",money(revenue)],
        ["Faida ghafi",money(gross)]
      ];
      $("bizProductStats").innerHTML=rows.map(r=>`<div class="biz-track-item"><span>${r[0]}</span><strong>${r[1]}</strong></div>`).join("");
      $("bizViewProduct").textContent=chosen?"Fungua taarifa za "+productName(chosen)+" →":"Tazama bidhaa zote →";
    }

    function renderAnalysis() {
      const sales=(data.sales||[]).filter(validStatus);
      const totals={};
      sales.forEach(r=>{
        const id=productId(r);
        totals[id]=(totals[id]||0)+amount(r,"unitPrice");
      });
      const ranked=products.map(p=>({name:productName(p),value:totals[productKey(p)]||0}))
        .sort((a,b)=>b.value-a.value).slice(0,5);
      const max=Math.max(1,...ranked.map(x=>x.value));
      $("bizAnalysis").innerHTML=ranked.length?ranked.map((r,i)=>`
        <div class="biz-analysis-row"><span>${esc(r.name)}</span><div class="biz-bar"><span style="width:${Math.max(2,r.value/max*100)}%"></span></div><strong>${Math.round(r.value/max*100)}%</strong></div>
      `).join(""):`<div class="biz-empty">Taarifa za bidhaa zitaonekana baada ya kuingiza mauzo.</div>`;
    }

    function renderActivities() {
      const rows=(data.activities||[]).slice().sort((a,b)=>(dateOf(b.date)||0)-(dateOf(a.date)||0)).slice(0,6);
      $("bizActivities").innerHTML=rows.length?`<table class="biz-table"><thead><tr><th>Tarehe</th><th>Aina</th><th>Maelezo</th><th>Kiasi</th><th>Kiasi (TSh)</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.date||"")}</td><td>${esc(r.type||"")}</td><td>${esc(r.description||"")}</td><td>${esc(r.quantity??"-")}</td><td>${money(r.amount)}</td></tr>`).join("")}</tbody></table>`:`<div class="biz-empty">Hakuna shughuli za kuonyesha bado.</div>`;
    }

    function renderAll() {
      workspace.querySelectorAll("[data-period]").forEach(b=>b.classList.toggle("active",b.dataset.period===state.period));
      $("bizYear").classList.toggle("biz-hidden",!["YEAR","MONTH"].includes(state.period));
      $("bizMonth").classList.toggle("biz-hidden",state.period!=="MONTH");
      $("bizFrom").classList.toggle("biz-hidden",state.period!=="CUSTOM");
      $("bizTo").classList.toggle("biz-hidden",state.period!=="CUSTOM");
      renderStats(); renderProductTracking(); renderAnalysis(); renderActivities();
    }

    workspace.querySelectorAll("[data-period]").forEach(btn=>btn.addEventListener("click",()=>{
      state.period=btn.dataset.period;
      if(state.period==="MONTH"){state.year=now.getFullYear();state.month=now.getMonth();}
      if(state.period==="YEAR")state.year=now.getFullYear();
      if(state.period==="CUSTOM"){state.from=isoDate(now);state.to=isoDate(now);$("bizFrom").value=state.from;$("bizTo").value=state.to;}
      renderAll();
    }));
    $("bizYear").addEventListener("change",e=>{state.year=Number(e.target.value);renderAll();});
    $("bizMonth").addEventListener("change",e=>{state.month=Number(e.target.value);renderAll();});
    $("bizFrom").addEventListener("change",e=>{state.from=e.target.value;state.period="CUSTOM";renderAll();});
    $("bizTo").addEventListener("change",e=>{state.to=e.target.value;state.period="CUSTOM";renderAll();});
    $("bizProduct").addEventListener("change",e=>{state.product=e.target.value;renderProductTracking();});
    $("bizRefresh").addEventListener("click",()=>{
      if(typeof window.refreshBusinessDashboard==="function") window.refreshBusinessDashboard();
      else renderAll();
    });
    $("bizViewProduct").addEventListener("click",()=>{
      if(typeof window.openBusinessProductDetails==="function") {
        window.openBusinessProductDetails(state.product,range());
      } else if(typeof window.openModuleFromDashboard==="function") {
        window.openModuleFromDashboard("BIDHAA");
      } else {
        alert("Sehemu ya taarifa za kina za bidhaa itaunganishwa kwenye menyu ya BIDHAA.");
      }
    });

    renderAll();
  }

  window.renderBiasharaDashboard = function(workspace, data = {}) {
    if (!workspace) return;
    renderDashboard(workspace, data || {});
  };

  console.log("DSERVICES BIASHARA DASHBOARD LOADED");
})(); 
'''
path = Path('/mnt/data/biashara.js')
path.write_text(js, encoding='utf-8')
print(path, len(js), "bytes")
