/* =====================================================
 DSERVICES - UNIVERSAL BUSINESS MANAGEMENT
 FILE: biashara.js
 VERSION: 1.0.0
===================================================== */

(function () {
"use strict";

/* =====================================================
 1. CONFIGURATION
===================================================== */

const BUSINESS_CONFIG = {
  green: "#4b5320",
  orange: "#f28c28",
  blue: "#087f8c",
  background: "#f4f6f8",
  white: "#ffffff",
  text: "#263238",
  muted: "#7b8794",
  border: "#e5e9ed"
};


/* =====================================================
 2. DATA
===================================================== */

const BUSINESS_DATA = {
  sales: 0,
  expenses: 0,
  profit: 0,
  capital: 0,
  debts: 0,
  products: 0,
  stockValue: 0,
  lowStock: 0,
  customers: 0,

  topProducts: [],
  lowStockProducts: [],
  recentActivities: []
};


/* =====================================================
 3. HELPERS
===================================================== */

const money = value => {
  return "Tsh " + Number(value || 0).toLocaleString("en-US");
};

const number = value => {
  return Number(value || 0).toLocaleString("en-US");
};

const $ = id => document.getElementById(id);


/* =====================================================
 4. USER NAME
===================================================== */

function getBusinessUserName() {

  const user =
    window.currentUser ||
    window.currentUserData ||
    window.user ||
    {};

  const fullName =
    user.FULL_NAME ||
    user.fullName ||
    user.NAME ||
    user.name ||
    user.JINA ||
    user.jina ||
    "";

  if (!fullName) return "MTUMIAJI";

  const names = String(fullName)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (names.length === 1) {
    return names[0].toUpperCase();
  }

  return (
    names[0] + " " + names[names.length - 1]
  ).toUpperCase();
}


/* =====================================================
 5. CSS STYLES
===================================================== */

function businessStyles() {

  if ($("businessDashboardStyles")) return;

  const style = document.createElement("style");

  style.id = "businessDashboardStyles";

  style.textContent = `

  .biz-dashboard {
    margin-top:-12px;
    padding:10px 2px 25px;
    font-family:Arial,sans-serif;
    color:${BUSINESS_CONFIG.text};
  }

  .biz-welcome {
    background:linear-gradient(120deg,#4b5320,#68752d);
    color:white;
    padding:17px;
    border-radius:12px;
    margin-bottom:14px;
    display:flex;
    justify-content:space-between;
    align-items:center;
    gap:10px;
  }

  .biz-welcome h2 {
    margin:0;
    font-size:18px;
    font-weight:700;
  }

  .biz-welcome p {
    margin:6px 0 0;
    font-size:12px;
    opacity:.9;
  }

  .biz-status {
    background:rgba(255,255,255,.16);
    padding:7px 10px;
    border-radius:20px;
    font-size:10px;
    white-space:nowrap;
  }

  .biz-section-title {
    font-size:14px;
    font-weight:700;
    margin:17px 0 10px;
    color:${BUSINESS_CONFIG.green};
  }

  /* STAT CARDS */

  .biz-stats {
    display:grid;
    grid-template-columns:repeat(3,minmax(0,1fr));
    gap:10px;
    margin-bottom:15px;
  }

  .biz-card {
    background:white;
    border:1px solid ${BUSINESS_CONFIG.border};
    border-radius:11px;
    padding:12px 9px;
    min-width:0;
    box-shadow:0 2px 7px rgba(0,0,0,.035);
    cursor:pointer;
    transition:.2s;
  }

  .biz-card:active {
    transform:scale(.97);
  }

  .biz-card-icon {
    width:30px;
    height:30px;
    display:flex;
    justify-content:center;
    align-items:center;
    border-radius:9px;
    font-size:16px;
    margin-bottom:9px;
    background:#f1f3e9;
  }

  .biz-card-label {
    font-size:10px;
    color:${BUSINESS_CONFIG.muted};
    line-height:1.4;
    min-height:27px;
  }

  .biz-card-value {
    font-size:clamp(11px,2.7vw,16px);
    font-weight:700;
    margin-top:5px;
    overflow-wrap:anywhere;
    color:${BUSINESS_CONFIG.text};
  }

  .biz-card.orange {
    border-bottom:3px solid ${BUSINESS_CONFIG.orange};
  }

  .biz-card.green {
    border-bottom:3px solid ${BUSINESS_CONFIG.green};
  }

  .biz-card.blue {
    border-bottom:3px solid ${BUSINESS_CONFIG.blue};
  }

  /* PANELS */

  .biz-panel {
    background:white;
    border:1px solid ${BUSINESS_CONFIG.border};
    border-radius:12px;
    padding:13px;
    margin-bottom:13px;
    box-shadow:0 2px 7px rgba(0,0,0,.025);
  }

  .biz-panel-header {
    display:flex;
    justify-content:space-between;
    align-items:center;
    gap:8px;
    margin-bottom:12px;
  }

  .biz-panel-header h3 {
    margin:0;
    font-size:13px;
    color:${BUSINESS_CONFIG.green};
  }

  .biz-period {
    display:flex;
    gap:6px;
    flex-wrap:wrap;
  }

  .biz-period select,
  .biz-period button {
    border:1px solid ${BUSINESS_CONFIG.border};
    background:white;
    padding:7px 8px;
    border-radius:7px;
    font-size:10px;
    color:${BUSINESS_CONFIG.text};
  }

  .biz-period button.active {
    background:${BUSINESS_CONFIG.green};
    color:white;
  }

  .biz-finance-grid {
    display:grid;
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:9px;
  }

  .biz-finance-item {
    background:#f7f8f6;
    padding:11px;
    border-radius:9px;
  }

  .biz-finance-item small {
    font-size:10px;
    color:${BUSINESS_CONFIG.muted};
  }

  .biz-finance-item strong {
    display:block;
    font-size:14px;
    margin-top:6px;
    overflow-wrap:anywhere;
  }

  .biz-chart {
    display:flex;
    align-items:flex-end;
    gap:9px;
    height:125px;
    padding:10px 4px 0;
    border-bottom:1px solid ${BUSINESS_CONFIG.border};
  }

  .biz-chart-column {
    flex:1;
    display:flex;
    flex-direction:column;
    align-items:center;
    justify-content:flex-end;
    height:100%;
    min-width:0;
  }

  .biz-bar {
    width:65%;
    min-height:3px;
    border-radius:5px 5px 0 0;
  }

  .biz-bar.sales {
    background:${BUSINESS_CONFIG.green};
  }

  .biz-bar.expenses {
    background:${BUSINESS_CONFIG.orange};
  }

  .biz-bar.profit {
    background:${BUSINESS_CONFIG.blue};
  }

  .biz-chart-column small {
    font-size:9px;
    color:${BUSINESS_CONFIG.muted};
    margin-top:6px;
  }

  .biz-legend {
    display:flex;
    flex-wrap:wrap;
    gap:12px;
    margin-top:12px;
    font-size:10px;
  }

  .biz-legend span {
    display:flex;
    align-items:center;
    gap:5px;
  }

  .biz-dot {
    width:8px;
    height:8px;
    border-radius:50%;
    display:inline-block;
  }

  /* TABLE */

  .biz-table-wrap {
    overflow-x:auto;
  }

  .biz-table {
    width:100%;
    border-collapse:collapse;
    font-size:11px;
    min-width:330px;
  }

  .biz-table th {
    background:#f5f6f2;
    color:${BUSINESS_CONFIG.green};
    text-align:left;
    padding:10px 8px;
  }

  .biz-table td {
    padding:10px 8px;
    border-bottom:1px solid ${BUSINESS_CONFIG.border};
  }

  .biz-empty {
    text-align:center;
    color:${BUSINESS_CONFIG.muted};
    padding:20px 8px;
    font-size:11px;
  }

  .biz-stock-badge {
    background:#fff1df;
    color:#b56a13;
    padding:4px 7px;
    border-radius:10px;
    font-size:10px;
  }

  .biz-link {
    color:${BUSINESS_CONFIG.orange};
    font-size:10px;
    font-weight:700;
    cursor:pointer;
    border:0;
    background:none;
  }

  .biz-activity {
    display:flex;
    align-items:center;
    gap:10px;
    padding:10px 0;
    border-bottom:1px solid ${BUSINESS_CONFIG.border};
    font-size:11px;
  }

  .biz-activity:last-child {
    border-bottom:0;
  }

  .biz-activity-icon {
    width:31px;
    height:31px;
    background:#f1f3e9;
    border-radius:9px;
    display:flex;
    align-items:center;
    justify-content:center;
  }

  .biz-activity-info {
    flex:1;
    min-width:0;
  }

  .biz-activity-info small {
    display:block;
    color:${BUSINESS_CONFIG.muted};
    margin-top:4px;
  }

  @media(max-width:360px) {

    .biz-stats {
      gap:6px;
    }

    .biz-card {
      padding:9px 6px;
    }

    .biz-card-label {
      font-size:9px;
    }

    .biz-card-value {
      font-size:11px;
    }

  }

  `;

  document.head.appendChild(style);
}


/* =====================================================
 6. STAT CARDS
===================================================== */

function renderStats(data) {

  const cards = [

    {
      icon:"💰",
      label:"MTaji wa biashara",
      value:money(data.capital),
      color:"green",
      menu:"FEDHA"
    },

    {
      icon:"🛒",
      label:"Jumla ya mauzo",
      value:money(data.sales),
      color:"orange",
      menu:"MAUZO"
    },

    {
      icon:"📉",
      label:"Matumizi",
      value:money(data.expenses),
      color:"blue",
      menu:"MAPATO NA MATUMIZI"
    },

    {
      icon:"📈",
      label:"Faida",
      value:money(data.profit),
      color:"green",
      menu:"TAARIFA"
    },

    {
      icon:"📦",
      label:"Bidhaa zote",
      value:number(data.products),
      color:"orange",
      menu:"BIDHAA"
    },

    {
      icon:"⚠️",
      label:"Stock ndogo",
      value:number(data.lowStock),
      color:"blue",
      menu:"STOO"
    }

  ];

  return cards.map(card => `

    <div class="biz-card ${card.color}"
         onclick="window.openModuleFromDashboard &&
         window.openModuleFromDashboard('${card.menu}')">

      <div class="biz-card-icon">${card.icon}</div>

      <div class="biz-card-label">${card.label}</div>

      <div class="biz-card-value">${card.value}</div>

    </div>

  `).join("");
}


/* =====================================================
 7. FINANCIAL SUMMARY
===================================================== */

function renderFinance(data) {

  return `

  <div class="biz-panel">

    <div class="biz-panel-header">

      <h3>💵 Muhtasari wa fedha</h3>

      <div class="biz-period">

        <select id="bizYear"></select>

        <select id="bizMonth"></select>

      </div>

    </div>

    <div class="biz-period" style="margin-bottom:12px">

      <button class="active" data-period="month">
        MWEZI
      </button>

      <button data-period="today">
        LEO
      </button>

      <button data-period="week">
        WIKI
      </button>

    </div>

    <div class="biz-finance-grid">

      <div class="biz-finance-item">
        <small>Mapato</small>
        <strong id="bizIncome">${money(data.sales)}</strong>
      </div>

      <div class="biz-finance-item">
        <small>Matumizi</small>
        <strong id="bizExpenses">${money(data.expenses)}</strong>
      </div>

      <div class="biz-finance-item">
        <small>Faida</small>
        <strong id="bizProfit">${money(data.profit)}</strong>
      </div>

      <div class="biz-finance-item">
        <small>Madeni</small>
        <strong id="bizDebts">${money(data.debts)}</strong>
      </div>

    </div>

  </div>

  `;
}


/* =====================================================
 8. BUSINESS CHART
===================================================== */

function renderChart() {

  const bars = [
    {label:"JAN",height:35},
    {label:"FEB",height:50},
    {label:"MAR",height:65},
    {label:"APR",height:45},
    {label:"MEI",height:75},
    {label:"JUN",height:55},
    {label:"JUL",height:85},
    {label:"AGO",height:60},
    {label:"SEP",height:70},
    {label:"OKT",height:45},
    {label:"NOV",height:80},
    {label:"DES",height:55}
  ];

  return `

  <div class="biz-panel">

    <div class="biz-panel-header">
      <h3>📊 Mwenendo wa biashara</h3>
    </div>

    <div class="biz-chart">

      ${bars.map(bar => `

        <div class="biz-chart-column">

          <div class="biz-bar sales"
               style="height:${bar.height}%">
          </div>

          <small>${bar.label}</small>

        </div>

      `).join("")}

    </div>

    <div class="biz-legend">
      <span>
        <i class="biz-dot"
           style="background:${BUSINESS_CONFIG.green}">
        </i>
        Mauzo
      </span>
    </div>

  </div>

  `;
}


/* =====================================================
 9. TOP PRODUCTS
===================================================== */

function renderTopProducts(data) {

  const products = data.topProducts || [];

  return `

  <div class="biz-panel">

    <div class="biz-panel-header">

      <h3>🏆 Bidhaa zinazouza zaidi</h3>

      <button class="biz-link"
        onclick="window.openModuleFromDashboard &&
        window.openModuleFromDashboard('BIDHAA')">
        Tazama zote →
      </button>

    </div>

    <div class="biz-table-wrap">

      <table class="biz-table">

        <thead>
          <tr>
            <th>Bidhaa</th>
            <th>Zilizouzwa</th>
            <th>Mauzo</th>
          </tr>
        </thead>

        <tbody>

          ${products.length ? products.map(p => `

            <tr>
              <td>${p.name || "-"}</td>
              <td>${number(p.sold)}</td>
              <td>${money(p.sales)}</td>
            </tr>

          `).join("") : `

            <tr>
              <td colspan="3" class="biz-empty">
                Hakuna taarifa za bidhaa bado.
              </td>
            </tr>

          `}

        </tbody>

      </table>

    </div>

  </div>

  `;
}


/* =====================================================
 10. LOW STOCK
===================================================== */

function renderLowStock(data) {

  const products = data.lowStockProducts || [];

  return `

  <div class="biz-panel">

    <div class="biz-panel-header">

      <h3>⚠️ Bidhaa zinazokaribia kuisha</h3>

      <button class="biz-link"
        onclick="window.openModuleFromDashboard &&
        window.openModuleFromDashboard('STOO')">
        Angalia stoo →
      </button>

    </div>

    ${products.length ? products.map(p => `

      <div class="biz-activity">

        <div class="biz-activity-icon">📦</div>

        <div class="biz-activity-info">
          <strong>${p.name || "-"}</strong>
          <small>Stock iliyobaki</small>
        </div>

        <span class="biz-stock-badge">
          ${number(p.stock)}
        </span>

      </div>

    `).join("") : `

      <div class="biz-empty">
        Hakuna taarifa za stock ndogo bado.
      </div>

    `}

  </div>

  `;
}


/* =====================================================
 11. RECENT ACTIVITIES
===================================================== */

function renderActivities(data) {

  const activities = data.recentActivities || [];

  return `

  <div class="biz-panel">

    <div class="biz-panel-header">
      <h3>🕒 Shughuli za hivi karibuni</h3>
    </div>

    ${activities.length ? activities.map(a => `

      <div class="biz-activity">

        <div class="biz-activity-icon">
          ${a.icon || "📋"}
        </div>

        <div class="biz-activity-info">
          <strong>${a.title || "Shughuli"}</strong>
          <small>${a.date || ""}</small>
        </div>

        <span>${a.amount || ""}</span>

      </div>

    `).join("") : `

      <div class="biz-empty">
        Hakuna shughuli zilizorekodiwa bado.
      </div>

    `}

  </div>

  `;
}


/* =====================================================
 12. DATE FILTERS
===================================================== */

function setupBusinessDates() {

  const year = $("bizYear");
  const month = $("bizMonth");

  if (!year || !month) return;

  const now = new Date();

  const currentYear = now.getFullYear();

  for (let y = currentYear; y >= currentYear - 10; y--) {

    year.innerHTML += `
      <option value="${y}">${y}</option>
    `;

  }

  const months = [
    "JAN","FEB","MAR","APR","MEI","JUN",
    "JUL","AGO","SEP","OKT","NOV","DES"
  ];

  month.innerHTML = months.map((m,i) => `

    <option value="${i}"
      ${i === now.getMonth() ? "selected" : ""}>
      ${m}
    </option>

  `).join("");

  document.querySelectorAll("[data-period]")
    .forEach(button => {

      button.addEventListener("click", function() {

        document.querySelectorAll("[data-period]")
          .forEach(b => b.classList.remove("active"));

        this.classList.add("active");

        const period = this.dataset.period;

        if (typeof window.onBusinessPeriodChange === "function") {

          window.onBusinessPeriodChange({
            year: Number(year.value),
            month: Number(month.value),
            period: period
          });

        }

      });

    });

  [year,month].forEach(input => {

    input.addEventListener("change", function() {

      if (typeof window.onBusinessPeriodChange === "function") {

        window.onBusinessPeriodChange({
          year: Number(year.value),
          month: Number(month.value),
          period: "month"
        });

      }

    });

  });

}


/* =====================================================
 13. MAIN DASHBOARD
===================================================== */

window.renderBiasharaDashboard = function(workspace, data = {}) {

  if (!workspace) return;

  businessStyles();

  const business = {
    ...BUSINESS_DATA,
    ...data
  };

  const userName = getBusinessUserName();

  workspace.innerHTML = `

    <div class="biz-dashboard">

      <!-- WELCOME -->

      <div class="biz-welcome">

        <div>

          <h2>
            Karibu, ${userName}
          </h2>

          <p>
            Muhtasari wa shughuli za biashara yako.
          </p>

        </div>

        <div class="biz-status">
          ● BIASHARA
        </div>

      </div>


      <!-- STAT CARDS -->

      <div class="biz-stats">

        ${renderStats(business)}

      </div>


      <!-- FINANCIAL SUMMARY -->

      ${renderFinance(business)}


      <!-- CHART -->

      ${renderChart()}


      <!-- TOP PRODUCTS -->

      ${renderTopProducts(business)}


      <!-- LOW STOCK -->

      ${renderLowStock(business)}


      <!-- ACTIVITIES -->

      ${renderActivities(business)}

    </div>

  `;

  setupBusinessDates();

};


/* =====================================================
 14. END
===================================================== */

console.log("DSERVICES BUSINESS DASHBOARD LOADED");

})();