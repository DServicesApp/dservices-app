/* ==================================
   DOKASES MANAGEMENT
   DSERVICES SYSTEM OWNER DASHBOARD
   FILE: dokases.js
   VERSION: 1.0.0
==================================== */

(function () {

  "use strict";

  /* ==============================
     1. DASHBOARD CONFIGURATION
  ================================= */
  const DOKASES = {

    version: "1.0.0",

    loading: false,

    initialized: false,

    stats: {},

    currentPage: "dashboard"

  };


  /* =================================
     2. CSS
  ================================= */
  function dokasesStyles() {

    if (document.getElementById("dokasesStyles")) return;

    const style = document.createElement("style");

    style.id = "dokasesStyles";

    style.textContent = `

      #dokasesRoot {
        width:100%;
        box-sizing:border-box;
        color:#172b4d;
        font-family:Arial,sans-serif;
      }

      #dokasesRoot * {
        box-sizing:border-box;
      }

      .dk-welcome {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:12px;
        flex-wrap:wrap;
        margin-bottom:20px;
      }

      .dk-welcome h2 {
        font-size:23px;
        margin:0 0 6px;
        color:#102b59;
      }

      .dk-welcome p {
        font-size:13px;
        margin:0;
        color:#68778b;
      }

      .dk-refresh {
        border:0;
        border-radius:8px;
        background:#0866cf;
        color:white;
        padding:11px 16px;
        font-weight:bold;
        cursor:pointer;
      }

      .dk-refresh:disabled {
        opacity:.6;
      }

      .dk-date {
        display:inline-block;
        background:#e7f0ff;
        color:#164b91;
        padding:9px 12px;
        border-radius:20px;
        font-size:12px;
        margin-right:7px;
      }

      .dk-stats {
        display:grid;
        grid-template-columns:repeat(4,minmax(0,1fr));
        gap:12px;
        margin-bottom:20px;
      }

      .dk-stat {
        min-height:112px;
        padding:16px;
        border-radius:12px;
        color:white;
        display:flex;
        align-items:center;
        gap:13px;
        box-shadow:0 3px 8px rgba(0,0,0,.10);
      }

      .dk-stat-icon {
        font-size:32px;
        min-width:38px;
      }

      .dk-stat h3 {
        font-size:12px;
        margin:0 0 8px;
        line-height:1.5;
      }

      .dk-stat strong {
        font-size:25px;
        display:block;
      }

      .dk-stat small {
        display:block;
        margin-top:5px;
        font-size:11px;
      }

      .dk-blue { background:#0866d8; }
      .dk-green { background:#079d80; }
      .dk-red { background:#dc3038; }
      .dk-purple { background:#6844c8; }
      .dk-orange { background:#ee920d; }
      .dk-dark { background:#123d75; }
      .dk-teal { background:#079c91; }
      .dk-navy { background:#153f77; }

      .dk-panels {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:15px;
        margin-bottom:18px;
      }

      .dk-panel {
        background:#fff;
        border:1px solid #dce5f0;
        border-radius:11px;
        overflow:hidden;
        box-shadow:0 2px 7px rgba(0,0,0,.06);
        min-width:0;
      }

      .dk-panel-title {
        background:#123e78;
        color:white;
        padding:12px 14px;
        font-size:14px;
        font-weight:bold;
      }

      .dk-panel-body {
        padding:14px;
      }

      .dk-empty {
        text-align:center;
        padding:25px 10px;
        color:#8290a2;
        font-size:13px;
      }

      .dk-table-wrap {
        width:100%;
        overflow-x:auto;
      }

      .dk-table {
        width:100%;
        border-collapse:collapse;
        font-size:12px;
        min-width:450px;
      }

      .dk-table th,
      .dk-table td {
        padding:11px 9px;
        text-align:left;
        border-bottom:1px solid #e5eaf0;
      }

      .dk-table th {
        background:#edf3fb;
        color:#263e60;
      }

      .dk-status {
        display:inline-block;
        border-radius:20px;
        padding:4px 10px;
        background:#d9f5e5;
        color:#087b42;
        font-weight:bold;
      }

      .dk-alert-row {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
        padding:12px 4px;
        border-bottom:1px solid #e8edf3;
        font-size:12px;
      }

      .dk-alert-count {
        width:27px;
        height:27px;
        display:flex;
        align-items:center;
        justify-content:center;
        border-radius:50%;
        background:#e8effb;
        color:#1554a0;
        font-weight:bold;
        flex-shrink:0;
      }

      .dk-alert-text {
        flex:1;
      }

      .dk-link {
        color:#075ec5;
        font-weight:bold;
        cursor:pointer;
        white-space:nowrap;
      }

      .dk-system-footer {
        display:flex;
        justify-content:space-between;
        align-items:center;
        flex-wrap:wrap;
        gap:10px;
        padding:13px;
        border-radius:9px;
        background:#eaf3ff;
        color:#23476e;
        font-size:12px;
      }

      .dk-message {
        padding:10px;
        font-size:12px;
        color:#52647a;
      }

      .dk-message.error {
        color:#c62828;
      }

      @media(max-width:900px) {

        .dk-stats {
          grid-template-columns:repeat(2,minmax(0,1fr));
        }

        .dk-panels {
          grid-template-columns:1fr;
        }

      }

      @media(max-width:480px) {

        .dk-welcome h2 {
          font-size:19px;
        }

        .dk-stat {
          padding:12px 9px;
          min-height:100px;
          gap:7px;
        }

        .dk-stat-icon {
          font-size:25px;
          min-width:28px;
        }

        .dk-stat h3 {
          font-size:10px;
        }

        .dk-stat strong {
          font-size:21px;
        }

      }

    `;

    document.head.appendChild(style);

  }


  /* ===============================
     3. MSAIDIZI
  ================================= */
  function dkNumber(value) {
    return Number(value || 0).toLocaleString("en-US");

  }


  function dkDate() {
    return new Date().toLocaleDateString("sw-TZ", {

      day: "2-digit",
      month: "2-digit",
      year: "numeric"

    });

  }


  function dkTime() {
    return new Date().toLocaleTimeString("en-GB", {

      hour: "2-digit",
      minute: "2-digit"
    });
  }


  function dkElement(id) {

    return document.getElementById(id);

  }

/* ===============================
   JINA LA MTUMIAJI ALIYEINGIA
================================ */
function dkGetLoggedInUserName() {

  const user =
    window.currentUser ||
    window.currentUserData ||
    window.loggedInUser ||
    window.userData ||
    window.user ||
    {};

  const firstName =
    user.FIRST_NAME ||
    user.FIRSTNAME ||
    user.firstName ||
    user.first_name ||
    user.jinaLaKwanza ||
    "";

  const lastName =
    user.LAST_NAME ||
    user.LASTNAME ||
    user.lastName ||
    user.last_name ||
    user.jinaLaMwisho ||
    "";

  let fullName = `${firstName} ${lastName}`.trim();

  if (!fullName) {
    fullName =
      user.FULL_NAME ||
      user.fullName ||
      user.full_name ||
      user.NAME ||
      user.name ||
      "";
  }

  const names = String(fullName)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!names.length) return "MTUMIAJI";

  if (names.length === 1) {
    return names[0].toUpperCase();
  }

  return `${names[0]} ${names[names.length - 1]}`.toUpperCase();
}


  /* ==================================
     4. DASHBOARD HTML
  ================================= */
  function renderDashboardHTML() {

    return `

      <div id="dokasesRoot">

        <!-- KARIBU -->
        <div class="dk-welcome">

          <div>

     <h2>⌂ Karibu, ${dkGetLoggedInUserName()}</h2>

            <p>
              Muhtasari wa hali ya mfumo wa DServices.
            </p>

          </div>

          <div>

            <span class="dk-date">
              Tarehe: ${dkDate()} ${dkTime()}
            </span>

            <button
              type="button"
              class="dk-refresh"
              id="dkRefreshButton"
            >
              ↻ SASISHA
            </button>

          </div>

        </div>


        <!-- TAKWIMU -->
        <div class="dk-stats">

          <article class="dk-stat dk-blue">

            <div class="dk-stat-icon">🏛️</div>

            <div>

              <h3>JUMLA YA ACCOUNTS</h3>

              <strong id="dkAccounts">—</strong>

              <small>Taasisi zote</small>

            </div>

          </article>


          <article class="dk-stat dk-green">

            <div class="dk-stat-icon">👥</div>

            <div>

              <h3>JUMLA WATUMIAJI</h3>

              <strong id="dkUsers">—</strong>

              <small>Watumiaji wote</small>

            </div>

          </article>


          <article class="dk-stat dk-teal">

            <div class="dk-stat-icon">✔️</div>

            <div>

              <h3>AKAUNTI HAI</h3>

              <strong id="dkActiveAccounts">—</strong>

              <small>Akaunti hai</small>

            </div>

          </article>


          <article class="dk-stat dk-red">

            <div class="dk-stat-icon">✖️</div>

            <div>

              <h3>AKAUNTI ZISIZOHAI</h3>

              <strong id="dkSuspendedAccounts">—</strong>

              <small>Akaunti zilizosimamishwa</small>

            </div>

          </article>


          <article class="dk-stat dk-purple">

            <div class="dk-stat-icon">🧩</div>

            <div>

              <h3>JUMLA YA HUDUMA</h3>

              <strong id="dkServices">—</strong>

              <small>Huduma za DServices</small>

            </div>

          </article>


          <article class="dk-stat dk-orange">

            <div class="dk-stat-icon">👨‍💼</div>

            <div>

              <h3>WASIMAMIZI</h3>

              <strong id="dkManagers">—</strong>

              <small>Timu ya usimamizi</small>

            </div>

          </article>


          <article class="dk-stat dk-green">

            <div class="dk-stat-icon">💰</div>

            <div>

              <h3>MAPATO YA MFUMO</h3>

              <strong id="dkRevenue">—</strong>

              <small>Mapato jumla</small>

            </div>

          </article>


          <article class="dk-stat dk-dark">

            <div class="dk-stat-icon">📅</div>

            <div>

              <h3>USAJILI UNAOKARIBIA KUISHA</h3>

              <strong id="dkExpiring">—</strong>

              <small>Inahitaji uangalizi</small>

            </div>

          </article>

        </div>


        <!-- UCHAMBUZI NA MATUKIO -->
        <div class="dk-panels">


          <section class="dk-panel">

            <div class="dk-panel-title">
              📊 Ukuaji wa Mfumo
            </div>

            <div class="dk-panel-body">

              <div id="dkGrowthChart" class="dk-empty">

                Taarifa za ukuaji zitaonekana hapa
                baada ya kuunganishwa na API.

              </div>

            </div>

          </section>


          <section class="dk-panel">

            <div class="dk-panel-title">
              🔔 Matukio Muhimu
            </div>

            <div class="dk-panel-body">

              <div id="dkEvents" class="dk-empty">

                Hakuna taarifa za matukio zilizopatikana.

              </div>

            </div>

          </section>


        </div>


     <!-- AKAUNTI MPYA NA TAHADHARI -->
        <div class="dk-panels">

          <section class="dk-panel">

            <div class="dk-panel-title">
              ⭐ Akaunti Zilizosajiliwa Hivi Karibuni
            </div>

            <div class="dk-panel-body">

              <div class="dk-table-wrap">

                <table class="dk-table">

                  <thead>

                    <tr>

                      <th>#</th>

                      <th>Jina la Akaunti</th>

                      <th>Aina</th>

                      <th>Tarehe</th>

                      <th>Hali</th>

                    </tr>

                  </thead>

                  <tbody id="dkRecentAccounts">

                    <tr>

                      <td colspan="5" class="dk-empty">
                        Hakuna taarifa za akaunti zilizopatikana.
                      </td>

                    </tr>

                  </tbody>

                </table>

              </div>

            </div>

          </section>


          <section class="dk-panel">

            <div class="dk-panel-title">
              ⚠️ Tahadhari na Uangalizi
            </div>

            <div class="dk-panel-body">

              <div id="dkAlerts">

                <div class="dk-alert-row">

                  <span class="dk-alert-count">—</span>

                  <span class="dk-alert-text">
                    Usajili unaokaribia kuisha
                  </span>

                  <span class="dk-link">
                    Angalia
                  </span>

                </div>


                <div class="dk-alert-row">

                  <span class="dk-alert-count">—</span>

                  <span class="dk-alert-text">
                    Akaunti zilizosimamishwa
                  </span>

                  <span class="dk-link">
                    Angalia
                  </span>

                </div>


                <div class="dk-alert-row">

                  <span class="dk-alert-count">—</span>

                  <span class="dk-alert-text">
                    Malipo yanayosubiri kuthibitishwa
                  </span>

                  <span class="dk-link">
                    Thibitisha
                  </span>

                </div>


                <div class="dk-alert-row">

                  <span class="dk-alert-count">—</span>

                  <span class="dk-alert-text">
                    Matukio ya usalama
                  </span>

                  <span class="dk-link">
                    Angalia
                  </span>

                </div>

              </div>

            </div>

          </section>


        </div>


        <!-- STATUS -->
        <div class="dk-system-footer">

          <span>
            🟢 DOKASES MANAGEMENT
          </span>

          <span>
            Toleo: ${DOKASES.version}
          </span>

          <span>
            Mtandao:
            ${navigator.onLine ? "ONLINE" : "OFFLINE"}
          </span>

        </div>


        <div
          id="dkDashboardMessage"
          class="dk-message"
          role="status"
        ></div>

      </div>

    `;

  }


  /* ==================================
     5. KUJAZA TAKWIMU
  ================================ */
  function renderStatistics(stats) {

    DOKASES.stats = stats || {};

    const values = {

      dkAccounts: stats.accounts,

      dkUsers: stats.users,

      dkServices: stats.services,

      dkManagers: stats.teams,

      dkActiveAccounts: stats.activeAccounts,

      dkSuspendedAccounts: stats.suspendedAccounts,

      dkExpiring: stats.expiringAccounts,

      dkRevenue: stats.revenue

    };


    Object.keys(values).forEach(id => {

      const element = dkElement(id);

      if (element) {

        const value = values[id];

        if (value !== undefined && value !== null) {

          element.textContent =
            id === "dkRevenue"
              ? "TZS " + dkNumber(value)
              : dkNumber(value);

        }

      }

    });

  }


  /* ================================
     6. KUPATA TAARIFA ZA DASHBOARD
  ================================= */
  async function loadDashboardData() {
    if (DOKASES.loading) return;

    if (!navigator.onLine) {

      showDashboardMessage(
        "Hakuna mtandao. Unganisha intaneti ili kupata takwimu mpya.",
        "error"
      );

      return;

    }

    if (typeof window.callAPI !== "function") {

      showDashboardMessage(
        "callAPI haijapatikana.",
        "error"
      );

      return;

    }

    DOKASES.loading = true;

    const button = dkElement("dkRefreshButton");

    if (button) {

      button.disabled = true;

      button.textContent = "INAPAKIA...";

    }

    try {

      const result = await window.callAPI({

        action: "getAdminDashboard",

        token: window.sessionToken

      });


      if (!result || result.success !== true) {

        throw new Error(
          result?.message ||
          "Takwimu za mfumo hazikupatikana."
        );

      }


      renderStatistics(result.stats || {});

      showDashboardMessage(
        "Takwimu za mfumo zimepakiwa kikamilifu.",
        "success"
      );

    } catch (error) {

      console.error(
        "DOKASES Dashboard Error:",
        error
      );

      showDashboardMessage(
        error.message ||
        "Imeshindikana kupata takwimu za mfumo.",
        "error"
      );

    } finally {

      DOKASES.loading = false;

      if (button) {

        button.disabled = false;

        button.textContent = "↻ SASHISHA";

      }

    }

  }


  /* ==================================
     7. UJUMBE
  ================================ */
  function showDashboardMessage(message, type) {

    const element = dkElement("dkDashboardMessage");

    if (!element) return;

    element.textContent = message;

    element.className =
      "dk-message " +
      (type === "error" ? "error" : "");

  }


  /* ================================
     8. KUANZISHA DASHBOARD
  ================================= */

  window.renderDokasesDashboard = function (workspace) {

    if (!workspace) {

      console.error(
        "DOKASES: Dashboard workspace haijapatikana."
      );

      return;

    }

    dokasesStyles();

    workspace.innerHTML = renderDashboardHTML();

    DOKASES.initialized = true;

    DOKASES.currentPage = "dashboard";


    const refreshButton = dkElement("dkRefreshButton");

    if (refreshButton) {

      refreshButton.addEventListener(
        "click",
        loadDashboardData
      );

    }


    loadDashboardData();

    console.log(
      "DS MANAGEMENT DASHBOARD imeanzishwa."
    );

  };


})();