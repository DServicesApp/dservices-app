/* ==============================
BEAUTY SALON SMART DASHBOARD
 FILE: beautysalon.js
 VERSION: 2.0.0
================================ */
(function () {
"use strict";

/* ===============================
 1. CONFIGURATION
=============================== */
const BEAUTY_CONFIG = {
  green: "#4b5320",
  orange: "#f28c28",
  blue: "#007f95",
  yellow: "#fff1b8",
  background: "#f4f6f8",
  refreshInterval: 60000
};


/* =============================
 2. HELPERS
================================ */
const $ = id => document.getElementById(id);

const money = value =>
  "Tsh " + Number(value || 0).toLocaleString("en-US");

const safe = value =>
  String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);

const getField = (item, fields, fallback = "") => {
  for (const field of fields) {
    if (item && item[field] !== undefined &&
        item[field] !== null && item[field] !== "") {
      return item[field];
    }
  }
  return fallback;
};

const getUserName = (data = {}) => {

  const sources = [
    data,
    data.currentUser,
    data.currentUserData,
    data.user,
    data.userData,
    window.currentUser,
    window.currentUserData,
    window.user
  ];

  const fields = [
    "FULL_NAME", "fullName", "FULLNAME",
    "full_name", "NAME", "name", "JINA", "jina"
  ];

  let fullName = "";

  for (const user of sources) {

    if (!user) continue;

    if (typeof user === "string") {
      fullName = user.trim();
    } else {

      for (const field of fields) {
        if (user[field]) {
          fullName = String(user[field]).trim();
          break;
        }
      }

      if (!fullName) {
        const first = user.FIRST_NAME ||
          user.firstName || user.first_name || "";

        const last = user.LAST_NAME ||
          user.lastName || user.last_name || "";

        fullName = `${first} ${last}`.trim();
      }
    }

    if (fullName) break;
  }

  const names = fullName.trim().split(/\s+/).filter(Boolean);

  if (!names.length) return "MTUMIAJI";

  if (names.length === 1) return names[0].toUpperCase();

  return `${names[0]} ${names[names.length - 1]}`.toUpperCase();
};


/* =============================
 3. DATE HELPERS
=============================== */
function getToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Dar_es_Salaam",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());

  const result = {};

  parts.forEach(p => result[p.type] = p.value);

  return new Date(
    Number(result.year),
    Number(result.month) - 1,
    Number(result.day)
  );
}

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");

  return `${y}-${m}-${d}`;
}

function formatShortDate(date) {
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const y = date.getFullYear();

  return `${d}/${m}/${y}`;
}

function getMonthName(month) {
  return [
    "JANUARI", "FEBRUARI", "MACHI",
    "APRILI", "MEI", "JUNI",
    "JULAI", "AGOSTI", "SEPTEMBA",
    "OKTOBA", "NOVEMBA", "DESEMBA"
  ][month];
}


/* ==============================
 4. WEEK CALCULATION
 MONDAY - SUNDAY
================================ */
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

    const weekStart = new Date(start);
    const weekEnd = new Date(start);

    weekEnd.setDate(weekEnd.getDate() + 6);

    weeks.push({
      number,
      start: weekStart,
      end: weekEnd
    });

    start.setDate(start.getDate() + 7);
    number++;
  }

  return weeks;
}


/* ================================
 5. DASHBOARD DATA
================================= */
let BEAUTY_DATA = {
  customers: [],
  orders: [],
  services: [],
  staff: [],
  attendance: [],
  transactions: [],
  products: []
};

