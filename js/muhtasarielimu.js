/* ======================================
   DSERVICES - ELIMU SMART DASHBOARD
   FILE: muhtasarielimu.js
   VERSION: 2.0.0
====================================== */

(function () {
  "use strict";

  /* =====================================
     DASHBOARD FILTER STATE
  ===================================== */

  let elimuDashboardYear = new Date().getFullYear();

  let elimuAttendanceMonth = new Date().getMonth() + 1;
  let elimuFinanceMonth = new Date().getMonth() + 1;
  let elimuTrendPeriod = "OCT-DEC";

  const ELIMU_MONTHS = [
    "JANUARI", "FEBRUARI", "MACHI", "APRILI",
    "MEI", "JUNI", "JULAI", "AGOSTI",
    "SEPTEMBA", "OKTOBA", "NOVEMBA", "DESEMBA"
  ];

  function elimuMonthOptions(selected) {
    return ELIMU_MONTHS.map((month, index) => `
      <option value="${index + 1}"
        ${Number(selected) === index + 1 ? "selected" : ""}>
        ${month}
      </option>
    `).join("");
  }

  function elimuYearOptions(selected) {
    const currentYear = new Date().getFullYear();

    let html = "";

    for (let year = currentYear - 5; year <= currentYear + 1; year++) {
      html += `
        <option value="${year}"
          ${Number(selected) === year ? "selected" : ""}>
          ${year}
        </option>
      `;
    }

    return html;
  }

  /* =====================================
     MENU IDS
  ===================================== */

  const MENU_IDS = {
    WATUMISHI: "MOD006",
    WANAFUNZI: "MOD007",
    MAHUDHURIO: "MOD008",
    MALIPO: "MOD010",
    MATUMIZI: "MOD011",
    HALI_YA_MICHANGO: "MOD012",
    TAALUMA: "MOD009",
    TAARIFA: "MOD013"
  };

  /* =====================================
     HELPER FUNCTIONS
  ===================================== */

  function text(value) {
    return String(value ?? "").trim();
  }

  function escapeHTML(value) {
    return text(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function number(value) {
    if (value === undefined || value === null || value === "") {
      return null;
    }

    const parsed = Number(value);

    return Number.isFinite(parsed) ? parsed : null;
  }

  function fmt(value) {
    const parsed = number(value);

    return parsed === null
      ? "—"
      : parsed.toLocaleString("en-US");
  }

  function money(value) {
    const parsed = number(value);

    return parsed === null
      ? "—"
      : "TZS " + parsed.toLocaleString("en-US");
  }

  function percent(value) {
    const parsed = number(value);

    return parsed === null
      ? "—"
      : parsed.toFixed(1) + "%";
  }

  function currentDateLabel() {
    return new Intl.DateTimeFormat("sw-TZ", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "Africa/Dar_es_Salaam"
    }).format(new Date()).toUpperCase();
  }

  function getCurrentUser() {
    return window.currentUser || window.currentUserData || {};
  }

  function getUserName() {
    const user = getCurrentUser();

    const firstName = text(
      user.firstName || user.FIRST_NAME
    );

    const lastName = text(
      user.lastName || user.LAST_NAME
    );

    const fullName = text(
      user.fullName || user.FULL_NAME
    );

    if (firstName || lastName) {
      return [firstName, lastName].filter(Boolean).join(" ");
    }

    if (fullName) return fullName;

    return text(user.username || user.USERNAME) || "MTUMIAJI";
  }

  /* =====================================
     PERMISSIONS
  ===================================== */

  function canView(moduleId) {
    const user = getCurrentUser();

    const role = text(
      user.role || user.ROLE
    ).toUpperCase();

    const owners = [
      "OWNER",
      "SUPER ADMIN",
      "SUPER_ADMIN",
      "MSIMAMIZI MKUU"
    ];

    if (owners.includes(role)) return true;

    const permissions = Array.isArray(user.permissions)
      ? user.permissions
      : Array.isArray(user.PERMISSIONS)
        ? user.PERMISSIONS
        : [];

    const accountId = text(
      user.accountId || user.ACCOUNT_ID
    );

    return permissions.some(permission => {

      const getValue = key => {
        const found = Object.keys(permission || {}).find(
          item => item.toUpperCase() === key.toUpperCase()
        );

        return found ? permission[found] : "";
      };

      const permissionModule = text(
        getValue("MODULE_ID")
      );

      const permissionAccount = text(
        getValue("ACCOUNT_ID")
      );

      const view = text(
        getValue("VIEW")
      ).toUpperCase();

      const allowed = ["YES", "TRUE", "1", "ALLOW"];

      if (permissionModule !== moduleId) return false;

      if (
        accountId &&
        permissionAccount &&
        permissionAccount !== accountId
      ) {
        return false;
      }

      return allowed.includes(view);
    });
  }

  /* =====================================
     STAT CARDS
  ===================================== */

  function makeCard(icon, title, value, note, color) {
    return `
      <article class="mel-stat-card ${color}">
        <div class="mel-stat-icon">${icon}</div>
        <div class="mel-stat-value">${escapeHTML(value)}</div>
        <div class="mel-stat-title">${escapeHTML(title)}</div>
        ${note
          ? `<div class="mel-stat-note">${escapeHTML(note)}</div>`
          : ""}
      </article>
    `;
  }

  /* =====================================
     BAR CHART
  ===================================== */

  function barChart(items) {
    const valid = Array.isArray(items) ? items : [];

    if (!valid.length) {
      return `
        <div class="mel-empty">
          HAKUNA TAARIFA ZA TAALUMA KWA SASA.
        </div>
      `;
    }

    const values = valid
      .map(item => number(item.value))
      .filter(v => v !== null);

    const max = Math.max(100, ...values);

    return `
      <div class="mel-bars">

        ${valid.map((item, index) => {

          const value = number(item.value);

          const width = value === null
            ? 0
            : Math.max(0, Math.min(100, value / max * 100));

          return `
            <div class="mel-bar-row">

              <div class="mel-bar-label">
                ${escapeHTML(item.label || "—")}
              </div>

              <div class="mel-bar-track">
                <div
                  class="mel-bar-fill mel-bar-${index % 4}"
                  style="width:${width}%">
                </div>
              </div>

              <strong>
                ${value === null ? "—" : escapeHTML(percent(value))}
              </strong>

            </div>
          `;

        }).join("")}

      </div>
    `;
  }

  /* =====================================
     ATTENDANCE DOUGHNUT
  ===================================== */

  function doughnut(attendance) {

    const present = number(attendance.present);
    const absent = number(attendance.absent);
    const total = number(attendance.total);

    const rate = number(attendance.rate) ??
      (present !== null && total > 0
        ? present / total * 100
        : null);

    if (rate === null) {
      return `
        <div class="mel-empty">
          HAKUNA TAARIFA ZA MAHUDHURIO.
        </div>
      `;
    }

    const safeRate = Math.max(0, Math.min(100, rate));

    return `
      <div class="mel-attendance-visual">

        <div
          class="mel-doughnut"
          style="--mel-rate:${safeRate}%">

          <div>
            <strong>${percent(safeRate)}</strong>
            <span>MAHUDHURIO</span>
          </div>

        </div>

        <div class="mel-legend">

          <div>
            <i class="mel-dot green"></i>
            <span>Waliohudhuria</span>
            <strong>${fmt(present)}</strong>
          </div>

          <div>
            <i class="mel-dot blue"></i>
            <span>Wasiohudhuria</span>
            <strong>${fmt(absent)}</strong>
          </div>

          <div class="mel-legend-total">
            <span>Jumla</span>
            <strong>${fmt(total)}</strong>
          </div>

        </div>

      </div>
    `;
  }

  /* =====================================
     FINANCIAL TREND
  ===================================== */

  function trendChart(items) {

    const valid = Array.isArray(items) ? items : [];

    if (!valid.length) {
      return `
        <div class="mel-empty">
          HAKUNA TAARIFA ZA MAPATO NA MATUMIZI.
        </div>
      `;
    }

    const values = valid.flatMap(item => [
      number(item.income) || 0,
      number(item.expenses) || 0
    ]);

    const max = Math.max(1, ...values);

    return `
      <div class="mel-trend">

        <div class="mel-trend-legend">
          <span>
            <i class="mel-dot green"></i> Mapato
          </span>

          <span>
            <i class="mel-dot blue"></i> Matumizi
          </span>
        </div>

        <div class="mel-trend-columns">

          ${valid.map(item => {

            const income = number(item.income) || 0;
            const expenses = number(item.expenses) || 0;

            return `
              <div class="mel-trend-column">

                <div class="mel-trend-pair">

                  <div
                    class="mel-trend-bar income"
                    style="height:${Math.max(2, income / max * 100)}%"
                    title="${escapeHTML(money(income))}">
                  </div>

                  <div
                    class="mel-trend-bar expense"
                    style="height:${Math.max(2, expenses / max * 100)}%"
                    title="${escapeHTML(money(expenses))}">
                  </div>

                </div>

                <span>
                  ${escapeHTML(item.month || item.label || "—")}
                </span>

              </div>
            `;

          }).join("")}

        </div>
      </div>
    `;
  }

  /* =====================================
     LIST PANELS
  ===================================== */

  function listPanel(title, icon, items, emptyText, kind) {

    const rows = Array.isArray(items) ? items : [];

    return `
      <section class="mel-panel">

        <header class="mel-panel-heading">
          <span>${icon} ${escapeHTML(title)}</span>
        </header>

        <div class="mel-list">

          ${rows.length
            ? rows.map(item => `
                <div class="mel-list-row">

                  <i class="mel-list-bullet ${kind === "alerts" ? "alert" : ""}"></i>

                  <span>
                    ${escapeHTML(item.title || item.message || item.text || "—")}
                  </span>

                  ${item.date
                    ? `<small>${escapeHTML(item.date)}</small>`
                    : ""}

                </div>
              `).join("")
            : `<div class="mel-empty">${escapeHTML(emptyText)}</div>`
          }

        </div>
      </section>
    `;
  }

  /* =====================================
     DASHBOARD STYLES
  ===================================== */

  function addStyles() {

    if (document.getElementById("muhtasariElimuStyles")) return;

    const style = document.createElement("style");

    style.id = "muhtasariElimuStyles";

    style.textContent = `

      .mel-dashboard {
        width:100%;
        box-sizing:border-box;
        color:#14213d;
        font-family:inherit;
        margin-top:-12px;
      }

      .mel-dashboard * {
        box-sizing:border-box;
      }

      /* WELCOME CARD */

      .mel-welcome {
        width:100%;
        min-height:65px;
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:10px;
        padding:12px 15px;
        margin-bottom:12px;
        border-radius:10px;
        background:linear-gradient(120deg,#003b64,#006994,#004b70);
        box-shadow:0 3px 10px rgba(0,40,80,.18);
      }

      .mel-welcome-user {
        min-width:0;
        flex:1;
      }

      .mel-welcome h2 {
        margin:0;
        color:#000000;
        font-size:18px;
        font-weight:900;
        line-height:1.4;
        overflow-wrap:anywhere;
      }

      .mel-year-control {
        flex:0 0 auto;
        display:flex;
        align-items:center;
        justify-content:center;
        background:#fff;
        border-radius:8px;
        padding:3px 10px;
        min-width:85px;
      }

      .mel-year-select {
        border:0;
        outline:none;
        background:transparent;
        color:#4b5320;
        font-size:15px;
        font-weight:900;
        padding:6px 2px;
        cursor:pointer;
        appearance:auto;
      }

      .mel-year-select option {
        background:#fff;
        color:#4b5320;
      }

      /* STATISTICS */

      .mel-stats {
        display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:7px;
        margin:0 0 12px;
      }

      .mel-stat-card {
        min-width:0;
        min-height:85px;
        padding:7px 5px;
        border-radius:9px;
        color:#fff;
        text-align:center;
        box-shadow:0 2px 7px rgba(20,40,80,.12);
      }

      .mel-stat-icon {
        font-size:18px;
        line-height:1.2;
        margin-bottom:3px;
      }

      .mel-stat-value {
        font-size:16px;
        font-weight:800;
        overflow-wrap:anywhere;
      }

      .mel-stat-title {
        font-size:9px;
        font-weight:800;
        margin-top:3px;
      }

      .mel-stat-note {
        font-size:8px;
        margin-top:3px;
        opacity:.9;
      }

      .mel-blue {
        background:linear-gradient(135deg,#0878f9,#0644a9);
      }

      .mel-green {
        background:linear-gradient(135deg,#16bd58,#00834b);
      }

      .mel-orange {
        background:linear-gradient(135deg,#ffb000,#ec7900);
      }

      .mel-purple {
        background:linear-gradient(135deg,#963bea,#5620b8);
      }

      .mel-teal {
        background:linear-gradient(135deg,#00b99b,#008477);
      }

      .mel-red {
        background:linear-gradient(135deg,#fa4545,#c90e26);
      }

      /* PANELS */

      .mel-grid-two {
        display:grid;
        grid-template-columns:1fr 1fr;
        gap:12px;
        margin-bottom:14px;
      }

      .mel-panel {
        min-width:0;
        border:1px solid #cbd7e8;
        border-radius:9px;
        background:#fff;
        overflow:hidden;
      }

      .mel-panel-heading {
        min-height:42px;
        background:linear-gradient(90deg,#103b78,#06265a);
        color:#fff;
        padding:10px 13px;
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:8px;
        font-size:14px;
        font-weight:800;
        flex-wrap:wrap;
      }

      .mel-panel-body {
        padding:12px;
      }

      /* ACADEMIC CHART */

      .mel-bars {
        padding:12px;
      }

      .mel-bar-row {
        display:grid;
        grid-template-columns:minmax(75px,1fr) 2fr 48px;
        gap:8px;
        align-items:center;
        margin:12px 0;
        font-size:11px;
      }

      .mel-bar-label {
        font-weight:700;
        overflow-wrap:anywhere;
      }

      .mel-bar-track {
        height:14px;
        background:#edf1f7;
        border-radius:10px;
        overflow:hidden;
      }

      .mel-bar-fill {
        height:100%;
        border-radius:10px;
      }

      .mel-bar-0 {background:#0878f9}
      .mel-bar-1 {background:#13b95b}
      .mel-bar-2 {background:#ff9e00}
      .mel-bar-3 {background:#8536dc}

      /* ATTENDANCE */

      .mel-attendance-visual {
        display:flex;
        align-items:center;
        justify-content:space-evenly;
        gap:12px;
        padding:12px;
      }

      .mel-doughnut {
        width:150px;
        height:150px;
        flex:0 0 150px;
        border-radius:50%;
        display:grid;
        place-items:center;
        background:conic-gradient(#13b95b var(--mel-rate),#0878f9 0);
      }

      .mel-doughnut>div {
        width:68%;
        height:68%;
        border-radius:50%;
        background:#fff;
        display:flex;
        flex-direction:column;
        align-items:center;
        justify-content:center;
      }

      .mel-doughnut strong {
        font-size:21px;
        color:#10234a;
      }

      .mel-doughnut span {
        font-size:9px;
        font-weight:800;
      }

      .mel-legend {
        flex:1;
        min-width:0;
        font-size:11px;
      }

      .mel-legend>div {
        display:grid;
        grid-template-columns:12px 1fr auto;
        gap:6px;
        align-items:center;
        padding:9px 0;
        border-bottom:1px solid #edf0f4;
      }

      .mel-legend-total {
        grid-template-columns:1fr auto!important;
        padding-left:18px!important;
        font-weight:800;
      }

      .mel-dot {
        width:10px;
        height:10px;
        border-radius:50%;
        display:inline-block;
      }

      .mel-dot.green {background:#13b95b}
      .mel-dot.blue {background:#0878f9}

      /* FINANCE */

      .mel-finance-table {
        width:100%;
        border-collapse:collapse;
        font-size:12px;
      }

      .mel-finance-table td {
        padding:9px 11px;
        border-bottom:1px solid #e4e9f0;
      }

      .mel-finance-table td:last-child {
        text-align:right;
        font-weight:800;
        color:#078343;
      }

      .mel-finance-table tr:last-child {
        background:#e1f7e8;
        font-weight:800;
      }

      /* FINANCE TREND */

      .mel-trend {
        padding:10px 13px;
      }

      .mel-trend-legend {
        display:flex;
        justify-content:flex-end;
        gap:14px;
        font-size:10px;
        margin-bottom:8px;
      }

      .mel-trend-legend span {
        display:flex;
        align-items:center;
        gap:5px;
      }

      .mel-trend-columns {
        height:150px;
        display:flex;
        align-items:stretch;
        justify-content:space-around;
        gap:5px;
        border-bottom:1px solid #9eabc0;
        background:repeating-linear-gradient(
          to bottom,
          transparent 0,
          transparent 36px,
          #e9edf3 37px
        );
      }

      .mel-trend-column {
        flex:1;
        min-width:0;
        display:flex;
        flex-direction:column;
        justify-content:flex-end;
        align-items:center;
        gap:5px;
        font-size:10px;
        font-weight:700;
      }

      .mel-trend-pair {
        height:125px;
        width:100%;
        display:flex;
        align-items:flex-end;
        justify-content:center;
        gap:4px;
      }

      .mel-trend-bar {
        width:22%;
        max-width:18px;
        border-radius:4px 4px 0 0;
        min-height:2px;
      }

      .mel-trend-bar.income {background:#13b95b}
      .mel-trend-bar.expense {background:#0878f9}

      /* BOTTOM */

      .mel-bottom-grid {
        display:grid;
        grid-template-columns:1.3fr 1fr 1.1fr;
        gap:12px;
      }

      .mel-list {
        padding:6px 12px;
      }

      .mel-list-row {
        display:flex;
        align-items:center;
        gap:8px;
        padding:9px 0;
        border-bottom:1px solid #edf0f4;
        font-size:11px;
        min-width:0;
      }

      .mel-list-row:last-child {
        border-bottom:0;
      }

      .mel-list-row>span {
        flex:1;
        min-width:0;
      }

      .mel-list-row small {
        white-space:nowrap;
        color:#64748b;
        font-size:9px;
      }

      .mel-list-bullet {
        width:9px;
        height:9px;
        border-radius:50%;
        background:#0878f9;
        flex:0 0 9px;
      }

      .mel-list-bullet.alert {
        background:#ed303b;
      }

      /* QUICK LINKS */

      .mel-quick-grid {
        display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:7px;
        padding:9px;
      }

      .mel-quick-link {
        border:0;
        border-radius:7px;
        padding:10px 4px;
        color:#fff;
        font-size:11px;
        font-weight:800;
        cursor:pointer;
        background:#0878f9;
      }

      .mel-quick-link:nth-child(2) {background:#13a95a}
      .mel-quick-link:nth-child(3) {background:#8138d8}
      .mel-quick-link:nth-child(4) {background:#e99a00}
      .mel-quick-link:nth-child(5) {background:#009b86}
      .mel-quick-link:nth-child(6) {background:#174b91}

      .mel-empty {
        padding:18px 10px;
        text-align:center;
        color:#8490a1;
        font-size:11px;
      }

      /* RESPONSIVE */

      @media(max-width:900px) {

        .mel-bottom-grid {
          grid-template-columns:1fr 1fr;
        }

        .mel-bottom-grid .mel-panel:last-child {
          grid-column:1/-1;
        }

      }

      @media(max-width:600px) {

        .mel-welcome {
          min-height:68px;
          padding:10px;
          gap:6px;
        }

        .mel-welcome h2 {
          font-size:15px;
        }

        .mel-year-control {
          min-width:76px;
          padding:2px 6px;
        }

        .mel-year-select {
          font-size:13px;
        }

        .mel-grid-two {
          grid-template-columns:1fr;
          gap:10px;
        }

        .mel-bottom-grid {
          grid-template-columns:1fr;
        }

        .mel-bottom-grid .mel-panel:last-child {
          grid-column:auto;
        }

        .mel-doughnut {
          width:125px;
          height:125px;
          flex-basis:125px;
        }

        .mel-attendance-visual {
          justify-content:space-around;
        }

        .mel-bar-row {
          grid-template-columns:82px minmax(50px,1fr) 42px;
          gap:6px;
        }

        .mel-panel-heading {
          font-size:12px;
        }

      }

    `;

    document.head.appendChild(style);
  }

  /* ==============================
     YEAR CHANGE HANDLER
  ============================== */
  function handleYearChange(workspace, data, elimuType, year) {

    const selectedYear = Number(year);

    if (!Number.isFinite(selectedYear)) return;

    elimuDashboardYear = selectedYear;

    /*
      Ikiwa mfumo una callback ya kupakia data
      kwa mwaka uliochaguliwa, itatumika hapa.
    */

    if (typeof window.loadElimuDashboardData === "function") {

      Promise.resolve(
        window.loadElimuDashboardData(selectedYear, elimuType)
      ).then(newData => {

        window.renderMuhtasariElimuPage(
          workspace,
          newData || {},
          elimuType
        );

      }).catch(error => {

        console.error(
          "Elimu dashboard year loading error:",
          error
        );

      });

      return;
    }

    /*
      Bila callback, tunasasisha dashboard kwa data
      iliyopo na mwaka uliochaguliwa.
    */

    window.renderMuhtasariElimuPage(
      workspace,
      data,
      elimuType
    );
  }

  /* =============================
     MAIN DASHBOARD
  =============================== */
  window.renderMuhtasariElimuPage = function (
    workspace,
    data = {},
    elimuType = "TUITION"
  ) {

    if (!workspace) return;

    data = data && typeof data === "object" ? data : {};

    elimuType = String(elimuType || "TUITION")
      .trim()
      .toUpperCase();

    const access = {
      students: canView(MENU_IDS.WANAFUNZI),
      staff: canView(MENU_IDS.WATUMISHI),
      attendance: canView(MENU_IDS.MAHUDHURIO),
      income: canView(MENU_IDS.MALIPO),
      expenses: canView(MENU_IDS.MATUMIZI),
      debt: canView(MENU_IDS.HALI_YA_MICHANGO),
      academic: canView(MENU_IDS.TAALUMA),
      announcements: canView(MENU_IDS.TAARIFA)
    };

    const students = data.students || {};
    const staff = data.staff || {};
    const attendance = data.attendance || {};
    const monthly = data.monthly || {};
    const academic = data.academic || {};

    const statCards = [];

    /* =================================
       DASHBOARD CARDS
    ================================= */

    const dashboardCards = {

      TUITION: [
        ["🎓","WANAFUNZI",fmt(students.total),"","mel-blue",access.students],
        ["📅","MAHUDHURIO",fmt(attendance.present),"","mel-orange",access.attendance],
        ["📊","TAALUMA",percent(academic.average),"","mel-purple",access.academic],
        ["💰","MAPATO YA ADA",money(monthly.income),"","mel-teal",access.income],
        ["🪙","MATUMIZI",money(monthly.expenses),"","mel-purple",access.expenses],
        ["⚠️","MADENI YA ADA",money(monthly.debt),"","mel-red",access.debt]
      ],

      DAYCARE: [
        ["👶","WATOTO",fmt(students.total),"","mel-blue",access.students],
        ["📅","MAHUDHURIO",fmt(attendance.present),"","mel-orange",access.attendance],
        ["👩‍🏫","WALEZI",fmt(staff.total),"","mel-green",access.staff],
        ["💰","MAPATO YA ADA",money(monthly.income),"","mel-teal",access.income],
        ["🪙","MATUMIZI",money(monthly.expenses),"","mel-purple",access.expenses],
        ["⚠️","MADENI YA ADA",money(monthly.debt),"","mel-red",access.debt]
      ],

      NURSERY: [
        ["🧒","WATOTO",fmt(students.total),"","mel-blue",access.students],
        ["📅","MAHUDHURIO",fmt(attendance.present),"","mel-orange",access.attendance],
        ["📊","MAENDELEO",percent(academic.average),"","mel-purple",access.academic],
        ["💰","MAPATO YA ADA",money(monthly.income),"","mel-teal",access.income],
        ["🪙","MATUMIZI",money(monthly.expenses),"","mel-purple",access.expenses],
        ["⚠️","MADENI YA ADA",money(monthly.debt),"","mel-red",access.debt]
      ]

    };

    const selectedCards =
      dashboardCards[elimuType] || dashboardCards.TUITION;

    selectedCards.forEach(card => {

      if (card[5]) {
        statCards.push(
          makeCard(card[0],card[1],card[2],card[3],card[4])
        );
      }

    });

    /* =====================================
       DASHBOARD HTML
    ===================================== */

    let html = `

      <div class="mel-dashboard">

        <!-- WELCOME CARD -->

        <div class="mel-welcome">

          <div class="mel-welcome-user">

            <h2>
              Hello, ${escapeHTML(getUserName())}
            </h2>

          </div>

          <div class="mel-year-control">

            <select
              class="mel-year-select"
              id="melDashboardYear"
              aria-label="Chagua mwaka wa dashboard">

              ${elimuYearOptions(elimuDashboardYear)}

            </select>

          </div>

        </div>

        <!-- STATISTICS -->

        ${statCards.length
          ? `<div class="mel-stats">${statCards.join("")}</div>`
          : ""}

        <!-- TUITION -->

        ${elimuType === "TUITION" ? `

          <div class="mel-grid-two">

            ${access.academic ? `

              <section class="mel-panel">

                <header class="mel-panel-heading">

                  <span>📊 Maendeleo ya Taaluma</span>

                  <small class="mel-academic-year">
                    ${elimuDashboardYear}
                  </small>

                </header>

                ${barChart(academic.classes)}

              </section>

            ` : ""}

            ${access.attendance ? `

              <section class="mel-panel">

                <header class="mel-panel-heading">

                  <span>👥 Mahudhurio ya Wanafunzi</span>

                  <small>

                    <select
                      class="mel-filter-select"
                      id="melAttendanceMonth">

                      ${elimuMonthOptions(elimuAttendanceMonth)}

                    </select>

                  </small>

                </header>

                ${doughnut(attendance)}

              </section>

            ` : ""}

          </div>

        ` : ""}

        <!-- DAYCARE -->

        ${elimuType === "DAYCARE" ? `

          <div class="mel-grid-two">

            ${access.students || access.attendance ? `

              <section class="mel-panel">

                <header class="mel-panel-heading">
                  <span>Muhtasari wa Watoto</span>
                </header>

                <div class="mel-panel-body">

                  ${access.students ? `
                    <p>Jumla ya watoto:
                      <strong>${fmt(students.total)}</strong>
                    </p>
                  ` : ""}

                  ${access.attendance ? `
                    <p>Waliohudhuria leo:
                      <strong>${fmt(attendance.present)}</strong>
                    </p>
                  ` : ""}

                </div>

              </section>

            ` : ""}

            ${access.staff ? `

              <section class="mel-panel">

                <header class="mel-panel-heading">
                  <span>Walezi na Watumishi</span>
                </header>

                <div class="mel-panel-body">
                  <h3>${fmt(staff.total)}</h3>
                  <p>Jumla ya walezi na watumishi</p>
                </div>

              </section>

            ` : ""}

          </div>

        ` : ""}

        <!-- NURSERY -->

        ${elimuType === "NURSERY" ? `

          <div class="mel-grid-two">

            ${access.academic ? `

              <section class="mel-panel">

                <header class="mel-panel-heading">

                  <span>📚 Maendeleo ya Watoto</span>

                  <small class="mel-academic-year">
                    ${elimuDashboardYear}
                  </small>

                </header>

                ${barChart(academic.classes)}

              </section>

            ` : ""}

            ${access.attendance ? `

              <section class="mel-panel">

                <header class="mel-panel-heading">

                  <span>📅 Mahudhurio ya Watoto</span>

                  <small>

                    <select
                      class="mel-filter-select"
                      id="melAttendanceMonthNursery">

                      ${elimuMonthOptions(elimuAttendanceMonth)}

                    </select>

                  </small>

                </header>

                ${doughnut(attendance)}

              </section>

            ` : ""}

          </div>

        ` : ""}

        <!-- FINANCIAL SUMMARY -->

        ${access.income || access.expenses || access.debt ? `

          <div class="mel-grid-two">

            <section class="mel-panel">

              <header class="mel-panel-heading">

  <span>💰 Muhtasari wa Fedha</span>

  <small>
    <select
      class="mel-filter-select"
      id="melFinanceMonth">

      ${elimuMonthOptions(elimuFinanceMonth)}

    </select>
  </small>

</header>

              <table class="mel-finance-table">

                <tbody>

                  ${access.income ? `

                    <tr>
                      <td>Mapato ya Ada</td>
                      <td>${escapeHTML(money(monthly.income))}</td>
                    </tr>

                    <tr>
                      <td>Mapato Mengine</td>
                      <td>${escapeHTML(money(monthly.otherIncome))}</td>
                    </tr>

                  ` : ""}

                  ${access.debt ? `

                    <tr>
                      <td>Madeni ya Ada</td>
                      <td>${escapeHTML(money(monthly.debt))}</td>
                    </tr>

                  ` : ""}

                  ${access.expenses ? `

                    <tr>
                      <td>Matumizi</td>
                      <td>${escapeHTML(money(monthly.expenses))}</td>
                    </tr>

                  ` : ""}

                  ${access.income && access.expenses ? `

                    <tr>
                      <td><strong>Salio</strong></td>
                      <td><strong>${escapeHTML(money(monthly.balance))}</strong></td>
                    </tr>

                  ` : ""}

                </tbody>

              </table>

            </section>

            ${access.income || access.expenses ? `

              <section class="mel-panel">

                <header class="mel-panel-heading">

                  <span>📈 Mapato na Matumizi</span>

                  <small>

                    <select
                      class="mel-filter-select"
                      id="melTrendPeriod">

                      <option value="JAN-MAR"
                        ${elimuTrendPeriod === "JAN-MAR" ? "selected" : ""}>
                        JAN - MAR
                      </option>

                      <option value="APR-JUN"
                        ${elimuTrendPeriod === "APR-JUN" ? "selected" : ""}>
                        APR - JUN
                      </option>

                      <option value="JUL-SEP"
                        ${elimuTrendPeriod === "JUL-SEP" ? "selected" : ""}>
                        JUL - SEP
                      </option>

                      <option value="OCT-DEC"
                        ${elimuTrendPeriod === "OCT-DEC" ? "selected" : ""}>
                        OCT - DEC
                      </option>

                    </select>

                  </small>

                </header>

                ${trendChart(
                  Array.isArray(data.financialTrend)
                    ? data.financialTrend
                    : []
                )}

              </section>

            ` : ""}

          </div>

        ` : ""}

        <!-- BOTTOM GRID -->

        <div class="mel-bottom-grid">

          ${access.announcements ? listPanel(
            "Matangazo Muhimu",
            "📣",
            data.announcements,
            "HAKUNA MATANGAZO KWA SASA.",
            "announcements"
          ) : ""}

          ${access.students || access.attendance ||
            access.academic || access.staff ||
            access.income || access.expenses || access.debt
            ? listPanel(
                "Taarifa Zinazohitaji Uangalizi",
                "⚡",
                data.alerts,
                "HAKUNA TAHADHARI MPYA.",
                "alerts"
              )
            : ""}

          <section class="mel-panel">

            <header class="mel-panel-heading">
              <span>▦ HUDUMA ZA HARAKA</span>
            </header>

            <div class="mel-quick-grid">

              ${access.students ? `
                <button class="mel-quick-link" data-module="WANAFUNZI">
                  🎓<br>
                  ${elimuType === "TUITION" ? "Wanafunzi" : "Watoto"}
                </button>
              ` : ""}

              ${access.academic ? `
                <button class="mel-quick-link" data-module="TAALUMA">
                  📊<br>
                  ${elimuType === "NURSERY" ? "Maendeleo" : "Taaluma"}
                </button>
              ` : ""}

              ${access.attendance ? `
                <button class="mel-quick-link" data-module="MAHUDHURIO">
                  📅<br>Mahudhurio
                </button>
              ` : ""}

              ${access.staff ? `
                <button class="mel-quick-link" data-module="WATUMISHI">
                  👥<br>
                  ${elimuType === "DAYCARE" ? "Walezi" : "Watumishi"}
                </button>
              ` : ""}

              ${access.income || access.expenses ? `
                <button class="mel-quick-link" data-module="MALIPO">
                  💰<br>Mapato
                </button>
              ` : ""}

              ${access.announcements ? `
                <button class="mel-quick-link" data-module="TAARIFA">
                  📄<br>Taarifa
                </button>
              ` : ""}

            </div>

          </section>

        </div>

      </div>

    `;

    workspace.innerHTML = html;

    addStyles();

    /* ============================
       YEAR SELECTOR
    ============================ */
    const yearSelect = workspace.querySelector(
      "#melDashboardYear"
    );

    if (yearSelect) {

      yearSelect.addEventListener("change", function () {

        handleYearChange(
          workspace,
          data,
          elimuType,
          this.value
        );

      });

    }

    /* ============================
   MONTH FILTERS
============================ */

const attendanceSelect = workspace.querySelector(
  "#melAttendanceMonth, #melAttendanceMonthNursery"
);

if (attendanceSelect) {
  attendanceSelect.addEventListener("change", function () {

    elimuAttendanceMonth = Number(this.value);

    if (typeof window.loadElimuDashboardData === "function") {
      handleYearChange(
        workspace,
        data,
        elimuType,
        elimuDashboardYear
      );
    }

  });
}


/* TREND PERIOD FILTER */
const trendSelect = workspace.querySelector(
  "#melTrendPeriod"
);

if (trendSelect) {
  trendSelect.addEventListener("change", function () {

    elimuTrendPeriod = this.value;

    if (typeof window.loadElimuDashboardData === "function") {
      handleYearChange(
        workspace,
        data,
        elimuType,
        elimuDashboardYear
      );
    }

  });
}


/* ===============================
FINANCE MONTH FILTER 
==================================*/
const financeSelect = workspace.querySelector(
  "#melFinanceMonth"
);

if (financeSelect) {
  financeSelect.addEventListener("change", function () {

    elimuFinanceMonth = Number(this.value);

    if (typeof window.loadElimuDashboardData === "function") {

      window.loadElimuDashboardData(
        elimuDashboardYear,
        elimuType,
        {
          financeMonth: elimuFinanceMonth
        }
      ).then(newData => {

        window.renderMuhtasariElimuPage(
          workspace,
          newData || {},
          elimuType
        );

      }).catch(error => {
        console.error("Finance loading error:", error);
      });

    }

  });
}

    /* ===========================
       QUICK NAVIGATION
    ============================= */ workspace.querySelectorAll(".mel-quick-link").forEach(button => {

      button.addEventListener("click", () => {

        const moduleName = button.getAttribute("data-module");

        if (typeof window.openModuleFromDashboard === "function") {

          window.openModuleFromDashboard(moduleName);

        } else if (typeof window.selectModule === "function") {

          window.selectModule(moduleName);

        }

      });

    });

  };

})();