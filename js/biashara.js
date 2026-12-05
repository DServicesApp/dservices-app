/* =========================================
   DSERVICES - BIASHARA SMART DASHBOARD
   FILE: biashara.js
   VERSION: 1.1.0
========================================= */
(function () {
  "use strict";

  const BIASHARA = {
    version: "1.1.0",
    mwaka: new Date().getFullYear(),
    mwezi: new Date().getMonth() + 1,
    financeMode: "today",
    selectedWeek: 0,
    loading: false,
    data: {}
  };

  const $ = id => document.getElementById(id);

  const MONTHS = [
    "JANUARI", "FEBRUARI", "MACHI", "APRILI",
    "MEI", "JUNI", "JULAI", "AGOSTI",
    "SEPTEMBA", "OKTOBA", "NOVEMBA", "DESEMBA"
  ];

  /* ==============================
     1. USER NAME
  ============================== */
  function getUserName() {
    const user =
      window.currentUser ||
      window.currentUserData ||
      window.user ||
      {};

    let fullName =
      user.FULL_NAME ||
      user.fullName ||
      user.NAME ||
      user.name ||
      user.JINA ||
      user.jina ||
      "";

    if (!fullName) {
      const first =
        user.FIRST_NAME ||
        user.firstName ||
        user.first_name ||
        user.JINA_LA_KWANZA ||
        "";

      const last =
        user.LAST_NAME ||
        user.lastName ||
        user.last_name ||
        user.JINA_LA_MWISHO ||
        "";

      fullName = `${first} ${last}`.trim();
    }

    const names = String(fullName).trim().split(/\s+/);

    if (!names[0]) return "MTUMIAJI";

    if (names.length === 1) return names[0].toUpperCase();

    return `${names[0]} ${names[names.length - 1]}`.toUpperCase();
  }

  /* ==============================
     2. DATE HELPERS
  ============================== */
  function getToday() {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Dar_es_Salaam",
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    }).formatToParts(new Date());

    const get = type =>
      parts.find(part => part.type === type)?.value || "";

    return {
      day: Number(get("day")),
      month: Number(get("month")),
      year: Number(get("year"))
    };
  }

  function formatDate(date) {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  }

  function getWeeks(year, month) {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);

    const weeks = [];

    let start = new Date(firstDay);

    // Anza Jumatatu ya wiki ya kwanza.
    const firstDayNumber = start.getDay();
    const difference = firstDayNumber === 0
      ? 6
      : firstDayNumber - 1;

    start.setDate(start.getDate() - difference);

    while (start <= lastDay) {
      const weekStart = new Date(start);
      const weekEnd = new Date(start);

      weekEnd.setDate(weekEnd.getDate() + 6);

      weeks.push({
        start: weekStart,
        end: weekEnd
      });

      start.setDate(start.getDate() + 7);
    }

    return weeks;
  }

  function formatWeek(week) {
    return `${formatDate(week.start)} - ${formatDate(week.end)}`;
  }

  /* ==============================
     3. YEAR AND MONTH OPTIONS
  ============================== */
  function getYears() {
    const current = new Date().getFullYear();
    let years = "";

    for (let year = current; year >= current - 9; year--) {
      years += `
        <option value="${year}"
          ${year === BIASHARA.mwaka ? "selected" : ""}>
          ${year}
        </option>
      `;
    }

    return years;
  }

  function getMonths() {
    return MONTHS.map((month, index) => `
      <option value="${index + 1}"
        ${index + 1 === BIASHARA.mwezi ? "selected" : ""}>
        ${month}
      </option>
    `).join("");
  }

  /* ==============================
     4. DASHBOARD DATA
  ============================== */
  function getDashboardData() {
    return {
      mauzo: 1250000,
      mapato: 1180000,
      matumizi: 420000,
      faida: 760000,
      idadiMauzo: 156,
      wateja: 89,
      bidhaa: 245,
      bidhaaChache: 12
    };
  }

  /* ==============================
     5. KPI CARDS
  ============================== */
  function money(value) {
    return Number(value || 0).toLocaleString("en-US");
  }

  function renderCards(data) {
    const cards = [
      {
        icon: "🛒",
        title: "JUMLA YA MAUZO",
        value: data.mauzo,
        color: "green"
      },
      {
        icon: "💰",
        title: "MAPATO",
        value: data.mapato,
        color: "orange"
      },
      {
        icon: "📤",
        title: "MATUMIZI",
        value: data.matumizi,
        color: "red"
      },
      {
        icon: "📈",
        title: "FAIDA HALISI",
        value: data.faida,
        color: "blue"
      },
      {
        icon: "🧾",
        title: "IDADI YA MAUZO",
        value: data.idadiMauzo,
        color: "purple",
        currency: false
      },
      {
        icon: "👥",
        title: "WATEJA",
        value: data.wateja,
        color: "green",
        currency: false
      },
      {
        icon: "📦",
        title: "BIDHAA ZILIZOPO",
        value: data.bidhaa,
        color: "blue",
        currency: false
      },
      {
        icon: "⚠️",
        title: "BIDHAA CHACHE",
        value: data.bidhaaChache,
        color: "red",
        currency: false
      }
    ];

    return cards.map(card => `
      <div class="bi-kpi-card ${card.color}">
        <div class="bi-kpi-top">
          <span>${card.title}</span>
          <span class="bi-kpi-icon">${card.icon}</span>
        </div>

        <div class="bi-kpi-value">
          ${
            card.currency === false
              ? money(card.value)
              : "TSh " + money(card.value)
          }
        </div>
      </div>
    `).join("");
  }

  /* ==============================
     6. FINANCIAL PERIOD
  ============================== */
  function renderWeekOptions() {
    const weeks = getWeeks(BIASHARA.mwaka, BIASHARA.mwezi);

    if (BIASHARA.selectedWeek >= weeks.length) {
      BIASHARA.selectedWeek = 0;
    }

    return weeks.map((week, index) => `
      <option value="${index}"
        ${index === BIASHARA.selectedWeek ? "selected" : ""}>
        WIKI YA ${index + 1}
      </option>
    `).join("");
  }

  function getFinancePeriodHTML() {
    if (BIASHARA.financeMode === "today") {
      const today = getToday();

      return `
        <div class="bi-period-date">
          Tarehe:
          <strong>
            ${String(today.day).padStart(2, "0")}/${String(today.month).padStart(2, "0")}/${today.year}
          </strong>
        </div>
      `;
    }

    const weeks = getWeeks(BIASHARA.mwaka, BIASHARA.mwezi);
    const selected = weeks[BIASHARA.selectedWeek];

    return `
      <div class="bi-period-week">
        <select id="biasharaWeek" class="bi-week-select">
          ${renderWeekOptions()}
        </select>

        <div class="bi-period-date">
          Tarehe:
          <strong>
            ${selected ? formatWeek(selected) : ""}
          </strong>
        </div>
      </div>
    `;
  }

  /* ==============================
     7. DASHBOARD HTML
  ============================== */
  function renderHTML() {
    const data = getDashboardData();

    return `
      <div id="biasharaRoot">

        <!-- WELCOME HEADER -->
        <div class="bi-welcome-header">

          <div class="bi-welcome-text">
            ✨ Hello, ${getUserName()}
          </div>

          <div class="bi-year-box">
            <span>Mwaka:</span>

            <select id="biasharaYear" class="bi-year-select">
              ${getYears()}
            </select>
          </div>

        </div>

        <!-- KPI CARDS -->
        <div class="bi-kpi-grid">
          ${renderCards(data)}
        </div>

        <!-- MAUZO -->
        <div class="bi-section-card">
          <h3>📊 MWENENDO WA MAUZO</h3>

          <div class="bi-chart-placeholder">
            <div class="bi-chart-icon">📈</div>
            <p>Grafu ya mwenendo wa mauzo</p>
            <small>
              Itaunganishwa na taarifa halisi za mauzo.
            </small>
          </div>
        </div>

        <!-- FINANCIAL SUMMARY -->
        <div class="bi-section-card bi-finance-card">

          <div class="bi-finance-heading">

            <h3>💰 MUHTASARI WA FEDHA</h3>

            <div class="bi-month-box">
              <select id="biasharaMonth" class="bi-month-select">
                ${getMonths()}
              </select>
            </div>

          </div>

          <!-- LEO / WIKI -->
          <div class="bi-finance-tabs">

            <button
              type="button"
              class="bi-period-btn ${BIASHARA.financeMode === "today" ? "active" : ""}"
              data-period="today">
              LEO
            </button>

            <button
              type="button"
              class="bi-period-btn ${BIASHARA.financeMode === "week" ? "active" : ""}"
              data-period="week">
              WIKI
            </button>

          </div>

          <!-- DATE / WEEK -->
          <div id="biFinancePeriod">
            ${getFinancePeriodHTML()}
          </div>

          <div class="bi-finance-row">
            <span>Jumla ya Mauzo</span>
            <strong>TSh ${money(data.mauzo)}</strong>
          </div>

          <div class="bi-finance-row">
            <span>Mapato</span>
            <strong>TSh ${money(data.mapato)}</strong>
          </div>

          <div class="bi-finance-row">
            <span>Matumizi</span>
            <strong>TSh ${money(data.matumizi)}</strong>
          </div>

          <div class="bi-finance-row profit">
            <span>Faida Halisi</span>
            <strong>TSh ${money(data.faida)}</strong>
          </div>

        </div>

        <!-- TOP PRODUCTS -->
        <div class="bi-section-card">
          <h3>🏆 BIDHAA ZINAZOUZWA ZAIDI</h3>

          <div class="bi-empty">
            Taarifa zitaonekana baada ya kuunganisha API.
          </div>
        </div>

        <!-- DEBTS -->
        <div class="bi-section-card">
          <h3>📋 MADENI NA MALIPO</h3>

          <div class="bi-empty">
            Taarifa za madeni na malipo zitaonekana hapa.
          </div>
        </div>

        <!-- ALERTS -->
        <div class="bi-section-card">
          <h3>🔔 TAARIFA ZA HARAKA</h3>

          <div class="bi-empty">
            Hakuna taarifa zilizopakiwa.
          </div>
        </div>

      </div>
    `;
  }

  /* ==============================
     8. CSS STYLES
  ============================== */
  function addStyles() {
    if ($("biasharaStyles")) return;

    const style = document.createElement("style");
    style.id = "biasharaStyles";

    style.textContent = `

      #biasharaRoot {
        width: 100%;
        margin-top: -12px;
        padding: 10px;
        box-sizing: border-box;
        font-family: Arial, sans-serif;
        color: #263238;
      }

      #biasharaRoot * {
        box-sizing: border-box;
      }

      /* WELCOME */
      .bi-welcome-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 12px;
        margin-bottom: 14px;
        border-radius: 10px;
        background: #d9edf7;
        flex-wrap: wrap;
      }

      .bi-welcome-text {
        color: #4b5320;
        font-size: 14px;
        font-weight: 800;
        flex: 1;
        min-width: 130px;
      }

      .bi-year-box {
        display: flex;
        align-items: center;
        gap: 5px;
        padding: 5px 9px;
        border-radius: 8px;
        background: #ffffff;
        color: #4b5320;
        font-size: 13px;
        font-weight: 800;
        white-space: nowrap;
      }

      .bi-year-select {
        border: none;
        outline: none;
        background: #ffffff;
        color: #4b5320;
        font-size: 14px;
        font-weight: 800;
        padding: 3px;
        cursor: pointer;
        max-width: 90px;
      }

      /* KPI GRID */
      .bi-kpi-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 15px;
      }

      .bi-kpi-card {
        background: white;
        border-radius: 12px;
        padding: 13px 11px;
        min-width: 0;
        border-left: 4px solid #4b5320;
        box-shadow: 0 2px 8px rgba(0,0,0,.07);
      }

      .bi-kpi-card.green {
        border-color: #4b5320;
      }

      .bi-kpi-card.orange {
        border-color: #f28c28;
      }

      .bi-kpi-card.red {
        border-color: #dc5555;
      }

      .bi-kpi-card.blue {
        border-color: #3887b8;
      }

      .bi-kpi-card.purple {
        border-color: #8764ad;
      }

      .bi-kpi-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 5px;
        font-size: 10px;
        font-weight: bold;
        color: #666;
      }

      .bi-kpi-icon {
        font-size: 19px;
      }

      .bi-kpi-value {
        margin-top: 12px;
        font-size: clamp(14px, 3.5vw, 20px);
        font-weight: 800;
        color: #333;
        overflow-wrap: anywhere;
      }

      /* GENERAL SECTIONS */
      .bi-section-card {
        background: white;
        border-radius: 12px;
        padding: 14px;
        margin-bottom: 13px;
        box-shadow: 0 2px 8px rgba(0,0,0,.07);
      }

      .bi-section-card h3 {
        margin: 0 0 14px;
        font-size: 13px;
        color: #4b5320;
      }

      /* FINANCIAL HEADING */
      .bi-finance-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 12px;
        padding: 9px;
        border-radius: 9px;
        background: #d9edf7;
      }

      .bi-finance-heading h3 {
        margin: 0;
        color: #4b5320;
        font-size: 13px;
        font-weight: 800;
      }

      .bi-month-box {
        display: flex;
        align-items: center;
        background: #ffffff;
        border-radius: 7px;
        padding: 3px 7px;
        flex-shrink: 0;
      }

      .bi-month-select {
        border: none;
        outline: none;
        background: #ffffff;
        color: #4b5320;
        font-size: 12px;
        font-weight: 800;
        padding: 5px 2px;
        cursor: pointer;
        max-width: 115px;
      }

      /* LEO / WIKI */
      .bi-finance-tabs {
        display: flex;
        gap: 10px;
        margin: 12px 0;
      }

      .bi-period-btn {
        min-width: 75px;
        padding: 8px 17px;
        border: none;
        border-radius: 8px;
        background: #f4f6f8;
        color: #4b5320;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }

      .bi-period-btn.active {
        background: #ffffff;
        color: #4b5320;
        box-shadow: 0 2px 8px rgba(255, 193, 7, .75);
        outline: 1px solid #f2c94c;
      }

      /* DATE */
      .bi-period-date {
        padding: 10px 0 13px;
        color: #555;
        font-size: 12px;
        border-bottom: 1px solid #eee;
        margin-bottom: 5px;
      }

      .bi-period-date strong {
        color: #4b5320;
        font-weight: 800;
      }

      .bi-period-week {
        margin-bottom: 8px;
      }

      .bi-week-select {
        padding: 8px 10px;
        border: 1px solid #ddd;
        border-radius: 7px;
        background: #ffffff;
        color: #4b5320;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        max-width: 100%;
      }

      /* CHART */
      .bi-chart-placeholder {
        min-height: 150px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        background: #f7f8f3;
        border-radius: 9px;
        text-align: center;
        padding: 15px;
      }

      .bi-chart-icon {
        font-size: 35px;
      }

      .bi-chart-placeholder p {
        font-weight: bold;
        font-size: 13px;
      }

      .bi-chart-placeholder small {
        color: #888;
        font-size: 11px;
      }

      /* FINANCIAL ROWS */
      .bi-finance-row {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        padding: 11px 0;
        border-bottom: 1px solid #eee;
        font-size: 12px;
      }

      .bi-finance-row strong {
        text-align: right;
      }

      .bi-finance-row.profit {
        color: #4b5320;
        font-weight: bold;
        border-bottom: none;
      }

      /* EMPTY */
      .bi-empty {
        padding: 18px 10px;
        text-align: center;
        font-size: 12px;
        color: #888;
        background: #f8f8f8;
        border-radius: 8px;
      }

      /* DESKTOP */
      @media (min-width: 700px) {
        .bi-kpi-grid {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }

        .bi-welcome-header {
          padding: 14px 18px;
        }

        .bi-welcome-text {
          font-size: 16px;
        }

        .bi-finance-heading h3 {
          font-size: 15px;
        }
      }

      /* SMALL PHONES */
      @media (max-width: 380px) {
        .bi-welcome-header {
          align-items: flex-start;
        }

        .bi-welcome-text {
          font-size: 12px;
        }

        .bi-finance-heading h3 {
          font-size: 11px;
        }

        .bi-month-select {
          font-size: 11px;
          max-width: 100px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  /* ==============================
     9. EVENTS
  ============================== */
  function bindEvents() {
    const year = $("biasharaYear");
    const month = $("biasharaMonth");

    if (year) {
      year.addEventListener("change", function () {
        BIASHARA.mwaka = Number(this.value);
        BIASHARA.selectedWeek = 0;
        refreshDashboard();
      });
    }

    if (month) {
      month.addEventListener("change", function () {
        BIASHARA.mwezi = Number(this.value);
        BIASHARA.selectedWeek = 0;
        refreshDashboard();
      });
    }

    document.querySelectorAll(
      "#biasharaRoot .bi-period-btn"
    ).forEach(button => {
      button.addEventListener("click", function () {
        BIASHARA.financeMode = this.dataset.period;
        refreshDashboard();
      });
    });

    const weekSelect = $("biasharaWeek");

    if (weekSelect) {
      weekSelect.addEventListener("change", function () {
        BIASHARA.selectedWeek = Number(this.value);
        refreshDashboard();
      });
    }
  }

  /* ==============================
     10. REFRESH DASHBOARD
  ============================== */
  function refreshDashboard() {
    const workspace = $("moduleWorkspace");

    if (workspace) {
      window.renderBiasharaPage(workspace);
    }
  }

  /* ==============================
     11. MAIN RENDER FUNCTION
  ============================== */
  window.renderBiasharaPage = function (workspace) {
    if (!workspace) return;

    addStyles();

    workspace.innerHTML = renderHTML();

    bindEvents();
  };

})();