function normalizeData(data = {}) {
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


/* ================================
 6. GLOBAL SETTINGS
============================== */
let selectedDashboardYear = getToday().getFullYear();

let financeMode = "today";

let selectedMonth = getToday().getMonth();

let currentStart;
let currentEnd;


/* ================================
 7. FINANCIAL CALCULATIONS
================================== */
function getFinancialSummary(start, end) {
  const transactions = BEAUTY_DATA.transactions.filter(item => {

    const date = String(getField(item, [
      "DATE", "date", "TRANSACTION_DATE",
      "transactionDate"
    ])).slice(0, 10);

    const status = String(getField(item, [
      "STATUS", "status"
    ])).toUpperCase();

    return date >= dateKey(start) &&
      date <= dateKey(end) &&
      !["CANCELLED", "CANCELED", "VOID", "IMEFUTWA"].includes(status);
  });

  let income = 0;
  let expenses = 0;
  let debts = 0;

  transactions.forEach(item => {

    const type = String(getField(item, [
      "TYPE", "type", "TRANSACTION_TYPE"
    ])).toUpperCase();

    const amount = Number(getField(item, [
      "AMOUNT", "amount"
    ], 0));

    const debt = Number(getField(item, [
      "DEBT", "debt"
    ], 0));

    if (["INCOME", "MAPATO", "SALE", "PAYMENT"].includes(type)) {
      income += amount;
    }

    if (["EXPENSE", "MATUMIZI", "PURCHASE"].includes(type)) {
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


/* ================================
 8. MAIN DASHBOARD
================================== */
window.renderBeautySalonDashboard = function(workspace, data = {}) {

  if (!workspace) return;

  BEAUTY_DATA = normalizeData(data);

  const today = getToday();

  const year = selectedDashboardYear;

  const month = selectedMonth;

  workspace.innerHTML = `

  <div id="beautySalonDashboard">

    <!-- WELCOME -->

    <div class="bs-welcome">

      <div class="bs-welcome-user">
  <h2>✨ Karibu, ${safe(getUserName(data))}</h2>
</div>

      <div class="bs-year-control">
        <select id="bsDashboardYear"></select>
      </div>

    </div>


    <!-- MAIN SUMMARY TITLE -->
    <div class="bs-main-summary">

      <div class="bs-summary-title">
        <span>MUHTASARI</span>

        <select id="bsMonth"></select>
      </div>

      <div class="bs-period-buttons">

        <button id="bsTodayBtn" class="active">
          LEO
        </button>

        <button id="bsWeekBtn">
          WIKI
        </button>

      </div>

      <div id="bsWeekSelector" class="hidden">

        <select id="bsWeek"></select>

      </div>

      <div id="bsPeriodLabel" class="bs-period-label"></div>

    </div>


    <!-- SIX STATISTICS -->
    <div class="bs-stats-grid">

      <div class="bs-stat-card staff-card">
        <div class="bs-stat-icon">👥</div>
        <div class="bs-stat-label">WATUMISHI</div>
        <div class="bs-stat-value" id="bsStaffTotal">0</div>
        <small>Jumla ya watumishi</small>
      </div>

      <div class="bs-stat-card customer-card">
        <div class="bs-stat-icon">👤</div>
        <div class="bs-stat-label">WATEJA</div>
        <div class="bs-stat-value" id="bsCustomers">0</div>
        <small>Jumla ya wateja</small>
      </div>

      <div class="bs-stat-card service-card">
        <div class="bs-stat-icon">✂️</div>
        <div class="bs-stat-label">HUDUMA</div>
        <div class="bs-stat-value" id="bsServices">0</div>
        <small>Huduma zilizopo</small>
      </div>

      <div class="bs-stat-card income-card">
        <div class="bs-stat-icon">💰</div>
        <div class="bs-stat-label">MAPATO</div>
        <div class="bs-stat-value" id="bsIncome">Tsh 0</div>
        <small>Mapato ya kipindi</small>
      </div>

      <div class="bs-stat-card expense-card">
        <div class="bs-stat-icon">💸</div>
        <div class="bs-stat-label">MATUMIZI</div>
        <div class="bs-stat-value" id="bsExpenses">Tsh 0</div>
        <small>Matumizi ya kipindi</small>
      </div>

      <div class="bs-stat-card profit-card">
        <div class="bs-stat-icon">📈</div>
        <div class="bs-stat-label">FAIDA</div>
        <div class="bs-stat-value" id="bsProfit">Tsh 0</div>
        <small>Faida ya kipindi</small>
      </div>

    </div>


    <!-- IMPORTANT INFORMATION -->
    <section class="bs-section">

      <h3>📌 MAELEZO MUHIMU</h3>

      <div class="bs-important-row">

        <div>
          <span>💳</span>
          <div>
            <small>Idadi ya miamala</small>
            <strong id="bsFinanceCount">0</strong>
          </div>
        </div>

        <button onclick="window.openModuleFromDashboard?.('FEDHA')">
          TAZAMA →
        </button>

      </div>

      <div class="bs-important-row">

        <div>
          <span>📌</span>
          <div>
            <small>Madeni</small>
            <strong id="bsFinanceDebts">Tsh 0</strong>
          </div>
        </div>

        <button onclick="window.openModuleFromDashboard?.('FEDHA')">
          TAZAMA →
        </button>

      </div>

    </section>


    <!-- PERFORMANCE STATUS -->
    <section class="bs-section">

      <h3>📊 HALI YA UTENDAJI</h3>

      <div class="bs-performance-list">

        <div class="bs-performance-item">
          <span>👥 Watumishi waliofika</span>
          <strong id="bsAttendancePerformance">0 (0%)</strong>
        </div>

        <div class="bs-performance-item">
          <span>📋 Oda jumla</span>
          <strong id="bsTotalOrders">0 (0%)</strong>
        </div>

        <div class="bs-performance-item">
          <span>🆕 Oda mpya</span>
          <strong id="bsNewOrders">0 (0%)</strong>
        </div>

        <div class="bs-performance-item">
          <span>🔄 Oda zinazoendelea</span>
          <strong id="bsActiveOrders">0 (0%)</strong>
        </div>

        <div class="bs-performance-item">
          <span>⏳ Oda zinazosubiri</span>
          <strong id="bsPendingOrders">0 (0%)</strong>
        </div>

        <div class="bs-performance-item">
          <span>✅ Oda zilizokamilika</span>
          <strong id="bsCompletedOrders">0 (0%)</strong>
        </div>

      </div>

      <div class="bs-order-link">
        <button onclick="window.openModuleFromDashboard?.('ODA')">
          SIMAMIA ODA →
        </button>
      </div>

    </section>


    <!-- PERFORMANCE EVALUATION -->

    <section class="bs-section">

      <h3>📈 TATHMINI YA UTENDAJI</h3>

      <div class="bs-performance-grid">

        <div class="bs-performance-card">

          <h4>💰 MAPATO NA MATUMIZI</h4>

          <div class="bs-chart-row">
            <span>Mapato</span>
            <strong id="bsChartIncome">Tsh 0</strong>
          </div>

          <div class="bs-progress">
            <div id="bsIncomeBar"></div>
          </div>

          <div class="bs-chart-row">
            <span>Matumizi</span>
            <strong id="bsChartExpenses">Tsh 0</strong>
          </div>

          <div class="bs-progress expense-progress">
            <div id="bsExpenseBar"></div>
          </div>

          <div class="bs-chart-profit">
            FAIDA:
            <strong id="bsChartProfit">Tsh 0</strong>
          </div>

        </div>


        <div class="bs-performance-card">

          <h4>✂️ HUDUMA ZINAZOPENDAWA ZAIDI</h4>

          <div id="bsPopularServices"></div>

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

      <div class="bs-inventory-summary">

        <div>
          <strong id="bsProductTotal">0</strong>
          <small>Bidhaa zote</small>
        </div>

        <div>
          <strong id="bsProductLow">0</strong>
          <small>Zinakaribia kuisha</small>
        </div>

        <div>
          <strong id="bsProductOut">0</strong>
          <small>Zimeisha</small>
        </div>

      </div>

      <div id="bsInventoryAlerts"></div>

    </section>


    <!-- QUICK ACTIONS -->
    <section class="bs-section">

      <h3>⚡ VITENDO VYA HARAKA</h3>

      <div class="bs-quick-actions">

        <button onclick="window.openModuleFromDashboard?.('ODA')">
          <span>＋</span>
          ODA MPYA
        </button>

        <button onclick="window.openModuleFromDashboard?.('WATEJA')">
          <span>＋</span>
          MTEJA MPYA
        </button>

        <button onclick="window.openModuleFromDashboard?.('HUDUMA')">
          <span>✂️</span>
          HUDUMA
        </button>

        <button onclick="window.openModuleFromDashboard?.('FEDHA', 'MALIPO')">
          <span>💳</span>
          MALIPO
        </button>

        <button onclick="window.openModuleFromDashboard?.('FEDHA', 'MAPATO')">
          <span>💰</span>
          MAPATO
        </button>

        <button onclick="window.openModuleFromDashboard?.('FEDHA', 'MATUMIZI')">
          <span>💸</span>
          MATUMIZI
        </button>

      </div>

    </section>

  </div>
  `;

  addBeautyStyles();

  initializeDashboardYear();

  initializeFinance(year, month);

  updateDashboard();

};


/* ==============================
 9. YEAR SELECTOR
=============================== */
function initializeDashboardYear() {
  const select = $("bsDashboardYear");
  if (!select) return;

  const currentYear = getToday().getFullYear();

  select.innerHTML = "";

  for (let y = currentYear; y >= currentYear - 10; y--) {

    select.innerHTML += `
      <option value="${y}"
        ${y === selectedDashboardYear ? "selected" : ""}>
        ${y}
      </option>
    `;
  }

  select.onchange = function() {

    selectedDashboardYear = Number(this.value);

    updateFinance();

  };

}


/* ================================
 10. MONTH AND PERIOD CONTROLS
================================= */
function initializeFinance(year, month) {
  const monthSelect = $("bsMonth");

  if (!monthSelect) return;

  monthSelect.innerHTML = "";

  for (let m = 0; m < 12; m++) {

    monthSelect.innerHTML += `
      <option value="${m}" ${m === month ? "selected" : ""}>
        ${getMonthName(m)}
      </option>
    `;
  }

  monthSelect.onchange = function() {

    selectedMonth = Number(this.value);

    const weekSelect = $("bsWeek");

    if (weekSelect) {
      delete weekSelect.dataset.initialized;
    }

    updateFinance();

  };

  $("bsTodayBtn").onclick = () => setFinanceMode("today");

  $("bsWeekBtn").onclick = () => setFinanceMode("week");

  $("bsWeek").onchange = updateFinance;

  setFinanceMode("today");

}


function setFinanceMode(mode) {
  financeMode = mode;
  if (mode === "today") {
    const today = getToday();
    selectedDashboardYear = today.getFullYear();
    selectedMonth = today.getMonth();
    if ($("bsDashboardYear")) {
      $("bsDashboardYear").value = selectedDashboardYear;
    }
    if ($("bsMonth")) {
      $("bsMonth").value = selectedMonth;
    }
  }
  $("bsTodayBtn").classList.toggle("active", mode === "today");
  $("bsWeekBtn").classList.toggle("active", mode === "week");
  $("bsWeekSelector").classList.toggle("hidden", mode !== "week");
  updateFinance();
}


/* ================================
 11. UPDATE FINANCE
================================== */
function updateFinance() {

  const year = selectedDashboardYear;

  const month = selectedMonth;

  const today = getToday();

  const weeks = getWeeks(year, month);

  let start;
  let end;

  const weekSelect = $("bsWeek");

  if (financeMode === "today") {

    const selectedDate =
      year === today.getFullYear() &&
      month === today.getMonth()
        ? today
        : new Date(year, month + 1, 0);

    start = new Date(selectedDate);

    end = new Date(selectedDate);

  } else {

    const oldValue = weekSelect.value;

    weekSelect.innerHTML = weeks.map((week, index) => `
      <option value="${index}">
        WIKI ${week.number}
      </option>
    `).join("");

    if (
      weekSelect.dataset.initialized &&
      Number(oldValue) < weeks.length
    ) {

      weekSelect.value = oldValue;

    } else {

      let index = 0;

      if (
        year === today.getFullYear() &&
        month === today.getMonth()
      ) {

        index = weeks.findIndex(week =>
          today >= week.start && today <= week.end
        );

        if (index < 0) index = 0;
      }

      weekSelect.value = String(index);

      weekSelect.dataset.initialized = "true";

    }

    const week = weeks[Number(weekSelect.value)] || weeks[0];
    start = week.start;
    end = week.end;
  }

  currentStart = start;
  currentEnd = end;
  if (financeMode === "today") {
  $("bsPeriodLabel").textContent = formatShortDate(start);
} else {
  $("bsPeriodLabel").textContent =
    formatShortDate(start) + " - " + formatShortDate(end);

}

  const summary = getFinancialSummary(start, end);

  $("bsFinanceCount").textContent = summary.count;

  $("bsFinanceDebts").textContent = money(summary.debts);

  $("bsChartIncome").textContent = money(summary.income);

  $("bsChartExpenses").textContent = money(summary.expenses);

  $("bsChartProfit").textContent = money(summary.profit);

  const total = summary.income + summary.expenses;

  $("bsIncomeBar").style.width =
    total ? (summary.income / total * 100) + "%" : "0%";

  $("bsExpenseBar").style.width =
    total ? (summary.expenses / total * 100) + "%" : "0%";

  $("bsIncome").textContent = money(summary.income);

  $("bsExpenses").textContent = money(summary.expenses);

  $("bsProfit").textContent = money(summary.profit);

  updateOrders();

  updateStaff();

  updatePerformance();

}


/* =============================
 12. UPDATE DASHBOARD
=============================== */
function updateDashboard() {
  $("bsCustomers").textContent = BEAUTY_DATA.customers.length;

  $("bsServices").textContent = BEAUTY_DATA.services.length;

  $("bsStaffTotal").textContent = BEAUTY_DATA.staff.length;

  updateFinance();

  updateInventory();

}


/* ===============================
 13. ORDERS AND PERFORMANCE
================================ */
function updateOrders() {

  const orders = BEAUTY_DATA.orders.filter(item => {

    const date = String(getField(item, [
      "DATE", "date", "ORDER_DATE"
    ])).slice(0, 10);

    return date >= dateKey(currentStart) &&
      date <= dateKey(currentEnd);

  });

  const status = item => String(getField(item, [
    "STATUS", "status"
  ])).toUpperCase();

  const newOrders = orders.filter(x =>
    ["NEW", "MPYA", "RECEIVED", "IMEPOKELEWA"].includes(status(x))
  );

  const active = orders.filter(x =>
    ["ACTIVE", "INAENDELEA", "IN_PROGRESS"].includes(status(x))
  );

  const pending = orders.filter(x =>
    ["PENDING", "INASUBIRI", "WAITING"].includes(status(x))
  );

  const completed = orders.filter(x =>
    ["COMPLETED", "IMEKAMILIKA"].includes(status(x))
  );

  const total = orders.length;

  const percent = (value, base) =>
    base ? Math.round(value / base * 100) : 0;

  $("bsTotalOrders").textContent =
    `${total} (100%)`;

  $("bsNewOrders").textContent =
    `${newOrders.length} (${percent(newOrders.length, total)}%)`;

  $("bsActiveOrders").textContent =
    `${active.length} (${percent(active.length, total)}%)`;

  $("bsPendingOrders").textContent =
    `${pending.length} (${percent(pending.length, total)}%)`;

  $("bsCompletedOrders").textContent =
    `${completed.length} (${percent(completed.length, total)}%)`;

}


/* ===========================
 14. STAFF ATTENDANCE
=============================== */
function updateStaff() {

  const present = BEAUTY_DATA.attendance.filter(item => {

    const date = String(getField(item, [
      "DATE", "date", "ATTENDANCE_DATE"
    ])).slice(0, 10);

    const status = String(getField(item, [
      "STATUS", "status"
    ])).toUpperCase();

    return date >= dateKey(currentStart) &&
      date <= dateKey(currentEnd) &&
      ["PRESENT", "YUPO", "YES", "AMEFIKA"].includes(status);

  });

  const total = BEAUTY_DATA.staff.length;

  const count = present.length;

  const percentage = total
    ? Math.round(Math.min(count, total) / total * 100)
    : 0;

  $("bsAttendancePerformance").textContent =
    `${count} (${percentage}%)`;

}


/* =========================
 15. INVENTORY
=============================== */
function updateInventory() {
  const products = BEAUTY_DATA.products;

  let low = 0;
  let out = 0;

  products.forEach(item => {

    const quantity = Number(getField(item, [
      "QUANTITY", "quantity", "STOCK"
    ], 0));

    const minimum = Number(getField(item, [
      "MIN_STOCK", "minStock"
    ], 0));

    if (quantity <= 0) out++;
    else if (quantity <= minimum) low++;

  });

  $("bsProductTotal").textContent = products.length;

  $("bsProductLow").textContent = low;

  $("bsProductOut").textContent = out;

  const container = $("bsInventoryAlerts");

  if (!products.length) {

    container.innerHTML = `
      <div class="bs-empty">
        Hakuna taarifa za bidhaa.
      </div>
    `;

    return;
  }

  const alerts = products.filter(item => {

    const quantity = Number(getField(item, [
      "QUANTITY", "quantity", "STOCK"
    ], 0));

    const minimum = Number(getField(item, [
      "MIN_STOCK", "minStock"
    ], 0));

    return quantity <= minimum;

  });

  if (!alerts.length) {

    container.innerHTML = `
      <div class="bs-empty">
        Hakuna tahadhari za bidhaa.
      </div>
    `;

    return;
  }

  container.innerHTML = alerts.slice(0, 5).map(item => {

    const quantity = Number(getField(item, [
      "QUANTITY", "quantity", "STOCK"
    ], 0));

    return `
      <div class="bs-alert-row">
        ⚠️ ${safe(getField(item, ["NAME", "name"], "Bidhaa"))}
        <strong>${quantity}</strong>
      </div>
    `;

  }).join("");

}


/* =========================================
 16. POPULAR SERVICES
========================================= */

function updatePerformance() {

  const container = $("bsPopularServices");

  const counts = {};

  BEAUTY_DATA.orders
    .filter(item => {

      const date = String(getField(item, [
        "DATE", "date", "ORDER_DATE"
      ])).slice(0, 10);

      return date >= dateKey(currentStart) &&
        date <= dateKey(currentEnd);

    })
    .forEach(item => {

      const name = getField(item, [
        "SERVICE_NAME",
        "serviceName",
        "SERVICE",
        "service"
      ], "Huduma nyingine");

      counts[name] = (counts[name] || 0) + 1;

    });

  const entries = Object.entries(counts)
    .sort((a, b) => b[1] - a[1]);

  const total = entries.reduce((sum, item) => sum + item[1], 0);

  if (!entries.length) {

    container.innerHTML = `
      <div class="bs-empty">
        Hakuna taarifa za huduma zilizorekodiwa.
      </div>
    `;

    return;
  }

  container.innerHTML = entries.slice(0, 5).map(item => {

    const percentage = Math.round(item[1] / total * 100);

    return `
      <div class="bs-popular-row">

        <div class="bs-popular-heading">
          <span>${safe(item[0])}</span>
          <strong>${percentage}%</strong>
        </div>

        <div class="bs-progress">
          <div style="width:${percentage}%"></div>
        </div>

      </div>
    `;

  }).join("");

}


/* ===========================
 17. CSS STYLES
============================== */
function addBeautyStyles() {
  if ($("beautySalonStyles")) return;

  const style = document.createElement("style");

  style.id = "beautySalonStyles";

  style.textContent = `

  #beautySalonDashboard {
    width:100%;
    padding:0 2px 25px;
    color:#263238;
    font-family:inherit;
    box-sizing:border-box;
  }

  #beautySalonDashboard * {
    box-sizing:border-box;
  }


  /* WELCOME */
  .bs-welcome {
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:12px;
    background:#e9ecef;
    padding:13px 15px;
    border-radius:12px;
    border-left:4px solid #f28c28;
    margin-bottom:13px;
  }

  .bs-welcome-user {
    min-width:0;
  }

  .bs-welcome h2 {
    margin:0;
    font-size:17px;
    color:#4b5320;
    font-weight:800;
  }

  .bs-welcome p {
    font-size:10px;
    color:#718096;
    margin:5px 0;
  }

  .bs-business-status {
    display:inline-block;
    font-size:9px;
    font-weight:800;
    color:#4b5320;
    background:#e0e8c8;
    padding:4px 9px;
    border-radius:15px;
  }

  .bs-year-control {
    background:#d8dde2;
    padding:7px 10px;
    border-radius:8px;
    flex-shrink:0;
  }

  #bsDashboardYear {
    border:0;
    outline:0;
    background:transparent;
    color:#4b5320;
    font-size:14px;
    font-weight:800;
  }


  /* MAIN SUMMARY */
  .bs-main-summary {
    background:#fff;
    padding:12px;
    border-radius:12px;
    margin-bottom:13px;
    box-shadow:0 3px 12px rgba(0,0,0,.05);
  }

  .bs-summary-title {
    background:#007f95;
    border-radius:9px;
    padding:12px;
    display:flex;
    justify-content:space-between;
    align-items:center;
    gap:8px;
  }

  .bs-summary-title span {
    color:#4b5320;
    font-size:14px;
    font-weight:900;
    letter-spacing:.4px;
  }

  #bsMonth {
    background:#fff;
    color:#4b5320;
    border:1px solid #e4e8e5;
    border-radius:7px;
    padding:7px 9px;
    font-weight:800;
    font-size:12px;
    max-width:135px;
  }

  .bs-period-buttons {
    display:flex;
    justify-content:center;
    gap:12px;
    margin:13px auto 10px;
    max-width:260px;
  }

  .bs-period-buttons button {
    flex:1;
    border:1px solid #e5e8e4;
    background:#f5f6f4;
    color:#4b5320;
    border-radius:9px;
    padding:10px;
    font-size:12px;
    font-weight:900;
    cursor:pointer;
  }

  .bs-period-buttons button.active {
    background:#fff5c9;
    border:1px solid #edc94b;
    color:#4b5320;
    box-shadow:0 3px 9px rgba(242,195,43,.35);
  }

  #bsWeekSelector {
    margin:10px auto;
    max-width:300px;
  }

  #bsWeek {
    width:100%;
    padding:11px;
    border:1px solid #e1e5e9;
    border-radius:8px;
    background:#fff;
    color:#4b5320;
    font-weight:800;
  }

  .bs-period-label {
    text-align:center;
    color:#4b5320;
    font-weight:800;
    font-size:12px;
    padding:7px;
  }


  /* STATISTICS */
  .bs-stat-card {
  background:#fff;
  border-radius:9px;
  padding:8px 6px;
  min-width:0;
  box-shadow:0 2px 7px rgba(0,0,0,.045);
  border-bottom:2px solid #f28c28;
  transition:transform .2s, box-shadow .2s;

  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  text-align:center;
}

.bs-stat-icon {
  font-size:17px;
  margin-bottom:4px;
  text-align:center;
}

.bs-stat-label {
  color:#718096;
  font-size:9px;
  font-weight:800;
  text-align:center;
  width:100%;
}

.bs-stat-value {
  font-size:14px;
  font-weight:900;
  color:#4b5320;
  margin:4px 0;
  overflow-wrap:anywhere;
  text-align:center;
  width:100%;
}

.bs-stat-card small {
  font-size:8px;
  color:#87919b;
  text-align:center;
  width:100%;
}

.bs-stats-grid {
  display:grid; grid-template-columns:repeat(6,minmax(0,1fr));
  gap:10px;
}
  .staff-card {border-bottom-color:#4b5320;}
  .customer-card {border-bottom-color:#007f95;}
  .service-card {border-bottom-color:#f28c28;}
  .income-card {border-bottom-color:#219653;}
  .expense-card {border-bottom-color:#dc6b54;}
  .profit-card {border-bottom-color:#8b6cc1;}


  /* GENERAL SECTIONS */

  .bs-section {
    background:#fff;
    border-radius:12px;
    padding:15px;
    margin-bottom:14px;
    box-shadow:0 2px 9px rgba(0,0,0,.04);
  }

  .bs-section h3 {
    color:#4b5320;
    font-size:14px;
    font-weight:900;
    margin:0 0 13px;
  }

  .bs-section-heading {
    display:flex;
    justify-content:space-between;
    align-items:center;
    gap:10px;
    margin-bottom:12px;
  }

  .bs-section-heading h3 {
    margin:0;
  }

  .bs-link-btn {
    background:#f0f3e9;
    color:#4b5320;
    border:0;
    padding:8px 11px;
    border-radius:7px;
    font-size:10px;
    font-weight:900;
  }


  /* IMPORTANT INFORMATION */

  .bs-important-row {
    display:flex;
    justify-content:space-between;
    align-items:center;
    gap:10px;
    padding:12px 3px;
    border-bottom:1px solid #edf0ed;
  }

  .bs-important-row:last-child {
    border-bottom:0;
  }

  .bs-important-row > div {
    display:flex;
    align-items:center;
    gap:10px;
  }

  .bs-important-row > div > span {
    font-size:21px;
  }

  .bs-important-row small {
    display:block;
    font-size:11px;
    color:#718096;
  }

  .bs-important-row strong {
    display:block;
    color:#4b5320;
    font-size:14px;
    margin-top:4px;
  }

  .bs-important-row button,
  .bs-order-link button {
    background:#edf2e5;
    color:#4b5320;
    border:0;
    border-radius:7px;
    padding:8px 11px;
    font-size:10px;
    font-weight:900;
  }


  /* PERFORMANCE STATUS */

  .bs-performance-item {
    display:flex;
    justify-content:space-between;
    align-items:center;
    gap:8px;
    padding:12px 5px;
    border-bottom:1px solid #edf0ed;
    font-size:11px;
  }

  .bs-performance-item span {
    color:#59636c;
  }

  .bs-performance-item strong {
    color:#4b5320;
    font-size:12px;
    white-space:nowrap;
  }

  .bs-order-link {
    text-align:right;
    margin-top:12px;
  }


  /* PERFORMANCE EVALUATION */

  .bs-performance-grid {
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:12px;
  }

  .bs-performance-card {
    background:#f7f9f5;
    padding:12px;
    border-radius:10px;
    min-width:0;
  }

  .bs-performance-card h4 {
    color:#4b5320;
    font-size:11px;
    margin:0 0 15px;
  }

  .bs-chart-row,
  .bs-popular-heading {
    display:flex;
    justify-content:space-between;
    gap:7px;
    font-size:10px;
    margin-bottom:7px;
  }

  .bs-chart-row strong,
  .bs-popular-heading strong {
    color:#4b5320;
  }

  .bs-progress {
    height:7px;
    background:#e5e9e2;
    border-radius:10px;
    overflow:hidden;
    margin-bottom:13px;
  }

  .bs-progress > div {
    height:100%;
    background:#4b5320;
    border-radius:10px;
  }

  .expense-progress > div {
    background:#f28c28;
  }

  .bs-chart-profit {
    font-size:11px;
    color:#718096;
    border-top:1px solid #e4e9e2;
    padding-top:10px;
  }

  .bs-chart-profit strong {
    color:#4b5320;
  }

  .bs-popular-row {
    margin-bottom:13px;
  }


  /* INVENTORY */

  .bs-inventory-summary {
    display:grid;
    grid-template-columns:repeat(3,1fr);
    gap:8px;
    margin-bottom:12px;
  }

  .bs-inventory-summary div {
    background:#f5f7f2;
    padding:12px 5px;
    text-align:center;
    border-radius:8px;
  }

  .bs-inventory-summary strong {
    display:block;
    color:#4b5320;
    font-size:18px;
  }

  .bs-inventory-summary small {
    font-size:9px;
    color:#718096;
  }

  .bs-alert-row {
    padding:10px 4px;
    border-bottom:1px solid #edf0ed;
    font-size:11px;
    color:#4b5320;
  }

  .bs-alert-row strong {
    float:right;
  }


  /* QUICK ACTIONS */

  .bs-quick-actions {
    display:grid;
    grid-template-columns:repeat(3,minmax(0,1fr));
    gap:10px;
  }

  .bs-quick-actions button {
    min-width:0;
    min-height:76px;
    border:0;
    border-radius:10px;
    background:#4b5320;
    color:#fff;
    font-size:10px;
    font-weight:900;
    padding:10px 4px;
    box-shadow:0 3px 8px rgba(75,83,32,.19);
    cursor:pointer;
  }

  .bs-quick-actions button span {
    display:block;
    font-size:21px;
    margin-bottom:7px;
  }

  .bs-quick-actions button:nth-child(2),
  .bs-quick-actions button:nth-child(5) {
    background:#007f95;
  }

  .bs-quick-actions button:nth-child(3),
  .bs-quick-actions button:nth-child(6) {
    background:#f28c28;
  }


  .bs-empty {
    text-align:center;
    padding:16px 8px;
    color:#87919b;
    font-size:11px;
  }

  .hidden {
    display:none !important;
  }


  /* LAPTOP AND TABLET */
  @media(max-width:1000px) {
    .bs-stats-grid {grid-template-columns:repeat(3,minmax(0,1fr));
    }
  }



  /* SMALL MOBILE */
  @media(max-width:500px) {
    .bs-welcome {
      padding:11px;
    }

    .bs-welcome h2 {
      font-size:14px;
    }

    .bs-welcome p {
      font-size:9px;
    }

    .bs-year-control {
      padding:6px;
    }

    #bsDashboardYear {
      font-size:11px;
    }

   .bs-stats-grid {
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:6px;
}

.bs-stat-card {
  padding:7px 5px;
  border-radius:8px;
  align-items:center;
  justify-content:center;
  text-align:center;
}

.bs-stat-icon {
  font-size:16px;
  text-align:center;
}

.bs-stat-label {
  font-size:8px;
  text-align:center;
}

.bs-stat-value {
  font-size:12px;
  text-align:center;
}

.bs-stat-card small {
  font-size:7px;
  text-align:center;
}
    .bs-section {
      padding:12px;
    }

    .bs-performance-grid {
      grid-template-columns:1fr;
    }

    .bs-quick-actions {
      grid-template-columns:repeat(3,minmax(0,1fr));
      gap:7px;
    }

    .bs-quick-actions button {
      min-height:69px;
      font-size:9px;
    }

    .bs-quick-actions button span {
      font-size:19px;
    }
    .bs-performance-item {
      font-size:10px;
    }

  }

  `;

  document.head.appendChild(style);
}

})();