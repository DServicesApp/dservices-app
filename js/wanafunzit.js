/* =====================================================
   DSERVICES - WANAFUNZI
   TOLEO LILILOBORESHWA
===================================================== */

let wanafunziData = [];

let wanafunziYearFilter = "ALL";
let wanafunziClassFilter = "ALL";
let wanafunziStatusFilter = "ACTIVE";
let wanafunziCurrentView = "HISTORY";


/* =====================================================
   HELPER FUNCTIONS
===================================================== */

function studentEscape(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}


function studentDate(value) {
  if (!value) return null;

  const date = new Date(value);

  if (isNaN(date.getTime())) return null;

  return date;
}


function studentYear(value) {
  const date = studentDate(value);

  return date ? String(date.getFullYear()) : "";
}


function studentFullName(m) {
  return [
    m["JINA LA KWANZA"],
    m["JINA LA KATI"],
    m["JINA LA MWISHO"]
  ].filter(Boolean).join(" ");
}


function studentIsActive(m) {
  const hali = String(m.HALI || "ACTIVE").toUpperCase();

  return ![
    "INACTIVE",
    "INACTIVE",
    "HAFAI",
    "AMEACHA",
    "AMEFUTWA"
  ].includes(hali);
}


function studentFormatDate(value) {
  const date = studentDate(value);

  if (!date) return "-";

  return date.toLocaleDateString("sw-TZ", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}


/* =====================================================
   UKURASA MKUU WA WANAFUNZI
===================================================== */

function renderWanafunziPage(workspace) {

  workspace.innerHTML = `

    <section class="section-panel wanafunzi-page">

      <!-- TOOLBAR -->

      <div class="wanafunzi-toolbar">

        <div class="wanafunzi-search">

          <input
            type="search"
            id="tafutaMwanafunzi"
            placeholder="Search name, adm, phone..."
            oninput="tafutaMwanafunzi()"
          >

        </div>

        <div class="wanafunzi-actions">

          <button
            type="button"
            class="student-register-btn"
            onclick="showWanafunziForm()"
          >
            + Register
          </button>

          <button
            type="button"
            class="student-history-btn"
            onclick="showWanafunziHistory()"
          >
            History
          </button>

        </div>

      </div>


      <!-- FILTERS -->

      <div class="wanafunzi-filters">

        <select
          id="wanafunziYearFilter"
          onchange="filterWanafunzi()"
        >
          <option value="ALL">All Year</option>
        </select>


        <select
          id="wanafunziClassFilter"
          onchange="filterWanafunzi()"
        >
          <option value="ALL">All Class</option>
        </select>


        <select
          id="wanafunziStatusFilter"
          onchange="filterWanafunzi()"
        >

          <option value="ACTIVE">Active</option>

          <option value="INACTIVE">Inactive</option>

          <option value="ALL">All Status</option>

        </select>

      </div>


      <!-- STATISTICS -->

      <div class="wanafunzi-stats">

        <div class="student-stat-card">
          <small>Jumla ya Wanafunzi</small>
          <strong id="studentTotal">0</strong>
        </div>

        <div class="student-stat-card">
          <small>Active</small>
          <strong id="studentActive">0</strong>
        </div>

        <div class="student-stat-card">
          <small>Inactive</small>
          <strong id="studentInactive">0</strong>
        </div>

        <div class="student-stat-card">
          <small>Wavulana</small>
          <strong id="studentMale">0</strong>
        </div>

        <div class="student-stat-card">
          <small>Wasichana</small>
          <strong id="studentFemale">0</strong>
        </div>

        <div class="student-stat-card">
          <small>Usajili Mwaka Huu</small>
          <strong id="studentThisYear">0</strong>
        </div>

      </div>


      <!-- CONTENT -->

      <div id="wanafunziContent"></div>

    </section>


    <style>

    .wanafunzi-page {
      width: 100%;
      min-width: 0;
    }


    /* TOOLBAR */

    .wanafunzi-toolbar {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 10px;
      align-items: center;
      margin: -12px 0 12px;
    }

    .wanafunzi-search {
      min-width: 0;
    }

    .wanafunzi-search input {
      width: 100%;
      min-width: 0;
      padding: 11px 13px;
      border: 1px solid #4b5320;
      border-radius: 7px;
      font-size: 14px;
      box-sizing: border-box;
      outline: none;
    }

    .wanafunzi-search input:focus {
      border-color: #f28c28;
    }

    .wanafunzi-actions {
      display: flex;
      gap: 7px;
    }

    .wanafunzi-actions button {
      padding: 11px 13px;
      border: none;
      border-radius: 7px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }

    .student-register-btn {
      background: #4b5320;
      color: white;
    }

    .student-history-btn {
      background: #f28c28;
      color: white;
    }


    /* FILTERS */

    .wanafunzi-filters {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 9px;
      margin-bottom: 13px;
    }

    .wanafunzi-filters select {
      width: 100%;
      min-width: 0;
      padding: 10px 7px;
      border: 1px solid #d1d5db;
      border-radius: 7px;
      background: white;
      font-size: 13px;
      color: #333;
    }


    /* SIX STATISTICS CARDS */

    .wanafunzi-stats {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 9px;
      margin-bottom: 18px;
    }

    .student-stat-card {
      min-width: 0;
      padding: 12px 7px;
      border: 1px solid #e1e4dc;
      border-left: 3px solid #4b5320;
      border-radius: 8px;
      background: #fff;
      box-shadow: 0 2px 5px rgba(0,0,0,.04);
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .student-stat-card small {
      font-size: 11px;
      color: #666;
      line-height: 1.3;
    }

    .student-stat-card strong {
      font-size: 21px;
      color: #4b5320;
    }


    /* HISTORY */

    .student-history-heading {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin: 10px 0;
      padding-bottom: 9px;
      border-bottom: 2px solid #4b5320;
    }

    .student-history-heading h3 {
      margin: 0;
      font-size: 16px;
      color: #4b5320;
    }

    .student-history-count {
      font-size: 12px;
      color: #666;
    }

    .student-history-item {
      padding: 12px;
      margin-bottom: 7px;
      border: 1px solid #e5e7eb;
      border-radius: 7px;
      background: white;
    }

    .student-history-item strong {
      color: #4b5320;
      font-size: 14px;
    }

    .student-history-item small {
      color: #666;
      font-size: 12px;
    }

    .student-empty {
      padding: 25px 10px;
      text-align: center;
      color: #777;
      background: #f8f9f6;
      border-radius: 8px;
    }


    /* FORM */

    .student-form {
      width: 100%;
      max-width: 750px;
      margin: auto;
    }

    .student-form-title {
      text-align: center;
      color: #4b5320;
      font-size: 19px;
      margin: 5px 0 18px;
    }

    .student-group {
      background: #fff;
      padding: 15px;
      margin-bottom: 13px;
      border: 1px solid #ddd;
      border-radius: 8px;
    }

    .student-group h4 {
      margin: 0 0 15px;
      padding-bottom: 9px;
      border-bottom: 2px solid #4b5320;
      color: #4b5320;
      font-size: 15px;
    }

    .student-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 13px;
    }

    .student-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
    }

    .student-field label {
      font-size: 13px;
      font-weight: 600;
    }

    .student-field input,
    .student-field select,
    .student-field textarea {
      width: 100%;
      min-width: 0;
      padding: 11px;
      border: 1px solid #ccc;
      border-radius: 6px;
      box-sizing: border-box;
      font-size: 14px;
      background: #fff;
    }

    .student-field input[readonly] {
      background: #f0f1ed;
      color: #555;
    }

    .student-field textarea {
      min-height: 85px;
      resize: vertical;
    }

    .student-full {
      grid-column: 1 / -1;
    }

    .student-inline {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .student-subject-box {
      display: none;
      margin-top: 13px;
      padding: 13px;
      background: #f8f9f6;
      border: 1px solid #d9dfce;
      border-radius: 7px;
    }

    .student-subject-box h4 {
      color: #4b5320;
      margin: 0 0 10px;
    }

    .student-actions-form {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 12px;
      margin: 20px 0;
    }

    .student-actions-form button {
      min-width: 115px;
      padding: 12px 20px;
      border: none;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
    }

    .student-save {
      background: #4b5320;
      color: white;
    }

    .student-cancel {
      background: #e5e7eb;
      color: #222;
    }

    .student-message {
      text-align: center;
      margin: 10px 0;
    }


    /* MOBILE */

    @media(max-width:650px) {

      .wanafunzi-toolbar {
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 6px;
      }

      .wanafunzi-actions {
        gap: 5px;
      }

      .wanafunzi-actions button {
        padding: 10px 8px;
        font-size: 11px;
      }

      .wanafunzi-search input {
        padding: 10px 7px;
        font-size: 12px;
      }

      .wanafunzi-filters {
        gap: 6px;
      }

      .wanafunzi-filters select {
        padding: 9px 4px;
        font-size: 11px;
      }

      .wanafunzi-stats {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 7px;
      }

      .student-stat-card {
        padding: 10px 6px;
      }

      .student-stat-card small {
        font-size: 10px;
      }

      .student-stat-card strong {
        font-size: 19px;
      }

      .student-grid {
        grid-template-columns: 1fr;
      }

      .student-full {
        grid-column: auto;
      }

    }

    </style>

  `;


  wanafunziCurrentView = "HISTORY";

  updateWanafunziFilters();

  updateWanafunziStats();

  showWanafunziHistory();

}


/* =====================================================
   KUJENGA FILTERS
===================================================== */

function updateWanafunziFilters() {

  const yearSelect = document.getElementById(
    "wanafunziYearFilter"
  );

  const classSelect = document.getElementById(
    "wanafunziClassFilter"
  );

  if (!yearSelect || !classSelect) return;


  const years = [
    ...new Set(
      wanafunziData
        .map(m => studentYear(m["TAR USAJILI"]))
        .filter(Boolean)
    )
  ].sort((a, b) => Number(b) - Number(a));


  const classes = [
    ...new Set(
      wanafunziData
        .map(m => m.DARASA)
        .filter(Boolean)
    )
  ].sort();


  yearSelect.innerHTML = `
    <option value="ALL">All Year</option>

    ${years.map(year => `
      <option value="${studentEscape(year)}">
        ${studentEscape(year)}
      </option>
    `).join("")}
  `;


  classSelect.innerHTML = `
    <option value="ALL">All Class</option>

    ${classes.map(name => `
      <option value="${studentEscape(name)}">
        ${studentEscape(name)}
      </option>
    `).join("")}
  `;


  yearSelect.value = wanafunziYearFilter;

  classSelect.value = wanafunziClassFilter;

  document.getElementById(
    "wanafunziStatusFilter"
  ).value = wanafunziStatusFilter;

}


/* =====================================================
   STATISTICS CARDS
===================================================== */

function updateWanafunziStats() {

  const total = wanafunziData.length;

  const active = wanafunziData.filter(
    studentIsActive
  ).length;

  const inactive = total - active;

  const male = wanafunziData.filter(
    m => String(m.JINSI || "").toUpperCase() === "ME"
  ).length;

  const female = wanafunziData.filter(
    m => String(m.JINSI || "").toUpperCase() === "KE"
  ).length;

  const thisYear = new Date().getFullYear();

  const registered = wanafunziData.filter(
    m => studentYear(m["TAR USAJILI"]) === String(thisYear)
  ).length;


  const values = {
    studentTotal: total,
    studentActive: active,
    studentInactive: inactive,
    studentMale: male,
    studentFemale: female,
    studentThisYear: registered
  };


  Object.entries(values).forEach(([id, value]) => {

    const element = document.getElementById(id);

    if (element) element.textContent = value;

  });

}


/* =====================================================
   KUCHUJA WANAFUNZI
===================================================== */

function filterWanafunzi() {

  const year = document.getElementById(
    "wanafunziYearFilter"
  );

  const cls = document.getElementById(
    "wanafunziClassFilter"
  );

  const status = document.getElementById(
    "wanafunziStatusFilter"
  );


  wanafunziYearFilter = year ? year.value : "ALL";

  wanafunziClassFilter = cls ? cls.value : "ALL";

  wanafunziStatusFilter = status ? status.value : "ACTIVE";


  if (wanafunziCurrentView === "HISTORY") {
    showWanafunziHistory();
  }

}


/* =====================================================
   HISTORY YA WANAFUNZI
===================================================== */

function showWanafunziHistory() {

  const content = document.getElementById(
    "wanafunziContent"
  );

  if (!content) return;


  wanafunziCurrentView = "HISTORY";


  const searchInput = document.getElementById(
    "tafutaMwanafunzi"
  );

  if (searchInput) searchInput.value = "";


  updateWanafunziFilters();


  const year = wanafunziYearFilter;

  const cls = wanafunziClassFilter;

  const status = wanafunziStatusFilter;


  let list = [...wanafunziData];


  // YEAR

  if (year !== "ALL") {

    list = list.filter(
      m => studentYear(m["TAR USAJILI"]) === year
    );

  }


  // CLASS

  if (cls !== "ALL") {

    list = list.filter(
      m => m.DARASA === cls
    );

  }


  // STATUS

  if (status === "ACTIVE") {

    list = list.filter(studentIsActive);

  }

  else if (status === "INACTIVE") {

    list = list.filter(m => !studentIsActive(m));

  }


  // MPANGILIO WA TAREHE: MPYA KWANZA

  list.sort((a, b) => {

    const dateA = studentDate(a["TAR USAJILI"]) || new Date(0);

    const dateB = studentDate(b["TAR USAJILI"]) || new Date(0);

    return dateB - dateA;

  });


  content.innerHTML = `

    <div class="student-history-heading">

      <h3>HISTORY YA WANAFUNZI</h3>

      <span class="student-history-count">
        ${list.length} Wanafunzi
      </span>

    </div>

    <div id="wanafunziList"></div>

  `;


  const container = document.getElementById(
    "wanafunziList"
  );


  if (list.length === 0) {

    container.innerHTML = `
      <div class="student-empty">
        Hakuna mwanafunzi aliyepatikana.
      </div>
    `;

    return;

  }


  list.forEach(m => {

    const item = document.createElement("div");

    item.className = "student-history-item";


    const statusText = studentIsActive(m)
      ? "Active"
      : "Inactive";


    item.innerHTML = `

      <strong>
        ${studentEscape(m.NA_USAJILI || "-")}
      </strong>

      <br>

      ${studentEscape(studentFullName(m))}

      <br>

      <small>

        ${studentEscape(m.DARASA || "-")}

        |

        ${studentEscape(statusText)}

        |

        ${studentEscape(studentFormatDate(m["TAR USAJILI"]))}

      </small>

      <br>

      <small>
        Simu: ${studentEscape(m.SIMU1 || "-")}
      </small>

    `;


    container.appendChild(item);

  });

}


/* =====================================================
   SEARCH
===================================================== */

function tafutaMwanafunzi() {

  const input = document.getElementById(
    "tafutaMwanafunzi"
  );

  const content = document.getElementById(
    "wanafunziContent"
  );

  if (!input || !content) return;


  wanafunziCurrentView = "SEARCH";


  const neno = input.value.trim().toLowerCase();


  if (!neno) {

    showWanafunziHistory();

    return;

  }


  const matokeo = wanafunziData.filter(m => {

    const taarifa = [

      m.NA_USAJILI,

      m.DARASA,

      m["JINA LA KWANZA"],

      m["JINA LA KATI"],

      m["JINA LA MWISHO"],

      m["ID MWANAFUNZI"],

      m.SIMU1,

      m.SIMU2

    ].join(" ").toLowerCase();


    return taarifa.includes(neno);

  });


  content.innerHTML = `

    <div class="student-history-heading">

      <h3>MATOKEO YA UTAFUTAJI</h3>

      <span class="student-history-count">
        ${matokeo.length} Wanafunzi
      </span>

    </div>

    <div id="wanafunziList"></div>

  `;


  const container = document.getElementById(
    "wanafunziList"
  );


  if (matokeo.length === 0) {

    container.innerHTML = `
      <div class="student-empty">
        Hakuna mwanafunzi aliyepatikana.
      </div>
    `;

    return;

  }


  matokeo.forEach(m => {

    const item = document.createElement("div");

    item.className = "student-history-item";


    item.innerHTML = `

      <strong>
        ${studentEscape(m.NA_USAJILI || "-")}
      </strong>

      <br>

      ${studentEscape(studentFullName(m))}

      <br>

      <small>
        ${studentEscape(m.DARASA || "-")}
        |
        ${studentEscape(m.SIMU1 || "-")}
      </small>

    `;


    container.appendChild(item);

  });

}


/* =====================================================
   USAJILI WA MWANAFUNZI
===================================================== */

function showWanafunziForm() {

  const content = document.getElementById(
    "wanafunziContent"
  );

  if (!content) return;


  wanafunziCurrentView = "FORM";


  const leo = new Date();

  const tarehe = [

    leo.getFullYear(),

    String(leo.getMonth() + 1).padStart(2, "0"),

    String(leo.getDate()).padStart(2, "0")

  ].join("-");


  content.innerHTML = `

    <div class="student-form">

      <h3 class="student-form-title">
        + USAJILI WA MWANAFUNZI
      </h3>


      <form id="wanafunziForm">


        <!-- 1. TAARIFA ZA USAJILI -->

        <div class="student-group">

          <h4>TAARIFA ZA USAJILI</h4>

          <div class="student-grid">

            <div class="student-field">

              <label>Tarehe ya Usajili *</label>

              <input
                type="date"
                name="TAR USAJILI"
                value="${tarehe}"
                required
              >

            </div>


            <div class="student-field">

              <label>ID MWANAFUNZI</label>

              <input
                name="ID MWANAFUNZI"
                readonly
                placeholder="Itazalishwa na mfumo"
              >

            </div>


            <div class="student-field student-full">

              <label>NA_USAJILI</label>

              <input
                name="NA_USAJILI"
                readonly
                placeholder="Itazalishwa na mfumo"
              >

            </div>

          </div>

        </div>



        <!-- 2. TAARIFA BINAFSI -->

        <div class="student-group">

          <h4>TAARIFA BINAFSI</h4>

          <div class="student-grid">

            <div class="student-field">

              <label>Jina la Kwanza *</label>

              <input
                name="JINA LA KWANZA"
                required
              >

            </div>


            <div class="student-field">

              <label>Jina la Pili</label>

              <input
                name="JINA LA KATI"
              >

            </div>


            <div class="student-field">

              <label>Jina la Mwisho *</label>

              <input
                name="JINA LA MWISHO"
                required
              >

            </div>


            <div class="student-inline student-full">

              <div class="student-field">

                <label>Umri</label>

                <input
                  type="number"
                  name="UMRI"
                  min="1"
                  placeholder="Miaka"
                >

              </div>


              <div class="student-field">

                <label>Jinsi</label>

                <select name="JINSI">

                  <option value="">Chagua</option>

                  <option value="ME">ME</option>

                  <option value="KE">KE</option>

                </select>

              </div>

            </div>

          </div>

        </div>



        <!-- 3. DARASA NA MASOMO -->

        <div class="student-group">

          <h4>DARASA NA MASOMO</h4>

          <div class="student-grid">

            <div class="student-field student-full">

              <label>Darasa *</label>

              <select
                name="DARASA"
                id="darasaMwanafunzi"
                onchange="onDarasaMwanafunziChange()"
                required
              >

                <option value="">Chagua darasa</option>

                ${[...new Set(
                  wanafunziData
                    .map(m => m.DARASA)
                    .filter(Boolean)
                )].map(d => `
                  <option value="${studentEscape(d)}">
                    ${studentEscape(d)}
                  </option>
                `).join("")}

                <option value="NYINGINE">
                  + Ongeza darasa
                </option>

              </select>

            </div>


            <div
              class="student-field student-full"
              id="darasaMpyaBox"
              style="display:none;"
            >

              <label>Andika Darasa Jipya</label>

              <input
                id="darasaMpya"
                placeholder="Ingiza jina la darasa"
              >

            </div>

          </div>


          <div
            class="student-subject-box"
            id="masomoMwanafunziBox"
          >

            <h4>MASOMO</h4>

            <div class="student-field">

              <label>Chagua Masomo</label>

              <select
                name="MASOMO"
                id="masomoMwanafunzi"
                multiple
                size="5"
              ></select>

              <small>
                Chagua somo moja au zaidi.
              </small>

            </div>

          </div>

        </div>



        <!-- 4. TAARIFA ZA MAKAZI -->

        <div class="student-group">

          <h4>TAARIFA ZA MAKAZI</h4>

          <div class="student-grid">

            <div class="student-field">

              <label>Anapoishi</label>

              <input
                name="ANAPOISHI"
                placeholder="Eneo analoishi"
              >

            </div>


            <div class="student-field">

              <label>Shule Atokayo</label>

              <input
                name="SHULE ATOKAYO"
                placeholder="Jina la shule"
              >

            </div>


            <div class="student-inline student-full">

              <div class="student-field">

                <label>Simu 1 *</label>

                <input
                  name="SIMU1"
                  type="tel"
                  required
                  placeholder="07XXXXXXXX"
                >

              </div>


              <div class="student-field">

                <label>Simu 2</label>

                <input
                  name="SIMU2"
                  type="tel"
                  placeholder="07XXXXXXXX"
                >

              </div>

            </div>

          </div>

        </div>



        <!-- 5. MPANGO WA MASOMO -->

        <div class="student-group">

          <h4>MPANGO WA MASOMO</h4>

          <div class="student-grid">

            <div class="student-field">

              <label>Mpango wa Malipo</label>

              <select name="MPANGO MALIPO">

                <option value="">Chagua mpango</option>

                <option value="MWEZI">MWEZI</option>

                <option value="MUHULA">MUHULA</option>

                <option value="MWAKA">MWAKA</option>

              </select>

            </div>


            <div class="student-field">

              <label>Eneo la Mafunzo</label>

              <select name="ENEO LA MAFUNZO">

                <option value="">Chagua eneo</option>

                <option value="NYUMBANI">NYUMBANI</option>

                <option value="KITUONI">KITUONI</option>

              </select>

            </div>


            <div class="student-field student-full">

              <label>Kipindi cha Masomo</label>

              <select name="KIPINDI">

                <option value="">Chagua kipindi</option>

                <option value="KIPINDI CHA MASOMO">
                  KIPINDI CHA MASOMO
                </option>

                <option value="KIPINDI CHA LIKIZO">
                  KIPINDI CHA LIKIZO
                </option>

                <option value="VIPINDI VYOTE">
                  VIPINDI VYOTE
                </option>

              </select>

            </div>

          </div>

        </div>



        <!-- 6. TAARIFA ZA ZIADA -->

        <div class="student-group">

          <h4>TAARIFA ZA ZIADA</h4>

          <div class="student-grid">

            <div class="student-field student-full">

              <label>Maelezo</label>

              <textarea
                name="MAELEZO"
                placeholder="Andika maelezo..."
              ></textarea>

            </div>


            <div class="student-field">

              <label>Msajili</label>

              <input
                name="MSAJILI"
                readonly
              >

            </div>


            <div class="student-field">

              <label>Nafasi</label>

              <input
                name="NAFASI"
                readonly
              >

            </div>

          </div>

        </div>


        <div
          id="wanafunziFormMessage"
          class="student-message"
        ></div>


        <div class="student-actions-form">

          <button
            type="submit"
            class="student-save"
          >
            HIFADHI
          </button>

          <button
            type="button"
            class="student-cancel"
            onclick="showWanafunziHistory()"
          >
            GHAIRI
          </button>

        </div>

      </form>

    </div>

  `;


  document.getElementById("wanafunziForm")
    .addEventListener("submit", function(e) {

      e.preventDefault();

      const message = document.getElementById(
        "wanafunziFormMessage"
      );

      message.textContent =
        "Fomu iko tayari. Muunganiko wa kuhifadhi bado haujaunganishwa.";

    });

}


/* =====================================================
   DARASA NA MASOMO
===================================================== */

function onDarasaMwanafunziChange() {

  const select = document.getElementById(
    "darasaMwanafunzi"
  );

  const box = document.getElementById(
    "darasaMpyaBox"
  );

  const input = document.getElementById(
    "darasaMpya"
  );

  const masomoBox = document.getElementById(
    "masomoMwanafunziBox"
  );


  if (!select || !box || !input || !masomoBox) return;


  if (select.value === "NYINGINE") {

    box.style.display = "flex";

    input.required = true;

    masomoBox.style.display = "none";

  }

  else if (select.value !== "") {

    box.style.display = "none";

    input.required = false;

    input.value = "";

    masomoBox.style.display = "block";

  }

  else {

    box.style.display = "none";

    input.required = false;

    input.value = "";

    masomoBox.style.display = "none";

  }

}


