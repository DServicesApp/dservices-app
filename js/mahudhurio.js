/* =================================
   MAHUDHURIO SMART DASHBOARD
   FILE: mahudhurio.js
   VERSION: 2.0
=============================== */
(function () {
  "use strict";

  const STYLE_ID = "mahudhurio-dashboard-styles";

  const CONFIG = {
    blue: "#0077B6",
    darkBlue: "#023E8A",
    orange: "#f28c28",
    green: "#23833d",
    red: "#b42318",
    purple: "#7856a5",
    background: "#f4f6f8",
    white: "#ffffff",
    text: "#263238",
    muted: "#718096"
  };

  const MONTHS = [
    "Januari", "Februari", "Machi", "Aprili",
    "Mei", "Juni", "Julai", "Agosti",
    "Septemba", "Oktoba", "Novemba", "Desemba"
  ];

  const DAYS = [
    "Jumapili", "Jumatatu", "Jumanne",
    "Jumatano", "Alhamisi", "Ijumaa", "Jumamosi"
  ];


  /* ==============================
     1. HELPER FUNCTIONS
  =============================== */
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function money(value) {
    return Number(value || 0).toLocaleString("en-US");
  }

  function parseDate(value) {

    if (!value) return null;

    if (value instanceof Date) {
      return isNaN(value.getTime()) ? null : new Date(
        value.getFullYear(),
        value.getMonth(),
        value.getDate()
      );
    }

    const parts = String(value).slice(0, 10).split("-");

    if (parts.length !== 3) return null;

    const date = new Date(
      Number(parts[0]),
      Number(parts[1]) - 1,
      Number(parts[2])
    );

    return isNaN(date.getTime()) ? null : date;
  }

  function formatDate(date) {
    return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  }

  function startOfWeek(date) {

    const result = new Date(date);
    const day = result.getDay();

    result.setDate(result.getDate() - (day === 0 ? 6 : day - 1));
    result.setHours(0, 0, 0, 0);

    return result;
  }

  function endOfWeek(date) {

    const result = startOfWeek(date);

    result.setDate(result.getDate() + 6);
    result.setHours(23, 59, 59, 999);

    return result;
  }

  function getPercentage(value, total) {
    if (!total) return 0;
    return Math.round((value / total) * 100);
  }

  function normalize(value) {
    return String(value || "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "_");
  }

  function getGroup(person) {

    const value = normalize(
      person.group ||
      person.kundi ||
      person.type ||
      person.aina ||
      person.category
    );

    if (
      value === "WANAFUNZI" ||
      value === "MWANAFUNZI" ||
      value === "STUDENT" ||
      value === "STUDENTS"
    ) {
      return "WANAFUNZI";
    }

    if (
      value === "WATUMISHI" ||
      value === "MTUMISHI" ||
      value === "STAFF" ||
      value === "EMPLOYEE" ||
      value === "EMPLOYEES"
    ) {
      return "WATUMISHI";
    }

    return "";
  }

  function getStatus(record) {

    const value = normalize(
      record.status ||
      record.hali ||
      record.mahudhurio
    );

    if (
      value === "AMEHUDHURIA" ||
      value === "AMEKUWEPO" ||
      value === "PRESENT"
    ) {
      return "PRESENT";
    }

    if (
      value === "HAKUHUDHURIA" ||
      value === "HAKUWEPO" ||
      value === "ABSENT"
    ) {
      return "ABSENT";
    }

    if (
      value === "RUHUSA" ||
      value === "ANA_RUHUSA" ||
      value === "PERMISSION" ||
      value === "EXCUSED"
    ) {
      return "PERMISSION";
    }

    return "";
  }

  function getGender(person) {

    const value = normalize(
      person.gender ||
      person.jinsia
    );

    if (value === "KE" || value === "FEMALE" || value === "MWANAMKE") {
      return "KE";
    }

    if (value === "ME" || value === "MALE" || value === "MWANAUME") {
      return "ME";
    }

    return "";
  }


  /* ===============================
     2. STYLES
  ============================== */
  function addStyles() {

    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");

    style.id = STYLE_ID;

    style.textContent = `

      .mah-dashboard {
        width: 100%;
        color: ${CONFIG.text};
        font-family: Arial, sans-serif;
        box-sizing: border-box;
      }

      .mah-dashboard *,
      .mah-dashboard *::before,
      .mah-dashboard *::after {
        box-sizing: border-box;
      }

      .mah-card {
        background: ${CONFIG.white};
        border-radius: 13px;
        padding: 16px;
        box-shadow: 0 2px 9px rgba(0,0,0,.06);
        margin-bottom: 15px;
      }


      /* WELCOME */
      .mah-welcome {
        margin-top: -12px;

        background: linear-gradient(
          120deg,
          ${CONFIG.darkBlue},
          ${CONFIG.blue}
        );

        color: white;

        display: flex;
        justify-content: space-between;
        align-items: center;

        gap: 12px;
        flex-wrap: wrap;
      }

      .mah-welcome-label {
        font-size: 12px;
        font-weight: bold;
        letter-spacing: 1.5px;
        opacity: .85;
      }

      .mah-welcome h2 {
        font-size: 20px;
        margin: 7px 0 0;
      }

      .mah-year-control {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .mah-year-control button {
        border: 0;
        border-radius: 7px;
        padding: 7px 11px;
        background: rgba(255,255,255,.2);
        color: white;
        cursor: pointer;
      }

      .mah-year-control strong {
        font-size: 17px;
      }


      /* GROUP SELECTOR */

      .mah-group-card {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;

        background: white;
        border-radius: 12px;
        padding: 9px;

        margin-bottom: 15px;

        box-shadow: 0 2px 8px rgba(0,0,0,.06);
      }

      .mah-group-btn {
        border: none;
        border-radius: 9px;
        padding: 13px 5px;

        background: #f1f4f7;
        color: #52616b;

        font-size: 13px;
        font-weight: bold;

        cursor: pointer;
        transition: .2s;
      }

      .mah-group-btn.active {
        background: ${CONFIG.blue};
        color: white;
        box-shadow: 0 3px 8px rgba(0,119,182,.2);
      }

      .mah-group-btn:active {
        transform: scale(.97);
      }


      /* REGISTRATION CARDS */

      .mah-registration-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 12px;
        margin-bottom: 15px;
      }

      .mah-stat-card {
        background: white;
        border-radius: 12px;
        padding: 15px 12px;

        border-bottom: 3px solid ${CONFIG.blue};

        box-shadow: 0 2px 8px rgba(0,0,0,.05);
        min-width: 0;
      }

      .mah-stat-card:nth-child(2) {
        border-color: ${CONFIG.orange};
      }

      .mah-stat-card:nth-child(3) {
        border-color: ${CONFIG.green};
      }

      .mah-stat-title {
        font-size: 11px;
        color: ${CONFIG.muted};
        font-weight: bold;
      }

      .mah-stat-number {
        font-size: 24px;
        font-weight: bold;
        margin-top: 8px;
        overflow-wrap: anywhere;
      }


      /* ATTENDANCE */

      .mah-attendance-header {
        display: flex;
        justify-content: space-between;
        align-items: center;

        flex-wrap: wrap;
        gap: 10px;

        margin-bottom: 17px;
      }

      .mah-attendance-header h3 {
        font-size: 15px;
        margin: 0;
      }

      .mah-period-control {
        display: flex;
        align-items: center;
        gap: 7px;
      }

      .mah-period-control button {
        border: 0;
        background: ${CONFIG.background};
        border-radius: 7px;
        padding: 7px 10px;

        cursor: pointer;
        color: ${CONFIG.darkBlue};
        font-weight: bold;
      }

      .mah-period-control select {
        padding: 8px;
        border: 1px solid #ddd;
        border-radius: 7px;
        background: white;
      }

      .mah-date-label {
        font-size: 12px;
        color: ${CONFIG.muted};
        text-align: right;
        margin-bottom: 14px;
      }

      .mah-attendance-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
        text-align: center;
      }

      .mah-attendance-item {
        background: ${CONFIG.background};
        border-radius: 10px;
        padding: 13px 5px;
      }

      .mah-attendance-item span {
        display: block;
        color: ${CONFIG.muted};
        font-size: 11px;
        margin-bottom: 8px;
      }

      .mah-attendance-item strong {
        font-size: 21px;
      }


      /* CHART */

      .mah-chart-layout {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 30px;
        flex-wrap: wrap;
        padding: 15px 0;
      }

      .mah-donut {
        width: 175px;
        height: 175px;
        border-radius: 50%;

        position: relative;

        display: flex;
        align-items: center;
        justify-content: center;

        background: #e9edf1;
      }

      .mah-donut::after {
        content: "";
        position: absolute;

        width: 112px;
        height: 112px;

        background: white;
        border-radius: 50%;
      }

      .mah-donut-center {
        position: absolute;
        z-index: 2;
        text-align: center;
      }

      .mah-donut-center strong {
        display: block;
        font-size: 24px;
      }

      .mah-donut-center span {
        font-size: 11px;
        color: ${CONFIG.muted};
      }

      .mah-chart-legend {
        min-width: 175px;
      }

      .mah-legend-item {
        display: flex;
        align-items: center;
        gap: 9px;

        margin: 13px 0;
        font-size: 13px;
      }

      .mah-legend-dot {
        width: 11px;
        height: 11px;
        border-radius: 50%;
        flex-shrink: 0;
      }

      .mah-legend-item strong {
        margin-left: auto;
      }


      /* QUICK ACTIONS */

      .mah-section-title {
        font-size: 15px;
        font-weight: bold;
        margin: 0 0 13px;
      }

      .mah-actions-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 9px;
      }

      .mah-action {
        min-width: 0;

        border: 1px solid #edf0f3;
        background: white;

        border-radius: 11px;
        padding: 13px 5px;

        text-align: center;
        cursor: pointer;
        transition: .2s;
      }

      .mah-action:hover {
        transform: translateY(-3px);
        box-shadow: 0 4px 12px rgba(0,0,0,.09);
      }

      .mah-action-icon {
        width: 35px;
        height: 35px;

        border-radius: 10px;

        display: flex;
        justify-content: center;
        align-items: center;

        margin: 0 auto 8px;
        font-size: 19px;
      }

      .mah-action span:last-child {
        display: block;
        font-size: 11px;
        font-weight: bold;
        overflow-wrap: anywhere;
      }

      .mah-action:nth-child(1) .mah-action-icon {
        background: #e5f2ff;
      }

      .mah-action:nth-child(2) .mah-action-icon {
        background: #fff0df;
      }

      .mah-action:nth-child(3) .mah-action-icon {
        background: #e4f5e9;
      }

      .mah-action:nth-child(4) .mah-action-icon {
        background: #f0eaff;
      }


      /* EMPTY */

      .mah-empty {
        color: ${CONFIG.muted};
        font-size: 12px;
        text-align: center;
        padding: 15px;
      }


      /* MOBILE */

      @media(max-width: 600px) {

        .mah-card {
          padding: 13px;
        }

        .mah-registration-grid {
          gap: 7px;
        }

        .mah-stat-card {
          padding: 12px 7px;
        }

        .mah-stat-number {
          font-size: 20px;
        }

        .mah-attendance-grid {
          gap: 5px;
        }

        .mah-attendance-item strong {
          font-size: 18px;
        }

        .mah-actions-grid {
          gap: 6px;
        }

        .mah-action {
          padding: 11px 3px;
        }

        .mah-action span:last-child {
          font-size: 10px;
        }

        .mah-donut {
          width: 155px;
          height: 155px;
        }

        .mah-chart-layout {
          gap: 15px;
        }

      }

    `;

    document.head.appendChild(style);
  }


  /* ==========================================
     3. DASHBOARD RENDER
  ========================================== */

  window.renderMahudhurioDashboard = function (
    workspace,
    data = {}
  ) {

    if (!workspace) {
      console.error("Mahudhurio: workspace haijapatikana.");
      return;
    }

    addStyles();

    const today = new Date();

    let selectedYear = today.getFullYear();
    let selectedDate = new Date(today);
    let selectedPeriod = "LEO";

    let selectedGroup = "WANAFUNZI";

    const records = Array.isArray(data.attendance)
      ? data.attendance
      : [];

    const people = Array.isArray(data.people)
      ? data.people
      : [];

    const user = data.user || {};
    const permissions = data.permissions || {};

    const canViewStudents =
      permissions.viewStudents === true ||
      (
        !Object.prototype.hasOwnProperty.call(
          permissions,
          "viewStudents"
        )
        && !Object.prototype.hasOwnProperty.call(
          permissions,
          "viewStaff"
        )
      );

    const canViewStaff =
      permissions.viewStaff === true;

    const firstName = user.firstName || "";
    const thirdName = user.thirdName || "";

    const fullName = `${firstName} ${thirdName}`.trim();


    /* ==========================================
       4. DETERMINE INITIAL GROUP
    ========================================== */

    if (!canViewStudents && canViewStaff) {
      selectedGroup = "WATUMISHI";
    }

    if (!canViewStudents && !canViewStaff) {

      workspace.innerHTML = `
        <div class="mah-empty">
          Huna ruhusa ya kuona taarifa za mahudhurio.
        </div>
      `;

      return;
    }


    /* ==========================================
       5. DASHBOARD HTML
    ========================================== */

    workspace.innerHTML = `

      <div class="mah-dashboard">

        <!-- WELCOME -->

        <section class="mah-card mah-welcome">

          <div>

            <div class="mah-welcome-label">
              WELCOME
            </div>

            <h2>
              Karibu, ${escapeHTML(fullName || "Mtumiaji")}
            </h2>

          </div>

          <div class="mah-year-control">

            <button type="button" data-year="prev">
              ‹
            </button>

            <strong class="mah-year">
              ${selectedYear}
            </strong>

            <button type="button" data-year="next">
              ›
            </button>

          </div>

        </section>


        <!-- WANAFUNZI / WATUMISHI -->

        <section class="mah-group-card">

          ${
            canViewStudents
              ? `
                <button
                  type="button"
                  class="mah-group-btn"
                  data-group="WANAFUNZI">
                  WANAFUNZI
                </button>
              `
              : ""
          }

          ${
            canViewStaff
              ? `
                <button
                  type="button"
                  class="mah-group-btn"
                  data-group="WATUMISHI">
                  WATUMISHI
                </button>
              `
              : ""
          }

        </section>


        <!-- USAJILI -->

        <section class="mah-registration-grid">

          <div class="mah-stat-card">

            <div class="mah-stat-title">
              USAJILI
            </div>

            <div class="mah-stat-number mah-registered">
              0
            </div>

          </div>

          <div class="mah-stat-card">

            <div class="mah-stat-title">
              KE
            </div>

            <div class="mah-stat-number mah-female">
              0
            </div>

          </div>

          <div class="mah-stat-card">

            <div class="mah-stat-title">
              ME
            </div>

            <div class="mah-stat-number mah-male">
              0
            </div>

          </div>

        </section>


        <!-- MAHUDHURIO -->

        <section class="mah-card">

          <div class="mah-attendance-header">

            <h3>MAHUDHURIO</h3>

            <div class="mah-period-control">

              <button type="button" data-nav="prev">
                ‹
              </button>

              <select class="mah-period">

                <option value="LEO">LEO</option>
                <option value="WIKI">WIKI</option>
                <option value="MWEZI">MWEZI</option>

              </select>

              <button type="button" data-nav="next">
                ›
              </button>

            </div>

          </div>

          <div class="mah-date-label"></div>

          <div class="mah-attendance-grid">

            <div class="mah-attendance-item">

              <span>IDADI</span>
              <strong class="mah-total">0</strong>

            </div>

            <div class="mah-attendance-item">

              <span>KE</span>
              <strong class="mah-attendance-female">0</strong>

            </div>

            <div class="mah-attendance-item">

              <span>ME</span>
              <strong class="mah-attendance-male">0</strong>

            </div>

            <div class="mah-attendance-item">

              <span>%</span>
              <strong class="mah-percent">0%</strong>

            </div>

          </div>

        </section>


        <!-- CHART -->

        <section class="mah-card">

          <h3 class="mah-section-title">
            MUHTASARI WA MAHUDHURIO
          </h3>

          <div class="mah-chart-layout">

            <div class="mah-donut">

              <div class="mah-donut-center">

                <strong class="mah-chart-total">0</strong>
                <span>Mahudhurio</span>

              </div>

            </div>

            <div class="mah-chart-legend">

              <div class="mah-legend-item">

                <i class="mah-legend-dot"
                   style="background:#23833d">
                </i>

                Waliohudhuria

                <strong class="mah-present">0</strong>

              </div>

              <div class="mah-legend-item">

                <i class="mah-legend-dot"
                   style="background:#d9534f">
                </i>

                Wasiokuwepo

                <strong class="mah-absent">0</strong>

              </div>

              <div class="mah-legend-item">

                <i class="mah-legend-dot"
                   style="background:#f28c28">
                </i>

                Wenye ruhusa

                <strong class="mah-permission">0</strong>

              </div>

            </div>

          </div>

        </section>


        <!-- VITENDO VYA HARAKA -->

        <section class="mah-card">

          <h3 class="mah-section-title">
            VITENDO VYA HARAKA
          </h3>

          <div class="mah-actions-grid">

            <button
              class="mah-action"
              data-action="tafuta">

              <span class="mah-action-icon">🔍</span>
              <span class="mah-search-label">Tafuta mwanafunzi</span>

            </button>

            <button
              class="mah-action"
              data-action="maudhurio">

              <span class="mah-action-icon">📝</span>
              <span>Ingiza Mahudhurio</span>

            </button>

            <button
              class="mah-action"
              data-action="usajili">

              <span class="mah-action-icon">➕</span>
              <span class="mah-register-label">Sajili mwanafunzi</span>

            </button>

            <button
              class="mah-action"
              data-action="ripoti">

              <span class="mah-action-icon">📊</span>
              <span>Ripoti</span>

            </button>

          </div>

        </section>

      </div>

    `;


    /* ==========================================
       6. DOM HELPERS
    ========================================== */

    const dashboard = workspace.querySelector(".mah-dashboard");

    function getElement(selector) {
      return dashboard.querySelector(selector);
    }


    /* ==========================================
       7. GROUP SELECTION
    ========================================== */

    function updateGroupButtons() {

      dashboard.querySelectorAll("[data-group]").forEach(button => {

        button.classList.toggle(
          "active",
          button.dataset.group === selectedGroup
        );

      });

    }


    function updateActionLabels() {

      const searchLabel = getElement(".mah-search-label");
      const registerLabel = getElement(".mah-register-label");

      if (selectedGroup === "WANAFUNZI") {

        searchLabel.textContent = "Tafuta mwanafunzi";
        registerLabel.textContent = "Sajili mwanafunzi";

      } else {

        searchLabel.textContent = "Tafuta mtumishi";
        registerLabel.textContent = "Sajili mtumishi";

      }

    }


    function selectGroup(group) {

      if (
        group === "WANAFUNZI" &&
        !canViewStudents
      ) return;

      if (
        group === "WATUMISHI" &&
        !canViewStaff
      ) return;

      selectedGroup = group;

      updateGroupButtons();
      updateActionLabels();

      updateRegistration();
      updateAttendance();

      if (typeof data.onGroupChange === "function") {
        data.onGroupChange(selectedGroup);
      }

    }


    dashboard.querySelectorAll("[data-group]").forEach(button => {

      button.addEventListener("click", function () {

        selectGroup(this.dataset.group);

      });

    });


    /* ==========================================
       8. REGISTRATION STATISTICS
    ========================================== */

    function updateRegistration() {

      const yearPeople = people.filter(person => {

        const date = parseDate(
          person.date ||
          person.registrationDate ||
          person.tarehe
        );

        return (
          date &&
          date.getFullYear() === selectedYear &&
          getGroup(person) === selectedGroup
        );

      });

      const female = yearPeople.filter(person =>
        getGender(person) === "KE"
      ).length;

      const male = yearPeople.filter(person =>
        getGender(person) === "ME"
      ).length;

      getElement(".mah-registered").textContent =
        money(yearPeople.length);

      getElement(".mah-female").textContent =
        money(female);

      getElement(".mah-male").textContent =
        money(male);

    }


    /* ==========================================
       9. PERIOD RANGE
    ========================================== */

    function getPeriodRange() {

      let start;
      let end;

      if (selectedPeriod === "LEO") {

        start = new Date(selectedDate);
        end = new Date(selectedDate);

      } else if (selectedPeriod === "WIKI") {

        start = startOfWeek(selectedDate);
        end = endOfWeek(selectedDate);

      } else {

        start = new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          1
        );

        end = new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth() + 1,
          0
        );

      }

      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);

      return { start, end };

    }


    /* ==========================================
       10. PERIOD LABEL
    ========================================== */

    function updatePeriodLabel() {

      const range = getPeriodRange();

      let label = "";

      if (selectedPeriod === "LEO") {

        label =
          `${DAYS[selectedDate.getDay()]}, ${formatDate(selectedDate)}`;

      } else if (selectedPeriod === "WIKI") {

        label =
          `${formatDate(range.start)} - ${formatDate(range.end)}`;

      } else {

        label =
          `${MONTHS[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;

      }

      getElement(".mah-date-label").textContent = label;

    }


    /* ==========================================
       11. PERIOD NAVIGATION
    ========================================== */

    function navigatePeriod(direction) {

      if (selectedPeriod === "LEO") {

        selectedDate.setDate(
          selectedDate.getDate() + direction
        );

      } else if (selectedPeriod === "WIKI") {

        selectedDate.setDate(
          selectedDate.getDate() + (7 * direction)
        );

      } else {

        const newMonth = selectedDate.getMonth() + direction;

        selectedDate = new Date(
          selectedDate.getFullYear(),
          newMonth,
          1
        );

      }

      selectedYear = selectedDate.getFullYear();

      getElement(".mah-year").textContent = selectedYear;

      updateRegistration();
      updateAttendance();

    }


    /* ==========================================
       12. ATTENDANCE STATISTICS
    ========================================== */

    function updateAttendance() {

      const range = getPeriodRange();

      const periodRecords = records.filter(record => {

        const date = parseDate(
          record.date ||
          record.tarehe
        );

        return (
          date &&
          date >= range.start &&
          date <= range.end &&
          getGroup(record) === selectedGroup
        );

      });

      const present = periodRecords.filter(record =>
        getStatus(record) === "PRESENT"
      );

      const absent = periodRecords.filter(record =>
        getStatus(record) === "ABSENT"
      );

      const permission = periodRecords.filter(record =>
        getStatus(record) === "PERMISSION"
      );

      const total =
        present.length +
        absent.length +
        permission.length;

      const female = present.filter(record =>
        getGender(record) === "KE"
      ).length;

      const male = present.filter(record =>
        getGender(record) === "ME"
      ).length;

      const percent = getPercentage(
        present.length,
        total
      );

      getElement(".mah-total").textContent =
        money(total);

      getElement(".mah-attendance-female").textContent =
        money(female);

      getElement(".mah-attendance-male").textContent =
        money(male);

      getElement(".mah-percent").textContent =
        percent + "%";

      getElement(".mah-present").textContent =
        money(present.length);

      getElement(".mah-absent").textContent =
        money(absent.length);

      getElement(".mah-permission").textContent =
        money(permission.length);

      getElement(".mah-chart-total").textContent =
        money(total);

      updateChart(
        present.length,
        absent.length,
        permission.length
      );

      updatePeriodLabel();

    }


    /* ==========================================
       13. DONUT CHART
    ========================================== */

    function updateChart(present, absent, permission) {

      const total = present + absent + permission;

      const donut = getElement(".mah-donut");

      if (!total) {

        donut.style.background = "#e9edf1";
        return;

      }

      const presentDeg =
        (present / total) * 360;

      const absentDeg =
        (absent / total) * 360;

      const permissionStart =
        presentDeg + absentDeg;

      donut.style.background = `

        conic-gradient(

          #23833d
          0deg ${presentDeg}deg,

          #d9534f
          ${presentDeg}deg ${permissionStart}deg,

          #f28c28
          ${permissionStart}deg 360deg

        )

      `;

    }


    /* ==========================================
       14. YEAR NAVIGATION
    ========================================== */

    dashboard.querySelectorAll("[data-year]").forEach(button => {

      button.addEventListener("click", function () {

        const direction =
          this.dataset.year === "next" ? 1 : -1;

        selectedYear += direction;

        const month = selectedDate.getMonth();
        const day = selectedDate.getDate();

        const lastDay = new Date(
          selectedYear,
          month + 1,
          0
        ).getDate();

        selectedDate = new Date(
          selectedYear,
          month,
          Math.min(day, lastDay)
        );

        getElement(".mah-year").textContent = selectedYear;

        updateRegistration();
        updateAttendance();

      });

    });


    /* ==========================================
       15. PERIOD SELECTOR
    ========================================== */

    getElement(".mah-period").addEventListener(
      "change",
      function () {

        selectedPeriod = this.value;

        updateAttendance();

      }
    );


    /* ==========================================
       16. PERIOD ARROWS
    ========================================== */

    dashboard.querySelectorAll("[data-nav]").forEach(button => {

      button.addEventListener("click", function () {

        navigatePeriod(
          this.dataset.nav === "next" ? 1 : -1
        );

      });

    });


    /* ==========================================
       17. QUICK ACTIONS
    ========================================== */

    dashboard.querySelectorAll("[data-action]").forEach(button => {

      button.addEventListener("click", function () {

        const action = this.dataset.action;

        if (typeof data.onAction === "function") {

          data.onAction(action, selectedGroup);

        } else {

          console.log(
            "Mahudhurio action:",
            action,
            selectedGroup
          );

        }

      });

    });


    /* ===========================
       18. INITIAL DISPLAY
    =============================== */
    updateGroupButtons();
    updateActionLabels();

    updateRegistration();
    updateAttendance();
  };
})();