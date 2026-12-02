/* ==============================
   DSERVICES - BIASHARA
   FILE: biashara.js
=============================== */
(function () {

  "use strict";

  /* ==============================
     CONFIGURATION
  =========================== */
  const BIASHARA = {
    version: "1.0.0",
    mwaka: new Date().getFullYear(),
    mwezi: new Date().getMonth() + 1,
    loading: false,
    data: {}
  };

  const $ = id => document.getElementById(id);

  const MONTHS = [
    "JANUARI",
    "FEBRUARI",
    "MACHI",
    "APRILI",
    "MEI",
    "JUNI",
    "JULAI",
    "AGOSTI",
    "SEPTEMBA",
    "OKTOBA",
    "NOVEMBA",
    "DESEMBA"
  ];

  /* ===============================
     HELPER FUNCTIONS
  ================================ */
  function money(value) {
    return Number(value || 0).toLocaleString("en-US");
  }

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
    return `
      <option value="0">YOTE</option>
      ${MONTHS.map((month, index) => `
        <option value="${index + 1}"
          ${index + 1 === BIASHARA.mwezi ? "selected" : ""}>
          ${month}
        </option>
      `).join("")}
    `;
  }

  /* ================================
     DASHBOARD DATA
     DATA ZA MFANO KWA SASA
  ================================= */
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

  /* ===============================
     KPI CARDS
  =============================== */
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

          <span class="bi-kpi-icon">
            ${card.icon}
          </span>

        </div>

        <div class="bi-kpi-value">

          ${card.currency === false
            ? money(card.value)
            : "TSh " + money(card.value)}

        </div>

      </div>

    `).join("");

  }

  /* =============================
     DASHBOARD HTML
  ============================== */
  function renderHTML() {
    const data = getDashboardData();

    return `

      <div id="biasharaRoot">

        <!-- FILTERS -->

        <div class="bi-filter-section">

          <div class="bi-filter-title">
            BIASHARA MUHTASARI 
          </div>

          <div class="bi-filters">

            <div class="bi-filter-item">

              <label>MWAKA</label>

              <select id="biasharaYear">
                ${getYears()}
              </select>

            </div>

            <div class="bi-filter-item">

              <label>MWEZI</label>

              <select id="biasharaMonth">
                ${getMonths()}
              </select>

            </div>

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

        <div class="bi-section-card">

          <h3>💰 MUHTASARI WA FEDHA</h3>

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

  /* ============================
     CSS
  ============================= */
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

      .bi-filter-section {
        margin-bottom: 13px;
      }

      .bi-filter-title {
        font-size: 16px;
        font-weight: 800;
        color: #4b5320;
        margin-bottom: 12px;
      }

      .bi-filters {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }

      .bi-filter-item {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }

      .bi-filter-item label {
        font-size: 11px;
        font-weight: bold;
        color: #666;
      }

      .bi-filter-item select {
        width: 100%;
        padding: 11px;
        border: 1px solid #ddd;
        border-radius: 8px;
        background: white;
        font-size: 13px;
        font-weight: bold;
        color: #4b5320;
      }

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

      .bi-empty {
        padding: 18px 10px;
        text-align: center;
        font-size: 12px;
        color: #888;
        background: #f8f8f8;
        border-radius: 8px;
      }

      @media (min-width: 700px) {

        .bi-kpi-grid {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }

        .bi-filter-section {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
        }

        .bi-filters {
          width: 350px;
        }

      }

    `;

    document.head.appendChild(style);

  }

  /* ===========================
     FILTER EVENTS
  ============================== */
  function bindEvents() {

    const year = $("biasharaYear");
    const month = $("biasharaMonth");

    if (year) {

      year.addEventListener("change", function () {

        BIASHARA.mwaka = Number(this.value);

        refreshDashboard();

      });

    }

    if (month) {

      month.addEventListener("change", function () {

        BIASHARA.mwezi = Number(this.value);

        refreshDashboard();

      });

    }

  }

  function refreshDashboard() {
    const workspace = $("moduleWorkspace");

    if (workspace) {
      window.renderBiasharaPage(workspace);
    }

  }

  /* =============================
     MAIN RENDER
  ============================== */
  window.renderBiasharaPage = function (workspace) {

    if (!workspace) return;

    addStyles();

    workspace.innerHTML = renderHTML();

    bindEvents();

  };

})();