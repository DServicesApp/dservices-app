/* =====================================================
   DSERVICES - BEAUTY SALON SMART DASHBOARD
   FILE: beautysalon.js
   VERSION: 1.0.0
===================================================== */

(function () {

  "use strict";

  /* =====================================================
     1. CONFIGURATION
  ===================================================== */

  const BEAUTY_CONFIG = {
    green: "#4b5320",
    orange: "#f28c28",
    background: "#f4f6f8",
    refreshInterval: 60000
  };


  /* =====================================================
     2. HELPERS
  ===================================================== */

  const money = value =>
    "Tsh " + Number(value || 0).toLocaleString("en-US");

  const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);

  const getUserName = () => {

    const user =
      window.currentUser ||
      window.user ||
      {};

    return (
      user.FULL_NAME ||
      user.fullName ||
      user.NAME ||
      user.name ||
      user.USERNAME ||
      user.username ||
      "Mtumiaji"
    );

  };


  /* =====================================================
     3. DATE HELPERS
  ===================================================== */

  function getToday() {

    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Dar_es_Salaam",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());

    const result = {};

    parts.forEach(p => {
      result[p.type] = p.value;
    });

    return new Date(
      Number(result.year),
      Number(result.month) - 1,
      Number(result.day)
    );

  }


  function formatDate(date) {

    return new Intl.DateTimeFormat("sw-TZ", {
      timeZone: "Africa/Dar_es_Salaam",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(date);

  }


  function dateKey(date) {

    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");

    return `${y}-${m}-${d}`;

  }


  function getMonthName(month) {

    return [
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
    ][month];

  }


  /* =====================================================
     4. WEEK CALCULATION
     MONDAY - SUNDAY
  ===================================================== */

  function getWeeks(year, month) {

    const firstDay = new Date(year, month, 1);

    const lastDay = new Date(year, month + 1, 0);

    const weeks = [];

    let start = new Date(firstDay);

    const day = start.getDay();

    start.setDate(
      start.getDate() - (day === 0 ? 6 : day - 1)
    );

    let number = 1;

    while (start <= lastDay) {

      const end = new Date(start);

      end.setDate(end.getDate() + 6);

      weeks.push({
        number,
        start: new Date(start),
        end: new Date(end)
      });

      start.setDate(start.getDate() + 7);

      number++;

    }

    return weeks;

  }


  /* =====================================================
     5. DASHBOARD DATA
  ===================================================== */

  let BEAUTY_DATA = {

    customers: [],
    orders: [],
    services: [],
    staff: [],
    attendance: [],
    transactions: [],
    products: []

  };


  function normalizeData(data) {

    return {
      customers: data.customers || [],
      orders: data.orders || [],
      services: data.services || [],
      staff: data.staff || [],
      attendance: data.attendance || [],
      transactions: data.transactions || [],
      products: data.products || []
    };

  }


  /* =====================================================
     6. FINANCIAL CALCULATIONS
  ===================================================== */

  function getFinancialSummary(start, end) {

    const transactions = BEAUTY_DATA.transactions.filter(item => {

      const date = String(
        item.DATE ||
        item.date ||
        item.TRANSACTION_DATE ||
        ""
      ).slice(0, 10);

      const status = String(
        item.STATUS ||
        item.status ||
        ""
      ).toUpperCase();

      return (
        date >= dateKey(start) &&
        date <= dateKey(end) &&
        !["CANCELLED", "CANCELED", "VOID", "IMEFUTWA"].includes(status)
      );

    });


    let income = 0;
    let expenses = 0;
    let debts = 0;

    transactions.forEach(item => {

      const type = String(
        item.TYPE ||
        item.type ||
        item.TRANSACTION_TYPE ||
        ""
      ).toUpperCase();

      const amount = Number(
        item.AMOUNT ||
        item.amount ||
        0
      );

      const debt = Number(
        item.DEBT ||
        item.debt ||
        0
      );

      if (
        ["INCOME", "MAPATO", "SALE", "PAYMENT"].includes(type)
      ) {
        income += amount;
      }

      if (
        ["EXPENSE", "MATUMIZI", "PURCHASE"].includes(type)
      ) {
        expenses += amount;
      }

      debts += debt;

    });


    return {
      income,
      expenses,
      profit: income - expenses,
      debts,
      count: transactions.length
    };

  }


  /* =====================================================
     7. MAIN DASHBOARD
  ===================================================== */

  window.renderBeautySalonDashboard = function (
    workspace,
    data = {}
  ) {

    if (!workspace) return;

    BEAUTY_DATA = normalizeData(data);

    const today = getToday();

    const year = today.getFullYear();

    const month = today.getMonth();


    /* =================================
       DASHBOARD HTML
    ================================= */

    workspace.innerHTML = `

      <div id="beautySalonDashboard">

        <!-- WELCOME -->

        <div class="bs-welcome">

          <div>

            <h2>
              ✨ Karibu, ${escapeHTML(getUserName())}
            </h2>

            <p>
              Muhtasari wa shughuli za Beauty Salon.
            </p>

          </div>

          <div class="bs-business-status">
            <span></span>
            BIASHARA
          </div>

        </div>


        <!-- STATISTICS -->

        <div class="bs-stats-grid">

          <div class="bs-stat-card">
            <div class="bs-stat-icon">👥</div>
            <div class="bs-stat-label">WATEJA</div>
            <div class="bs-stat-value" id="bsCustomers">0</div>
            <small>Jumla ya wateja</small>
          </div>

          <div class="bs-stat-card">
            <div class="bs-stat-icon">📋</div>
            <div class="bs-stat-label">ODA ZA LEO</div>
            <div class="bs-stat-value" id="bsOrders">0</div>
            <small>Oda zilizopokelewa</small>
          </div>

          <div class="bs-stat-card">
            <div class="bs-stat-icon">✂️</div>
            <div class="bs-stat-label">HUDUMA</div>
            <div class="bs-stat-value" id="bsServices">0</div>
            <small>Zilizokamilika leo</small>
          </div>

          <div class="bs-stat-card">
            <div class="bs-stat-icon">💰</div>
            <div class="bs-stat-label">MAPATO</div>
            <div class="bs-stat-value" id="bsIncome">Tsh 0</div>
            <small>Mapato ya leo</small>
          </div>

          <div class="bs-stat-card">
            <div class="bs-stat-icon">💸</div>
            <div class="bs-stat-label">MATUMIZI</div>
            <div class="bs-stat-value" id="bsExpenses">Tsh 0</div>
            <small>Matumizi ya leo</small>
          </div>

          <div class="bs-stat-card">
            <div class="bs-stat-icon">📈</div>
            <div class="bs-stat-label">FAIDA</div>
            <div class="bs-stat-value" id="bsProfit">Tsh 0</div>
            <small>Faida ya leo</small>
          </div>

        </div>


        <!-- FINANCIAL SUMMARY -->

        <section class="bs-section bs-finance">

          <div class="bs-section-heading">

            <div>
              <h3>💰 MUHTASARI WA FEDHA</h3>
              <p>Fuatilia hali ya fedha za saluni.</p>
            </div>

          </div>


          <div class="bs-finance-controls">

            <select id="bsYear"></select>

            <select id="bsMonth"></select>

          </div>


          <div class="bs-period-buttons">

            <button class="active" id="bsTodayBtn">
              LEO
            </button>

            <button id="bsWeekBtn">
              WIKI
            </button>

          </div>


          <div id="bsWeekSelector" class="hidden">

            <select id="bsWeek"></select>

          </div>


          <div class="bs-period-label" id="bsPeriodLabel"></div>


          <div class="bs-finance-grid">

            <div class="bs-finance-card">
              <small>MAPATO</small>
              <strong id="bsFinanceIncome">Tsh 0</strong>
            </div>

            <div class="bs-finance-card">
              <small>MATUMIZI</small>
              <strong id="bsFinanceExpenses">Tsh 0</strong>
            </div>

            <div class="bs-finance-card">
              <small>FAIDA</small>
              <strong id="bsFinanceProfit">Tsh 0</strong>
            </div>

            <div class="bs-finance-card">
              <small>MADENI</small>
              <strong id="bsFinanceDebts">Tsh 0</strong>
            </div>

          </div>


          <div class="bs-finance-footer">
            IDADI YA MIAMALA:
            <strong id="bsFinanceCount">0</strong>
          </div>

        </section>


        <!-- ORDERS -->

        <section class="bs-section">

          <div class="bs-section-heading">

            <div>
              <h3>📋 ODA ZA LEO</h3>
              <p>Muhtasari wa huduma zinazoendelea.</p>
            </div>

            <button class="bs-link-btn"
              onclick="window.openModuleFromDashboard?.('ODA')">
              ONA ZOTE →
            </button>

          </div>

          <div class="bs-order-summary">

            <div>
              <strong id="bsNewOrders">0</strong>
              <small>Oda mpya</small>
            </div>

            <div>
              <strong id="bsPendingOrders">0</strong>
              <small>Zinasubiri</small>
            </div>

            <div>
              <strong id="bsActiveOrders">0</strong>
              <small>Zinaendelea</small>
            </div>

            <div>
              <strong id="bsCompletedOrders">0</strong>
              <small>Zimekamilika</small>
            </div>

          </div>

          <div id="bsOrderList"></div>

        </section>


        <!-- BUSINESS PERFORMANCE -->

        <section class="bs-section">

          <h3>📊 UTENDAJI WA BIASHARA</h3>

          <div class="bs-performance-grid">

            <div class="bs-performance-card">
              <h4>MAPATO NA MATUMIZI</h4>
              <div id="bsFinanceChart"></div>
            </div>

            <div class="bs-performance-card">
              <h4>HUDUMA ZINAZOPENDWA</h4>
              <div id="bsPopularServices"></div>
            </div>

          </div>

        </section>


        <!-- STAFF -->

        <section class="bs-section">

          <div class="bs-section-heading">

            <h3>👥 UTENDAJI WA WAFANYAKAZI</h3>

            <button class="bs-link-btn"
              onclick="window.openModuleFromDashboard?.('WATUMISHI')">
              ONA ZOTE →
            </button>

          </div>

          <div class="bs-staff-summary">

            <div>
              <strong id="bsStaffTotal">0</strong>
              <small>Wafanyakazi wote</small>
            </div>

            <div>
              <strong id="bsStaffPresent">0</strong>
              <small>Waliopo kazini</small>
            </div>

          </div>

        </section>


        <!-- INVENTORY -->

        <section class="bs-section">

          <div class="bs-section-heading">

            <h3>📦 TAARIFA ZA BIDHAA</h3>

            <button class="bs-link-btn"
              onclick="window.openModuleFromDashboard?.('BIDHAA & VIFAA')">
              SIMAMIA →
            </button>

          </div>

          <div id="bsInventoryAlerts"></div>

        </section>


        <!-- QUICK ACTIONS -->

        <section class="bs-section">

          <h3>⚡ VITENDO VYA HARAKA</h3>

          <div class="bs-quick-actions">

            <button onclick="window.openModuleFromDashboard?.('ODA')">
              ＋ ODA MPYA
            </button>

            <button onclick="window.openModuleFromDashboard?.('WATEJA')">
              ＋ MTEJA MPYA
            </button>

            <button onclick="window.openModuleFromDashboard?.('HUDUMA')">
              ＋ HUDUMA
            </button>

            <button onclick="window.openModuleFromDashboard?.('FEDHA')">
              ＋ MAPATO
            </button>

          </div>

        </section>

      </div>

    `;


    /* =================================
       LOAD CSS
    ================================= */

    addBeautyStyles();


    /* =================================
       INITIALIZE DASHBOARD
    ================================= */

    initializeFinance(year, month);

    updateStatistics();

    updateOrders();

    updateStaff();

    updateInventory();

    updatePerformance();

  };


  /* =====================================================
     8. FINANCIAL PERIOD CONTROLS
  ===================================================== */

  function initializeFinance(year, month) {

    const yearSelect = document.getElementById("bsYear");
    const monthSelect = document.getElementById("bsMonth");

    if (!yearSelect || !monthSelect) return;


    const currentYear = getToday().getFullYear();

    for (let y = currentYear; y >= currentYear - 5; y--) {

      yearSelect.innerHTML += `
        <option value="${y}" ${y === year ? "selected" : ""}>
          ${y}
        </option>
      `;

    }


    for (let m = 0; m < 12; m++) {

      monthSelect.innerHTML += `
        <option value="${m}" ${m === month ? "selected" : ""}>
          ${getMonthName(m)}
        </option>
      `;

    }


    yearSelect.onchange = updateFinance;

    monthSelect.onchange = updateFinance;


    document.getElementById("bsTodayBtn").onclick = () => {

      setFinanceMode("today");

    };


    document.getElementById("bsWeekBtn").onclick = () => {

      setFinanceMode("week");

    };


    document.getElementById("bsWeek").onchange = updateFinance;


    updateFinance();

  }


  let financeMode = "today";


  function setFinanceMode(mode) {

    financeMode = mode;

    document.getElementById("bsTodayBtn")
      .classList.toggle("active", mode === "today");

    document.getElementById("bsWeekBtn")
      .classList.toggle("active", mode === "week");

    document.getElementById("bsWeekSelector")
      .classList.toggle("hidden", mode !== "week");

    updateFinance();

  }


  function updateFinance() {

    const year = Number(document.getElementById("bsYear").value);

    const month = Number(document.getElementById("bsMonth").value);

    const today = getToday();

    let start;
    let end;

    const weeks = getWeeks(year, month);

    const weekSelect = document.getElementById("bsWeek");


    if (financeMode === "today") {

      const selectedDate =
        year === today.getFullYear() &&
        month === today.getMonth()
          ? today
          : new Date(year, month + 1, 0);

      start = new Date(selectedDate);
      end = new Date(selectedDate);

      document.getElementById("bsPeriodLabel").textContent =
        "Kipindi: " + formatDate(start);

    } else {

      weekSelect.innerHTML = weeks.map((week, index) => {

        return `
          <option value="${index}">
            WIKI ${week.number}:
            ${formatDate(week.start)} - ${formatDate(week.end)}
          </option>
        `;

      }).join("");


      const selectedIndex = Math.min(
        Math.floor((today.getDate() - 1) / 7),
        weeks.length - 1
      );

      if (!weekSelect.dataset.initialized) {

        weekSelect.value = String(selectedIndex);

        weekSelect.dataset.initialized = "true";

      }

      const week = weeks[Number(weekSelect.value)] || weeks[0];

      start = week.start;
      end = week.end;

      document.getElementById("bsPeriodLabel").textContent =
        "Kipindi: " + formatDate(start) +
        " - " + formatDate(end);

    }


    const summary = getFinancialSummary(start, end);


    document.getElementById("bsFinanceIncome").textContent =
      money(summary.income);

    document.getElementById("bsFinanceExpenses").textContent =
      money(summary.expenses);

    document.getElementById("bsFinanceProfit").textContent =
      money(summary.profit);

    document.getElementById("bsFinanceDebts").textContent =
      money(summary.debts);

    document.getElementById("bsFinanceCount").textContent =
      summary.count;

  }


  /* =====================================================
     9. STATISTICS
  ===================================================== */

  function updateStatistics() {

    const today = dateKey(getToday());

    const orders = BEAUTY_DATA.orders;

    const completed = orders.filter(item => {

      const status = String(item.STATUS || item.status || "")
        .toUpperCase();

      const date = String(item.DATE || item.date || "").slice(0, 10);

      return date === today &&
        ["COMPLETED", "COMPLETED", "IMEKAMILIKA"].includes(status);

    });

    const finance = getFinancialSummary(
      getToday(),
      getToday()
    );


    document.getElementById("bsCustomers").textContent =
      BEAUTY_DATA.customers.length;

    document.getElementById("bsOrders").textContent =
      orders.filter(item =>
        String(item.DATE || item.date || "").slice(0, 10) === today
      ).length;

    document.getElementById("bsServices").textContent =
      completed.length;

    document.getElementById("bsIncome").textContent =
      money(finance.income);

    document.getElementById("bsExpenses").textContent =
      money(finance.expenses);

    document.getElementById("bsProfit").textContent =
      money(finance.profit);

  }


  /* =====================================================
     10. ORDERS
  ===================================================== */

  function updateOrders() {

    const today = dateKey(getToday());

    const orders = BEAUTY_DATA.orders.filter(item => {

      return String(item.DATE || item.date || "").slice(0, 10) === today;

    });


    const status = item =>
      String(item.STATUS || item.status || "").toUpperCase();


    document.getElementById("bsNewOrders").textContent =
      orders.length;

    document.getElementById("bsPendingOrders").textContent =
      orders.filter(x => ["PENDING", "INASUBIRI"].includes(status(x))).length;

    document.getElementById("bsActiveOrders").textContent =
      orders.filter(x => ["ACTIVE", "INAENDELEA"].includes(status(x))).length;

    document.getElementById("bsCompletedOrders").textContent =
      orders.filter(x => ["COMPLETED", "IMEKAMILIKA"].includes(status(x))).length;


    const list = document.getElementById("bsOrderList");

    if (!orders.length) {

      list.innerHTML = `
        <div class="bs-empty">
          Hakuna oda zilizorekodiwa leo.
        </div>
      `;

      return;

    }


    list.innerHTML = orders.slice(0, 5).map(item => {

      return `
        <div class="bs-order-row">

          <strong>
            ${escapeHTML(item.CUSTOMER_NAME || item.customerName || "Mteja")}
          </strong>

          <span>
            ${escapeHTML(item.SERVICE_NAME || item.serviceName || "Huduma")}
          </span>

          <span>
            ${escapeHTML(item.STATUS || item.status || "")}
          </span>

        </div>
      `;

    }).join("");

  }


  /* =====================================================
     11. STAFF
  ===================================================== */

  function updateStaff() {

    const today = dateKey(getToday());

    const present = BEAUTY_DATA.attendance.filter(item => {

      const date = String(item.DATE || item.date || "").slice(0, 10);

      const status = String(item.STATUS || item.status || "")
        .toUpperCase();

      return date === today &&
        ["PRESENT", "YUPO", "YES"].includes(status);

    });


    document.getElementById("bsStaffTotal").textContent =
      BEAUTY_DATA.staff.length;

    document.getElementById("bsStaffPresent").textContent =
      present.length;

  }


  /* =====================================================
     12. INVENTORY
  ===================================================== */

  function updateInventory() {

    const products = BEAUTY_DATA.products;

    const low = products.filter(item => {

      const quantity = Number(item.QUANTITY || item.quantity || 0);

      const minimum = Number(item.MIN_STOCK || item.minStock || 0);

      return quantity <= minimum;

    });


    const container = document.getElementById("bsInventoryAlerts");

    if (!low.length) {

      container.innerHTML = `
        <div class="bs-empty">
          Hakuna tahadhari za bidhaa.
        </div>
      `;

      return;

    }


    container.innerHTML = low.slice(0, 5).map(item => {

      const quantity = Number(item.QUANTITY || item.quantity || 0);

      return `
        <div class="bs-alert-row">
          ⚠️
          ${escapeHTML(item.NAME || item.name || "Bidhaa")}
          <strong>${quantity}</strong>
        </div>
      `;

    }).join("");

  }


  /* =====================================================
     13. PERFORMANCE
  ===================================================== */

  function updatePerformance() {

    const services = BEAUTY_DATA.services;

    const container = document.getElementById("bsPopularServices");

    if (!services.length) {

      container.innerHTML = `
        <div class="bs-empty">
          Hakuna taarifa za huduma.
        </div>
      `;

      return;

    }


    container.innerHTML = services.slice(0, 5).map(item => {

      return `
        <div class="bs-alert-row">
          ✂️
          ${escapeHTML(item.NAME || item.name || "Huduma")}
        </div>
      `;

    }).join("");

  }


  /* =====================================================
     14. CSS
  ===================================================== */

  function addBeautyStyles() {

    if (document.getElementById("beautySalonStyles")) return;

    const style = document.createElement("style");

    style.id = "beautySalonStyles";

    style.textContent = `

      #beautySalonDashboard {
        width: 100%;
        padding: 0 2px 25px;
        color: #263238;
        font-family: inherit;
      }

      .bs-welcome {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        background: #fff;
        padding: 17px;
        border-radius: 12px;
        border-left: 4px solid #f28c28;
        margin-bottom: 12px;
      }

      .bs-welcome h2 {
        margin: 0 0 5px;
        font-size: 19px;
        color: #4b5320;
      }

      .bs-welcome p {
        margin: 0;
        font-size: 12px;
        color: #718096;
      }

      .bs-business-status {
        font-size: 10px;
        color: #23833d;
        white-space: nowrap;
      }

      .bs-business-status span {
        display: inline-block;
        width: 8px;
        height: 8px;
        background: #23833d;
        border-radius: 50%;
      }

      .bs-stats-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
        margin-top: -12px;
        margin-bottom: 15px;
      }

      .bs-stat-card {
        background: #fff;
        padding: 13px;
        border-radius: 11px;
        border-left: 3px solid #f28c28;
        box-shadow: 0 2px 8px rgba(0,0,0,.04);
        min-width: 0;
      }

      .bs-stat-icon {
        font-size: 20px;
        margin-bottom: 7px;
      }

      .bs-stat-label {
        font-size: 10px;
        font-weight: 700;
        color: #718096;
      }

      .bs-stat-value {
        font-size: 18px;
        font-weight: 800;
        color: #4b5320;
        margin: 5px 0;
        overflow-wrap: anywhere;
      }

      .bs-stat-card small {
        font-size: 10px;
        color: #87919b;
      }

      .bs-section {
        background: #fff;
        border-radius: 12px;
        padding: 15px;
        margin-bottom: 14px;
        box-shadow: 0 2px 8px rgba(0,0,0,.035);
      }

      .bs-section h3 {
        color: #4b5320;
        font-size: 14px;
        margin: 0 0 12px;
      }

      .bs-section-heading {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        margin-bottom: 13px;
      }

      .bs-section-heading h3 {
        margin-bottom: 4px;
      }

      .bs-section-heading p {
        margin: 0;
        font-size: 11px;
        color: #87919b;
      }

      .bs-link-btn {
        border: 0;
        background: transparent;
        color: #4b5320;
        font-weight: 700;
        font-size: 11px;
        cursor: pointer;
      }

      .bs-finance-controls {
        display: flex;
        gap: 10px;
        margin-bottom: 12px;
      }

      .bs-finance-controls select,
      #bsWeek {
        padding: 10px;
        border: 1px solid #e1e5e9;
        border-radius: 8px;
        background: #f8fafc;
        color: #4b5320;
        font-weight: 700;
        min-width: 0;
      }

      .bs-period-buttons {
        display: flex;
        gap: 8px;
        margin-bottom: 12px;
      }

      .bs-period-buttons button {
        flex: 1;
        padding: 10px;
        border: 1px solid #e1e5e9;
        border-radius: 8px;
        background: #f5f6f4;
        color: #4b5320;
        font-weight: 700;
      }

      .bs-period-buttons button.active {
        background: #4b5320;
        color: white;
        border-color: #4b5320;
      }

      .bs-period-label {
        font-size: 11px;
        color: #718096;
        margin-bottom: 12px;
      }

      .bs-finance-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 9px;
      }

      .bs-finance-card {
        background: #f7f8f5;
        padding: 13px;
        border-radius: 9px;
        min-width: 0;
      }

      .bs-finance-card small {
        display: block;
        color: #718096;
        font-size: 10px;
        margin-bottom: 6px;
      }

      .bs-finance-card strong {
        color: #4b5320;
        font-size: 15px;
        overflow-wrap: anywhere;
      }

      .bs-finance-footer {
        border-top: 1px solid #edf0ed;
        margin-top: 12px;
        padding-top: 12px;
        font-size: 11px;
        color: #718096;
      }

      .bs-finance-footer strong {
        color: #4b5320;
      }

      .bs-order-summary,
      .bs-staff-summary {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
        margin-bottom: 12px;
      }

      .bs-staff-summary {
        grid-template-columns: repeat(2, 1fr);
      }

      .bs-order-summary div,
      .bs-staff-summary div {
        background: #f7f8f5;
        padding: 12px 7px;
        border-radius: 8px;
        text-align: center;
      }

      .bs-order-summary strong,
      .bs-staff-summary strong {
        display: block;
        font-size: 19px;
        color: #4b5320;
      }

      .bs-order-summary small,
      .bs-staff-summary small {
        display: block;
        font-size: 9px;
        color: #718096;
      }

      .bs-order-row {
        display: grid;
        grid-template-columns: 1fr 1fr auto;
        gap: 8px;
        padding: 11px 0;
        border-bottom: 1px solid #edf0ed;
        font-size: 11px;
      }

      .bs-order-row strong {
        color: #4b5320;
      }

      .bs-order-row span {
        color: #718096;
      }

      .bs-performance-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }

      .bs-performance-card {
        background: #f8faf8;
        padding: 12px;
        border-radius: 9px;
      }

      .bs-performance-card h4 {
        font-size: 11px;
        color: #4b5320;
        margin: 0 0 12px;
      }

      .bs-alert-row {
        padding: 10px 0;
        border-bottom: 1px solid #edf0ed;
        font-size: 12px;
        color: #4b5320;
      }

      .bs-alert-row strong {
        float: right;
      }

      .bs-quick-actions {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 9px;
      }

      .bs-quick-actions button {
        background: #4b5320;
        color: white;
        border: 0;
        border-radius: 8px;
        padding: 13px 8px;
        font-size: 11px;
        font-weight: 700;
      }

      .bs-empty {
        text-align: center;
        padding: 18px 8px;
        color: #87919b;
        font-size: 11px;
      }

      .hidden {
        display: none !important;
      }


      /* TABLET */

      @media(max-width: 850px) {

        .bs-stats-grid {
          grid-template-columns: repeat(2, 1fr);
        }

        .bs-performance-grid {
          grid-template-columns: 1fr;
        }

      }


      /* MOBILE */

      @media(max-width: 500px) {

        .bs-welcome {
          padding: 13px;
        }

        .bs-welcome h2 {
          font-size: 16px;
        }

        .bs-stat-card {
          padding: 11px;
        }

        .bs-stat-value {
          font-size: 16px;
        }

        .bs-order-summary {
          grid-template-columns: repeat(2, 1fr);
        }
        .bs-section {
          padding: 12px;
        }
        .bs-finance-controls select {
          width: 50%;
        }
      }
    `;

    document.head.appendChild(style);

  }
})();