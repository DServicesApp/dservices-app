/* ==========================================
   USAIDIZI FEDHA MODULE
   FILE: usaidiziFedha.js
   VERSION: 1.0.0
========================================== */

(function () {
  "use strict";

  /* ==========================================
     1. CONFIGURATION
  ========================================== */

  const CONFIG = {
    blue: "#0077B6",
    darkBlue: "#023E8A",
    green: "#23833d",
    orange: "#f28c28",
    red: "#b42318",
    gray: "#e9ecef",
    background: "#f4f6f8",

    storageKey: "usaidiziFedha_records_v1",
    rootId: "usaidiziFedhaRoot",
    modalHostId: "usaidiziFedhaModalHost",
    styleId: "usaidiziFedhaStyles",

    sheetName: "UsaidiziFedha"
  };

  const STATUSES = {
    MAPATO: [
      "INASUBIRI",
      "MALIPO SEHEMU",
      "MALIPO YAMEKAMILIKA"
    ],

    MATUMIZI: [
      "THIBITISHA",
      "IMEIDHINISHWA",
      "IMELIPWA"
    ]
  };

  let records = [];
  let activeFilter = "ZOTE";
  let searchText = "";
  let activeWorkspace = null;


  /* ==========================================
     2. HELPERS
  ========================================== */

  const todayISO = () => {
    const d = new Date();

    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0")
    ].join("-");
  };


  const safe = value =>
    String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));


  const money = value =>
    "TZS " + Number(value || 0).toLocaleString("en-US");


  function getLoggedInStaffName() {

    const user = window.currentUser || {};

    const firstName =
      user.firstName ||
      user.FIRST_NAME ||
      user.jinaLaKwanza ||
      user.JINA_LA_KWANZA ||
      "";

    const lastName =
      user.lastName ||
      user.LAST_NAME ||
      user.jinaLaMwisho ||
      user.JINA_LA_MWISHO ||
      "";

    const fullName = [
      firstName,
      lastName
    ].filter(Boolean).join(" ").trim();

    return (
      fullName ||
      user.fullName ||
      user.full_name ||
      user.name ||
      user.username ||
      user.USERNAME ||
      ""
    );
  }


  function makeId() {

    const now = new Date();

    const stamp = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")
    ].join("");

    return `FED-${stamp}-${String(Date.now()).slice(-6)}`;
  }


  function formatDate(value) {

    if (!value) return "-";

    const parts = String(value).split("-");

    if (parts.length !== 3) return value;

    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }


  function loadRecords() {

    try {

      const saved = JSON.parse(
        localStorage.getItem(CONFIG.storageKey) || "[]"
      );

      records = Array.isArray(saved) ? saved : [];

    } catch (error) {

      console.warn(
        "UsaidiziFedha: Imeshindwa kusoma kumbukumbu.",
        error
      );

      records = [];
    }
  }


  function saveRecords() {

    try {

      localStorage.setItem(
        CONFIG.storageKey,
        JSON.stringify(records)
      );

      publishData();

      return true;

    } catch (error) {

      alert("Imeshindikana kuhifadhi taarifa za fedha.");

      console.error(error);

      return false;
    }
  }


  function publishData() {

    window.usaidiziFedhaData = records;

    window.dispatchEvent(
      new CustomEvent("usaidiziFedha-updated", {
        detail: records
      })
    );
  }


  /* ==========================================
     3. CSS
  ========================================== */

  function injectStyles() {

    if (document.getElementById(CONFIG.styleId)) return;

    const style = document.createElement("style");

    style.id = CONFIG.styleId;

    style.textContent = `

      #usaidiziFedhaRoot {
        width:100%;
        color:#263238;
        font-family:inherit;
      }

      #usaidiziFedhaRoot * {
        box-sizing:border-box;
      }

      #usaidiziFedhaRoot .fd-header {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:10px;
        margin-bottom:0;
      }

      #usaidiziFedhaRoot .fd-header h2 {
        margin:0;
        color:#023E8A;
        font-size:20px;
        font-weight:900;
      }

      #usaidiziFedhaRoot .fd-header p {
        margin:3px 0 0;
        color:#75808a;
        font-size:11px;
      }

      /* TOOLBAR */

      #usaidiziFedhaRoot .fd-toolbar {
        display:flex;
        align-items:center;
        gap:7px;
        margin-top:-12px;
        margin-bottom:13px;
        padding-top:0;
        flex-wrap:nowrap;
        overflow-x:auto;
      }

      #usaidiziFedhaRoot .fd-btn {
        border:0;
        border-radius:8px;
        padding:9px 13px;
        min-height:36px;
        font-size:11px;
        font-weight:900;
        white-space:nowrap;
        cursor:pointer;
        transition:all .2s ease;
        flex-shrink:0;
      }

      #usaidiziFedhaRoot .fd-search-btn {
        background:#0077B6;
        color:#fff;
      }

      #usaidiziFedhaRoot .fd-new-btn {
        background:#23833d;
        color:#fff;
      }

      #usaidiziFedhaRoot .fd-income-btn {
        background:#159b75;
        color:#fff;
      }

      #usaidiziFedhaRoot .fd-expense-btn {
        background:#f28c28;
        color:#fff;
      }

      #usaidiziFedhaRoot .fd-btn.active {
        background:#e5e7eb !important;
        color:#777 !important;
        box-shadow:inset 0 0 0 1px #d5d8dc;
      }

      #usaidiziFedhaRoot .fd-btn:active {
        transform:scale(.97);
      }

      /* SEARCH */

      #usaidiziFedhaRoot .fd-search-area {
        display:none;
        margin-bottom:12px;
      }

      #usaidiziFedhaRoot .fd-search-area.show {
        display:block;
      }

      #usaidiziFedhaRoot .fd-search-area input {
        width:100%;
        padding:11px 13px;
        border:1px solid #dce2e7;
        border-radius:9px;
        outline:none;
        font-size:13px;
        background:#fff;
      }

      #usaidiziFedhaRoot .fd-search-area input:focus {
        border-color:#0077B6;
        box-shadow:0 0 0 2px #0077b615;
      }

      /* STAT CARDS */

      #usaidiziFedhaRoot .fd-stats {
        display:grid;
        grid-template-columns:repeat(4,minmax(0,1fr));
        gap:8px;
        margin-bottom:14px;
      }

      #usaidiziFedhaRoot .fd-stat {
        background:#fff;
        border:1px solid #e4e9ed;
        border-radius:9px;
        padding:10px 9px;
        min-width:0;
        box-shadow:0 2px 7px #00000008;
      }

      #usaidiziFedhaRoot .fd-stat span {
        display:block;
        color:#71808a;
        font-size:10px;
        font-weight:800;
        line-height:1.4;
      }

      #usaidiziFedhaRoot .fd-stat strong {
        display:block;
        margin-top:5px;
        font-size:15px;
        font-weight:900;
        overflow-wrap:anywhere;
      }

      #usaidiziFedhaRoot .fd-stat.income {
        border-left:3px solid #159b75;
      }

      #usaidiziFedhaRoot .fd-stat.expense {
        border-left:3px solid #f28c28;
      }

      #usaidiziFedhaRoot .fd-stat.balance {
        border-left:3px solid #0077B6;
      }

      #usaidiziFedhaRoot .fd-stat.pending {
        border-left:3px solid #b7791f;
      }

      /* TABLE */

      #usaidiziFedhaRoot .fd-table-card {
        background:#fff;
        border:1px solid #e5e9ed;
        border-radius:10px;
        overflow:hidden;
      }

      #usaidiziFedhaRoot .fd-table-head {
        display:flex;
        align-items:center;
        justify-content:space-between;
        padding:12px;
        border-bottom:1px solid #edf0f2;
      }

      #usaidiziFedhaRoot .fd-table-head h3 {
        margin:0;
        font-size:13px;
        font-weight:900;
        color:#263238;
      }

      #usaidiziFedhaRoot .fd-count {
        font-size:10px;
        color:#78838b;
      }

      #usaidiziFedhaRoot .fd-table-wrap {
        width:100%;
        overflow-x:auto;
      }

      #usaidiziFedhaRoot table {
        width:100%;
        min-width:760px;
        border-collapse:collapse;
        font-size:11px;
      }

      #usaidiziFedhaRoot th {
        background:#f4f7f9;
        color:#52616b;
        text-align:left;
        padding:11px 9px;
        font-weight:900;
        white-space:nowrap;
      }

      #usaidiziFedhaRoot td {
        padding:11px 9px;
        border-top:1px solid #edf0f2;
        white-space:nowrap;
      }

      #usaidiziFedhaRoot tbody tr:hover {
        background:#f8fafb;
      }

      #usaidiziFedhaRoot .fd-type {
        display:inline-block;
        padding:4px 7px;
        border-radius:20px;
        font-size:9px;
        font-weight:900;
      }

      #usaidiziFedhaRoot .fd-type.mapato {
        background:#e5f6ee;
        color:#16804b;
      }

      #usaidiziFedhaRoot .fd-type.matumizi {
        background:#fff0df;
        color:#b66b12;
      }

      #usaidiziFedhaRoot .fd-status {
        display:inline-block;
        padding:5px 7px;
        border-radius:6px;
        background:#eef2f5;
        color:#58636c;
        font-size:9px;
        font-weight:900;
      }

      #usaidiziFedhaRoot .fd-empty {
        padding:30px 12px;
        text-align:center;
        color:#89939b;
        font-size:12px;
      }

      #usaidiziFedhaRoot .fd-actions {
        display:flex;
        gap:5px;
      }

      #usaidiziFedhaRoot .fd-delete {
        border:0;
        border-radius:6px;
        background:#fff0f0;
        color:#b42318;
        padding:6px 8px;
        font-size:10px;
        cursor:pointer;
      }

      /* MODAL */

      #usaidiziFedhaModalHost .fd-overlay {
        position:fixed;
        inset:0;
        z-index:99999;
        background:#0008;
        display:flex;
        align-items:center;
        justify-content:center;
        padding:12px;
      }

      #usaidiziFedhaModalHost .fd-modal {
        background:#fff;
        width:100%;
        max-width:520px;
        max-height:92vh;
        overflow-y:auto;
        border-radius:13px;
        box-shadow:0 15px 50px #0003;
      }

      #usaidiziFedhaModalHost .fd-modal-head {
        display:flex;
        align-items:center;
        justify-content:space-between;
        padding:15px;
        background:#023E8A;
        color:#fff;
        border-radius:13px 13px 0 0;
      }

      #usaidiziFedhaModalHost .fd-modal-head h3 {
        margin:0;
        font-size:15px;
      }

      #usaidiziFedhaModalHost .fd-close {
        background:transparent;
        color:#fff;
        border:0;
        font-size:23px;
        cursor:pointer;
      }

      #usaidiziFedhaModalHost .fd-form {
        padding:16px;
      }

      #usaidiziFedhaModalHost .fd-field {
        margin-bottom:13px;
      }

      #usaidiziFedhaModalHost .fd-field label {
        display:block;
        font-size:11px;
        font-weight:900;
        margin-bottom:6px;
        color:#44515a;
      }

      #usaidiziFedhaModalHost .fd-field input,
      #usaidiziFedhaModalHost .fd-field select,
      #usaidiziFedhaModalHost .fd-field textarea {
        width:100%;
        padding:10px;
        border:1px solid #dce2e7;
        border-radius:8px;
        outline:none;
        background:#fff;
        font-size:12px;
        font-family:inherit;
      }

      #usaidiziFedhaModalHost .fd-field textarea {
        min-height:70px;
        resize:vertical;
      }

      #usaidiziFedhaModalHost .fd-field input:focus,
      #usaidiziFedhaModalHost .fd-field select:focus,
      #usaidiziFedhaModalHost .fd-field textarea:focus {
        border-color:#0077B6;
      }

      #usaidiziFedhaModalHost .fd-form-actions {
        display:flex;
        gap:8px;
        margin-top:18px;
      }

      #usaidiziFedhaModalHost .fd-save {
        flex:1;
        border:0;
        background:#23833d;
        color:#fff;
        padding:11px;
        border-radius:8px;
        font-weight:900;
        cursor:pointer;
      }

      #usaidiziFedhaModalHost .fd-cancel {
        border:0;
        background:#edf0f2;
        color:#56616a;
        padding:11px 15px;
        border-radius:8px;
        font-weight:900;
        cursor:pointer;
      }

      @media(max-width:600px) {

        #usaidiziFedhaRoot .fd-header h2 {
          font-size:17px;
        }

        #usaidiziFedhaRoot .fd-toolbar {
          gap:5px;
        }

        #usaidiziFedhaRoot .fd-btn {
          padding:8px 9px;
          font-size:10px;
          min-height:34px;
        }

        #usaidiziFedhaRoot .fd-stats {
          grid-template-columns:repeat(4,minmax(0,1fr));
          gap:5px;
        }

        #usaidiziFedhaRoot .fd-stat {
          padding:8px 5px;
        }

        #usaidiziFedhaRoot .fd-stat span {
          font-size:8px;
        }

        #usaidiziFedhaRoot .fd-stat strong {
          font-size:12px;
        }
      }

    `;

    document.head.appendChild(style);
  }


  /* ==========================================
     4. STATISTICS
  ========================================== */

  function getStatistics() {

    const income = records
      .filter(r =>
        r.type === "MAPATO" &&
        r.status === "MALIPO YAMEKAMILIKA"
      )
      .reduce((sum, r) => sum + Number(r.amount || 0), 0);

    const expenses = records
      .filter(r =>
        r.type === "MATUMIZI" &&
        r.status === "IMELIPWA"
      )
      .reduce((sum, r) => sum + Number(r.amount || 0), 0);

    const pending = records
      .filter(r =>
        r.type === "MAPATO" &&
        r.status !== "MALIPO YAMEKAMILIKA"
      )
      .reduce((sum, r) => sum + Number(r.amount || 0), 0);

    return {
      income,
      expenses,
      balance: income - expenses,
      pending
    };
  }


  /* ==========================================
     5. FILTER RECORDS
  ========================================== */

  function getFilteredRecords() {

    let list = [...records];

    if (activeFilter !== "ZOTE") {

      list = list.filter(
        r => r.type === activeFilter
      );
    }

    if (searchText.trim()) {

      const q = searchText.toLowerCase();

      list = list.filter(r => {

        return [
          r.id,
          r.date,
          r.orderNumber,
          r.type,
          r.description,
          r.status,
          r.staff
        ].join(" ").toLowerCase().includes(q);

      });
    }

    return list.sort((a, b) =>
      String(b.date).localeCompare(String(a.date))
    );
  }


  /* ==========================================
     6. RENDER
  ========================================== */

  function render() {

    const root = document.getElementById(CONFIG.rootId);

    if (!root) return;

    const stats = getStatistics();
    const list = getFilteredRecords();

    root.innerHTML = `

      <div class="fd-header">
        <div>
          <h2>FEDHA</h2>
          <p>Usimamizi wa mapato na matumizi</p>
        </div>
      </div>

      <div class="fd-toolbar">

        <button
          class="fd-btn fd-search-btn ${activeFilter === "SEARCH" ? "active" : ""}"
          data-action="search">
          SEARCH
        </button>

        <button
          class="fd-btn fd-new-btn"
          data-action="new">
          + MPYA
        </button>

        <button
          class="fd-btn fd-income-btn ${activeFilter === "MAPATO" ? "active" : ""}"
          data-action="income">
          MAPATO
        </button>

        <button
          class="fd-btn fd-expense-btn ${activeFilter === "MATUMIZI" ? "active" : ""}"
          data-action="expense">
          MATUMIZI
        </button>

      </div>

      <div class="fd-search-area ${activeFilter === "SEARCH" ? "show" : ""}">
        <input
          type="search"
          id="fdSearchInput"
          placeholder="Tafuta namba ya ODA, maelezo au mhusika..."
          value="${safe(searchText)}">
      </div>

      <div class="fd-stats">

        <div class="fd-stat income">
          <span>MAPATO</span>
          <strong>${money(stats.income)}</strong>
        </div>

        <div class="fd-stat expense">
          <span>MATUMIZI</span>
          <strong>${money(stats.expenses)}</strong>
        </div>

        <div class="fd-stat balance">
          <span>SALIO</span>
          <strong>${money(stats.balance)}</strong>
        </div>

        <div class="fd-stat pending">
          <span>INASUBIRI</span>
          <strong>${money(stats.pending)}</strong>
        </div>

      </div>

      <div class="fd-table-card">

        <div class="fd-table-head">
          <h3>${getTitle()}</h3>
          <span class="fd-count">${list.length} Rekodi</span>
        </div>

        <div class="fd-table-wrap">

          <table>
            <thead>
              <tr>
                <th>TAREHE</th>
                <th>ODA/KAZI</th>
                <th>AINA</th>
                <th>MAELEZO</th>
                <th>KIASI</th>
                <th>STATUS</th>
                <th>ALIYEHUSIKA</th>
                <th>VITENDO</th>
              </tr>
            </thead>

            <tbody>

              ${list.length ? list.map(r => `

                <tr>
                  <td>${safe(formatDate(r.date))}</td>

                  <td>${safe(r.orderNumber || "-")}</td>

                  <td>
                    <span class="fd-type ${r.type === "MAPATO" ? "mapato" : "matumizi"}">
                      ${safe(r.type)}
                    </span>
                  </td>

                  <td>${safe(r.description || "-")}</td>

                  <td><strong>${money(r.amount)}</strong></td>

                  <td>
                    <span class="fd-status">
                      ${safe(r.status)}
                    </span>
                  </td>

                  <td>${safe(r.staff || "-")}</td>

                  <td>
                    <div class="fd-actions">
                      <button
                        class="fd-delete"
                        data-action="delete"
                        data-id="${safe(r.id)}">
                        FUTA
                      </button>
                    </div>
                  </td>
                </tr>

              `).join("") : `

                <tr>
                  <td colspan="8">
                    <div class="fd-empty">
                      Hakuna taarifa za kuonyesha.
                    </div>
                  </td>
                </tr>

              `}

            </tbody>
          </table>

        </div>

      </div>

    `;

    bindEvents();
  }


  function getTitle() {

    if (activeFilter === "MAPATO") return "HISTORIA YA MAPATO";

    if (activeFilter === "MATUMIZI") return "HISTORIA YA MATUMIZI";

    return "TAARIFA ZA FEDHA";
  }


  /* ==========================================
     7. FORM
  ========================================== */

  function openForm() {

    const host = document.getElementById(CONFIG.modalHostId);

    if (!host) return;

    const staffName = getLoggedInStaffName();

    host.innerHTML = `

      <div class="fd-overlay" data-action="overlay">

        <div class="fd-modal">

          <div class="fd-modal-head">
            <h3>INGIZA TAARIFA ZA FEDHA</h3>

            <button class="fd-close" data-action="close">
              &times;
            </button>
          </div>

          <form class="fd-form" id="fdForm">

            <div class="fd-field">
              <label>TAREHE</label>
              <input
                type="date"
                name="date"
                value="${todayISO()}"
                required>
            </div>

            <div class="fd-field">
              <label>NAMBA YA ODA/KAZI</label>
              <input
                type="text"
                name="orderNumber"
                placeholder="Ingiza namba ya ODA/Kazi">
            </div>

            <div class="fd-field">
              <label>AINA</label>

              <select name="type" id="fdType" required>
                <option value="">Chagua aina</option>
                <option value="MAPATO">MAPATO</option>
                <option value="MATUMIZI">MATUMIZI</option>
              </select>
            </div>

            <div class="fd-field">
              <label>MAELEZO</label>
              <textarea
                name="description"
                placeholder="Andika maelezo ya muamala..."
                required></textarea>
            </div>

            <div class="fd-field">
              <label>KIASI (TZS)</label>
              <input
                type="number"
                name="amount"
                min="1"
                step="1"
                placeholder="Ingiza kiasi"
                required>
            </div>

            <div class="fd-field">
              <label>STATUS</label>

              <select name="status" id="fdStatus" required disabled>
                <option value="">Chagua aina kwanza</option>
              </select>
            </div>

            <div class="fd-field">
              <label>ALIYEHUSIKA</label>
              <input
                type="text"
                name="staff"
                value="${safe(staffName)}"
                placeholder="Jina la mpokeaji/aliyeidhinisha"
                required>
            </div>

            <div class="fd-form-actions">

              <button type="button"
                class="fd-cancel"
                data-action="close">
                GHAIRI
              </button>

              <button type="submit" class="fd-save">
                HIFADHI TAARIFA
              </button>

            </div>

          </form>

        </div>

      </div>

    `;

    bindFormEvents();
  }


  /* ==========================================
     8. FORM EVENTS
  ========================================== */

  function bindFormEvents() {

    const host = document.getElementById(CONFIG.modalHostId);

    if (!host) return;

    const typeSelect = host.querySelector("#fdType");
    const statusSelect = host.querySelector("#fdStatus");

    typeSelect.addEventListener("change", function () {

      const type = this.value;

      statusSelect.innerHTML = "";

      if (!STATUSES[type]) {

        statusSelect.disabled = true;

        statusSelect.innerHTML =
          '<option value="">Chagua aina kwanza</option>';

        return;
      }

      statusSelect.disabled = false;

      statusSelect.innerHTML = `
        <option value="">Chagua status</option>

        ${STATUSES[type].map(status => `
          <option value="${status}">
            ${status}
          </option>
        `).join("")}
      `;
    });


    host.querySelector("#fdForm").addEventListener("submit", function (event) {

      event.preventDefault();

      const formData = new FormData(this);

      const type = String(formData.get("type") || "").trim();

      const status = String(formData.get("status") || "").trim();

      const amount = Number(formData.get("amount"));

      if (!STATUSES[type] || !STATUSES[type].includes(status)) {

        alert("Tafadhali chagua aina na status sahihi.");

        return;
      }

      if (!Number.isFinite(amount) || amount <= 0) {

        alert("Tafadhali ingiza kiasi sahihi.");

        return;
      }

      const record = {

        id: makeId(),

        date: String(formData.get("date") || ""),

        orderNumber: String(
          formData.get("orderNumber") || ""
        ).trim(),

        type,

        description: String(
          formData.get("description") || ""
        ).trim(),

        amount,

        status,

        staff: String(
          formData.get("staff") || ""
        ).trim(),

        createdAt: new Date().toISOString()
      };

      records.push(record);

      if (!saveRecords()) {

        records.pop();

        return;
      }

      closeForm();

      activeFilter = "ZOTE";
      searchText = "";

      render();

    });


    host.querySelectorAll('[data-action="close"]').forEach(btn => {

      btn.addEventListener("click", closeForm);

    });


    const overlay = host.querySelector(".fd-overlay");

    overlay.addEventListener("click", function (event) {

      if (event.target === overlay) closeForm();

    });
  }


  function closeForm() {

    const host = document.getElementById(CONFIG.modalHostId);

    if (host) host.innerHTML = "";
  }


  /* ==========================================
     9. MAIN EVENTS
  ========================================== */

  function bindEvents() {

    const root = document.getElementById(CONFIG.rootId);

    if (!root) return;


    root.querySelectorAll("[data-action]").forEach(button => {

      button.addEventListener("click", function () {

        const action = this.dataset.action;

        if (action === "search") {

          activeFilter = "SEARCH";

          render();

          const input = document.getElementById("fdSearchInput");

          if (input) input.focus();

          return;
        }


        if (action === "new") {

          openForm();

          return;
        }


        if (action === "income") {

          activeFilter = "MAPATO";

          searchText = "";

          render();

          return;
        }


        if (action === "expense") {

          activeFilter = "MATUMIZI";

          searchText = "";

          render();

          return;
        }


        if (action === "delete") {

          deleteRecord(this.dataset.id);

        }

      });

    });


    const searchInput = root.querySelector("#fdSearchInput");

    if (searchInput) {

      searchInput.addEventListener("input", function () {

        searchText = this.value;

        const position = this.selectionStart;

        render();

        const newInput = document.getElementById("fdSearchInput");

        if (newInput) {

          newInput.focus();

          newInput.setSelectionRange(position, position);

        }

      });
    }
  }


  /* ==========================================
     10. DELETE RECORD
  ========================================== */

  function deleteRecord(id) {

    const record = records.find(r => r.id === id);

    if (!record) return;

    const confirmDelete = confirm(
      "Una uhakika unataka kufuta taarifa hii ya fedha?"
    );

    if (!confirmDelete) return;

    const oldRecords = [...records];

    records = records.filter(r => r.id !== id);

    if (!saveRecords()) {

      records = oldRecords;

      return;
    }

    render();
  }


  /* ==========================================
     11. PUBLIC API
  ========================================== */

  function renderUsaidiziFedha(workspace) {

    if (!workspace) return;

    activeWorkspace = workspace;

    injectStyles();

    loadRecords();

    workspace.innerHTML = `

      <div id="${CONFIG.rootId}"></div>

      <div id="${CONFIG.modalHostId}"></div>

    `;

    render();

    publishData();
  }


  function updateUsaidiziFedha() {

    loadRecords();

    render();
  }


  function getUsaidiziFedha() {

    return [...records];
  }


  function setUsaidiziFedhaData(data) {

    if (!Array.isArray(data)) return false;

    records = data;

    if (!saveRecords()) return false;

    render();

    return true;
  }


  window.renderUsaidiziFedha = renderUsaidiziFedha;

  window.updateUsaidiziFedha = updateUsaidiziFedha;

  window.getUsaidiziFedha = getUsaidiziFedha;

  window.setUsaidiziFedhaData = setUsaidiziFedhaData;

  window.usaidiziFedhaData = records;


})();