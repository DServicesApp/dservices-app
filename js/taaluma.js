/* ==================================
   DSERVICES - TAALUMA
   FILE: taaluma.js

   MODULES:
   1. DASHBOARD
   2. MADARASA
   3. MASOMO/ MITIHANI
   4. MAJUKUMU
   5. RATIBA MASOMO
   6. RATIBA MITIHANI
   7. ALAMA
   8. MATOKEO DARASA
   9. MATOKEO MWANAFUNZI
   10. PDF REPORTS

   BACKEND: GOOGLE APPS SCRIPT
   doGet / doPost - TO BE CONNECTED
==================================== */

(function () {
  "use strict";

 /* ==================================
     1. CONFIGURATION
  =================================== */

  const CONFIG = {
    SERVICE: "ELIMU",
    MODULE: "TUITION",
    API_URL: window.TAALUMA_API_URL || "",
    ACCOUNT_ID: "",
    VERSION: "2.0"
  };

  let workspace = null;
  let currentPage = "HOME";

  /* =================================
     2. DATA STATE
     Hizi ni data za muda za majaribio.
  Baadaye zitasomwa moja kwa moja Sheets.
  =================================== */
  const DB = {
  madarasa: [],
  masomo: [],
  masomoDarasa: [],
  mitihani: [],
  majukumu: [],
  ratibaMasomo: [],
  ratibaMitihani: [],
  alama: [],
  wanafunzi: []
};

  const user = () => window.currentUser || {};

  function accountId() {
    const u = user();

    return String(
      u.accountId ||
      u.ACCOUNT_ID ||
      u.account_id ||
      ""
    );
  }

  function accountName() {
    const u = user();

    return (
      u.JINA_LA_ACCOUNT ||
      u.jinaLaAccount ||
      u.accountName ||
      u.ACCOUNT_NAME ||
      ""
    );
  }

  function currentUsername() {
    const u = user();

    return (
      u.JINA ||
      u.jina ||
      u.fullName ||
      u.username ||
      "Mtumiaji"
    );
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(
      /[&<>"']/g,
      char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      })[char]
    );
  }

  function uid() {
    return (
      "TAL-" +
      Date.now() +
      "-" +
      Math.random().toString(36).slice(2, 7)
    );
  }

 /* ===================================
     3. API CONNECTION
  Tutaunganisha na doGet/doPost baadaye.
  =================================== */
  async function taalumaAPI(action, payload = {}) {

    if (!CONFIG.API_URL) {
      return {
        success: false,
        offline: true,
        message: "API bado haijaunganishwa."
      };
    }

    try {

      const response = await fetch(CONFIG.API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify({
          action,
          accountId: accountId(),
          serviceId: CONFIG.SERVICE,
          moduleId: CONFIG.MODULE,
          payload
        })
      });

      if (!response.ok) {
        throw new Error("API connection failed");
      }

      const result = await response.json();

      return result;

    } catch (error) {

      console.error("TAALUMA API:", error);

      return {
        success: false,
        message: "Imeshindikana kuwasiliana na server."
      };
    }
  }

  /*  
Kwa sasa data zinatunzwa kwenye DB ya muda
    ili tuweze kujaribu interface.

    Baadaye tutatumia Google Sheets.
  */

  async function saveRecord(type, data) {

    const payload = {
      ID: uid(),
      ACCOUNT_ID: accountId(),
      ...data,
      TAREHE: new Date().toISOString()
    };

    if (CONFIG.API_URL) {

      const result = await taalumaAPI(
        "saveTaaluma" + type,
        payload
      );

      if (!result.success) {
        alert(result.message || "Imeshindikana kuhifadhi.");
        return false;
      }

    } else {

      const key = {
  DARASA: "madarasa",
  SOMO: "masomo",
  SOMO_DARASA: "masomoDarasa",
  MTIHANI: "mitihani",
  JUKUMU: "majukumu",
  RATIBA_MASOMO: "ratibaMasomo",
  RATIBA_MITIHANI: "ratibaMitihani",
  ALAMA: "alama"
}[type];

      if (key && DB[key]) {
        DB[key].push(payload);
      }

    }

    return true;
  }

  /* =================================
     4. MAIN PAGE
  ================================== */
  function renderTaalumaPage(container) {
  if (!container) return;

  workspace = container;
  currentPage = "HOME";

  injectStyles();

  workspace.innerHTML = `
    <section class="taaluma-container">

      <div class="card-actions">

        ${createCard(
          "RATIBA YA MASOMO",
          "Ona ratiba kamili ya masomo",
          "RATIBA_MASOMO"
        )}

        ${createCard(
          "RATIBA YA MITIHANI",
          "Ona ratiba kamili ya mitihani",
          "RATIBA_MITIHANI"
        )}

        ${createCard(
          "SAJILI DSM",
          "Darasa, somo, mtihani na majukumu",
          "SAJILI_DSM"
        )}

        ${createCard(
          "WEKA RATIBA",
          "Ratiba za masomo na mitihani",
          "WEKA_RATIBA"
        )}

        ${createCard(
          "WEKA ALAMA",
          "Ingiza alama za wanafunzi",
          "ALAMA"
        )}

        ${createCard(
          "MATOKEO DARASA",
          "Matokeo ya darasa",
          "MATOKEO_DARASA"
        )}

        ${createCard(
          "MATOKEO MWANAFUNZI",
          "Matokeo ya mwanafunzi",
          "MATOKEO_MWANAFUNZI"
        )}

      </div>

      <div id="taalumaWorkspace"></div>

    </section>
  `;
}

  function createCard(title, description, action) {

    return `
      <button
        type="button"
        class="taaluma-card"
        onclick="taalumaOpen('${action}')">

        <span class="taaluma-card-title">
          ${title}
        </span>

        <small class="taaluma-card-description">
          ${description}
        </small>

      </button>
    `;
  }

  /* ==================================
     5. PAGE NAVIGATION
  =================================== */
  function taalumaOpen(page) {

  currentPage = page;

  const area = document.getElementById(
    "taalumaWorkspace"
  );

  const cards = workspace?.querySelector(
    ".card-actions"
  );

  if (!area) return;

  if (cards) {
    cards.style.display = "none";
  }

  const pages = {

    SAJILI_DSM: formSajiliDSM,

    DARASA: formDarasa,

    MASOMO: formMasomo,

    "MASOMO/MITIHANI": formMasomo,

    MAJUKUMU: formMajukumu,

    WEKA_RATIBA: formWekaRatiba,

    RATIBA_MASOMO: () => viewRatiba("MASOMO"),

    RATIBA_MITIHANI: () => viewRatiba("MITIHANI"),

    ALAMA: formAlama,

    MATOKEO_DARASA: resultsDarasa,

    MATOKEO_MWANAFUNZI: resultsMwanafunzi

  };

  if (pages[page]) {

    area.innerHTML = pages[page]();

    loadPageData(page);

  }

  area.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

  function pageHeader(title) {
    return `
      <div class="taaluma-page-header">

        <h3>${escapeHTML(title)}</h3>

        <button
          type="button"
          onclick="taalumaBack()">
          ← RUDI
        </button>
      </div>
    `;
  }

  function taalumaBack() {
  const area = document.getElementById(
    "taalumaWorkspace"
  );
  const cards = workspace?.querySelector(
    ".card-actions"
  );

  // FUTA UKURASA ULIOFUNGULIWA
  if (area) {
    area.innerHTML = "";
  }

  // ONESHA CARD ZOTE TENA
  if (cards) {
    cards.style.display = "grid";
  }
  currentPage = "HOME";
}
/* =================================
   SAJILI DSM
================================= */
function formSajiliDSM() {

  const mwaka = new Date().getFullYear();

  return `
    ${pageHeader("SAJILI DRS/SOMO/MTIHANI/MAJUKUM")}

    <div class="taaluma-form">

      <div class="tal-top-filters">

        <select id="talDSMYear">
          ${createYearOptions(mwaka)}
        </select>

        <select id="talDSMClass">
          <option value="">DRS</option>
        </select>

        <select id="talDSMType"
          onchange="taalumaDSMOpenForm()">

          <option value="">CHAGUA</option>
          <option value="DARASA">DARASA</option>
          <option value="SOMO">SOMO</option>
          <option value="MTIHANI">MTIHANI</option>
          <option value="MAJUKUMU">MAJUKUMU</option>

        </select>

      </div>

      <div id="talDSMFormArea"></div>

    </div>
  `;
}

function createYearOptions(selectedYear) {

  let html = "";

  for (
    let year = selectedYear - 2;
    year <= selectedYear + 2;
    year++
  ) {

    html += `
      <option value="${year}"
        ${year === selectedYear ? "selected" : ""}>
        ${year}
      </option>
    `;
  }

  return html;
}

function taalumaDSMOpenForm() {

  const type = document.getElementById(
    "talDSMType"
  ).value;

  const area = document.getElementById(
    "talDSMFormArea"
  );

  if (!area) return;

  area.innerHTML = "";

  if (type === "DARASA") {
    area.innerHTML = formDarasa();
  }

  if (type === "SOMO" || type === "MTIHANI") {
    area.innerHTML = formMasomo();

    loadPageData("MASOMO");
  }

  if (type === "MAJUKUMU") {
    area.innerHTML = formMajukumu();

    loadPageData("MAJUKUMU");
  }
}

  /* ==================================
     6. SAJILI DARASA
  =================================== */
  function formDarasa() {
    return `
      ${pageHeader("SAJILI DARASA")}

      <div class="taaluma-form">

        <label>JINA LA DARASA</label>

        <input
          id="talDarasa"
          type="text"
          placeholder="Mfano: DARASA LA I">

        <label>MAELEZO</label>

        <textarea
          id="talDarasaMaelezo">
        </textarea>

        <button
          onclick="taalumaSaveDarasa()">
          HIFADHI DARASA
        </button>

        <div id="talDarasaList"></div>

      </div>
    `;
  }

  async function taalumaSaveDarasa() {
    const jina = document.getElementById(
      "talDarasa"
    ).value.trim();

    const maelezo = document.getElementById(
      "talDarasaMaelezo"
    ).value.trim();

    if (!jina) {
      alert("Weka jina la darasa.");
      return;
    }

    const ok = await saveRecord("DARASA", {
      JINA_LA_DARASA: jina,
      MAELEZO: maelezo
    });

    if (ok) {

      alert("Darasa limehifadhiwa.");

      taalumaOpen("DARASA");
    }
  }

 /* ==============================
   7. SAJILI MASOMO / MITIHANI
================================= */
function formMasomo() {

  const mwaka = new Date().getFullYear();

  const years = [];

  for (let y = mwaka - 2; y <= mwaka + 2; y++) {
    years.push(`
      <option value="${y}" ${y === mwaka ? "selected" : ""}>
        ${y}
      </option>
    `);
  }

  return `
    ${pageHeader("SAJILI MASOMO / MITIHANI")}

    <div class="taaluma-form">

      <div class="taaluma-filter-grid">

        <label>
          MWAKA
          <select id="talSajiliMwaka">
            ${years.join("")}
          </select>
        </label>

        <label>
          DRS
          <select id="talSajiliDarasa">
            <option value="">CHAGUA DARASA</option>
          </select>
        </label>

        <label>
          CHAGUA
          <select id="talSajiliAina"
            onchange="taalumaShowSajiliForm()">

            <option value="">CHAGUA</option>
            <option value="MASOMO">MASOMO</option>
            <option value="MTIHANI">MTIHANI</option>

          </select>
        </label>

      </div>

      <div id="talSajiliFormArea"></div>

    </div>
  `;
}


/* ====================================
   KUONYESHA FOMU
===================================== */
function taalumaShowSajiliForm() {

  const aina = document.getElementById(
    "talSajiliAina"
  ).value;

  const area = document.getElementById(
    "talSajiliFormArea"
  );

  if (!aina) {
    area.innerHTML = "";
    return;
  }

  if (aina === "MASOMO") {

    area.innerHTML = `

      <div class="tal-sajili-box">

        <div class="tal-sajili-title">
          <strong>SAJILI MASOMO</strong>

          <button type="button"
            onclick="taalumaCloseSajiliForm()">
            X
          </button>
        </div>

        <div id="talSomoRows">

          ${taalumaSubjectRow(0)}

        </div>

        <button type="button"
          class="tal-add-button"
          onclick="taalumaAddSubject()">
          + ONGEZA SOMO
        </button>

        <label>MAELEZO</label>

        <textarea id="talSomoMaelezo"></textarea>

        <button type="button"
          onclick="taalumaSaveSubjects()">
          HIFADHI
        </button>

      </div>
    `;

  }

  if (aina === "MTIHANI") {

    area.innerHTML = `

      <div class="tal-sajili-box">

        <div class="tal-sajili-title">
          <strong>SAJILI MITIHANI</strong>

          <button type="button"
            onclick="taalumaCloseSajiliForm()">
            X
          </button>
        </div>

        <div id="talMtihaniRows">

          ${taalumaExamRow(0)}

        </div>

        <button type="button"
          class="tal-add-button"
          onclick="taalumaAddExam()">
          + ONGEZA MTIHANI
        </button>

        <label>AINA YA MTIHANI</label>

        <select id="talAinaMtihani">

    <option value="">CHAGUA AINA</option>
          <option>KILA WIKI</option>
         <option>KILA MWEZI</option>
          <option>ROBO MUHULA</option>
          <option>NUSU MUHULA</option>
         <option>MWISHO WA MWAKA</option>
          <option>KUJIPIMA</option>
          <option>MOCK</option>
          <option>TAIFA</option>

        </select>

        <label>MUHULA</label>

        <select id="talMuhula">

          <option value="">CHAGUA MUHULA</option>
          <option>MUHULA I</option>
          <option>MUHULA II</option>
     
        </select>

        <label>TAREHE YA MWANZO</label>
        <input type="date" id="talMtihaniMwanzo">

        <label>TAREHE YA MWISHO</label>
        <input type="date" id="talMtihaniMwisho">

        <label>MAELEZO</label>
        <textarea id="talMtihaniMaelezo"></textarea>

        <button type="button"
          onclick="taalumaSaveExams()">
          HIFADHI
        </button>

      </div>
    `;
  }
}


/* =====================================
   ROW YA SOMO
===================================== */
function taalumaSubjectRow(index) {
  return `
    <div class="tal-input-row">

      <label>JINA LA SOMO ${index + 1}</label>

      <input
        type="text"
        class="tal-subject-name"
        placeholder="Mfano: HISABATI">

    </div>
  `;
}


/* =====================================
   ROW YA MTIHANI
==================================== */
function taalumaExamRow(index) {

  return `
    <div class="tal-input-row">

      <label>JINA LA MTIHANI ${index + 1}</label>

      <input
        type="text"
        class="tal-exam-name"
        placeholder="Jina la mtihani">

    </div>
  `;
}


/* ===================================
   KUONGEZA SOMO
==================================== */
function taalumaAddSubject() {

  const area = document.getElementById(
    "talSomoRows"
  );

  const index = area.querySelectorAll(
    ".tal-subject-name"
  ).length;

  area.insertAdjacentHTML(
    "beforeend",
    taalumaSubjectRow(index)
  );
}


/* ==================================
   KUONGEZA MTIHANI
==================================== */
function taalumaAddExam() {

  const area = document.getElementById(
    "talMtihaniRows"
  );

  const index = area.querySelectorAll(
    ".tal-exam-name"
  ).length;

  area.insertAdjacentHTML(
    "beforeend",
    taalumaExamRow(index)
  );
}


/* ===================================
   KUFUNGA FOMU
=================================== */
function taalumaCloseSajiliForm() {
  document.getElementById(
    "talSajiliFormArea"
  ).innerHTML = "";

  document.getElementById(
    "talSajiliAina"
  ).value = "";
}


/* ====================================
   KUHIFADHI MASOMO
===================================== */
async function taalumaSaveSubjects() {
  const mwaka = document.getElementById(
    "talSajiliMwaka"
  ).value;

  const darasa = document.getElementById(
    "talSajiliDarasa"
  ).value;

  const maelezo = document.getElementById(
    "talSomoMaelezo"
  ).value.trim();

  const inputs = [
    ...document.querySelectorAll(".tal-subject-name")
  ];

  const majina = inputs
    .map(input => input.value.trim())
    .filter(Boolean);

  if (!mwaka || !darasa) {
    alert("Chagua mwaka na darasa.");
    return;
  }

  if (!majina.length) {
    alert("Ingiza angalau jina moja la somo.");
    return;
  }

  const zilizopo = DB.masomo.filter(item =>
    String(item.ID_DARASA || "") === String(darasa)
  );

  for (const jina of majina) {

    const duplicate = DB.masomo.some(item =>
      String(item.JINA_LA_SOMO || "").toUpperCase() ===
        jina.toUpperCase() &&
      String(item.ACCOUNT_ID || "") === accountId() &&
      DB.masomoDarasa.some(link =>
        String(link.ID_SOMO) === String(item.ID_SOMO) &&
        String(link.ID_DARASA) === String(darasa)
      )
    );

    if (duplicate) {
      alert("Somo " + jina + " tayari limesajiliwa kwenye darasa hili.");
      return;
    }
  }

  for (const jina of majina) {

    const idSomo = uid();

    const okSomo = await saveRecord("SOMO", {

      ID_SOMO: idSomo,

      ACCOUNT_ID: accountId(),

      KIPENGELE: CONFIG.MODULE,

      DARASA: darasa,

      JINA_LA_SOMO: jina,

      HALI: "ACTIVE",

      MAELEZO: maelezo

    });

    if (!okSomo) return;

    const okLink = await saveRecord("SOMO_DARASA", {

      ID_DARASA: darasa,

      ID_SOMO: idSomo,

      HUDUMA: CONFIG.SERVICE,

      KIPENGELE: CONFIG.MODULE,

      HALI: "ACTIVE",

      MAELEZO: maelezo

    });

    if (!okLink) return;
  }

  alert("Masomo yamesajiliwa.");

  taalumaOpen("MASOMO");
}


/* ==================================
   KUHIFADHI MITIHANI
==================================== */
async function taalumaSaveExams() {
  const mwaka = document.getElementById(
    "talSajiliMwaka"
  ).value;

  const darasa = document.getElementById(
    "talSajiliDarasa"
  ).value;

  const aina = document.getElementById(
    "talAinaMtihani"
  ).value;

  const muhula = document.getElementById(
    "talMuhula"
  ).value;

  const mwanzo = document.getElementById(
    "talMtihaniMwanzo"
  ).value;

  const mwisho = document.getElementById(
    "talMtihaniMwisho"
  ).value;

  const maelezo = document.getElementById(
    "talMtihaniMaelezo"
  ).value.trim();

  const inputs = [
    ...document.querySelectorAll(".tal-exam-name")
  ];

  const majina = inputs
    .map(input => input.value.trim())
    .filter(Boolean);

  if (!mwaka || !darasa) {
    alert("Chagua mwaka na darasa.");
    return;
  }

  if (!majina.length || !aina || !muhula || !mwanzo || !mwisho) {
    alert("Jaza taarifa zote za mtihani.");
    return;
  }

  if (mwanzo > mwisho) {
    alert("Tarehe ya mwisho haiwezi kuwa kabla ya tarehe ya mwanzo.");
    return;
  }

  for (const jina of majina) {

    const ok = await saveRecord("MTIHANI", {

      ID_MTIHANI: uid(),

      ACCOUNT_ID: accountId(),

      HUDUMA: CONFIG.SERVICE,

      KIPENGELE: CONFIG.MODULE,

      MWAKA_WA_MASOMO: mwaka,

      ID_DARASA: darasa,

      JINA_LA_MTIHANI: jina,

      AINA_YA_MTIHANI: aina,

      MUHULA: muhula,

      TAREHE_YA_MWANZO: mwanzo,

      TAREHE_YA_MWISHO: mwisho,

      HALI: "ACTIVE",

      MAELEZO: maelezo,

      MSajili: currentUsername()

    });

    if (!ok) return;
  }

  alert("Mitihani imesajiliwa.");

  taalumaOpen("MASOMO");
}

  /* =================================
     8. SAJILI MAJUKUMU
  ================================== */
  function formMajukumu() {
    return `
      ${pageHeader("SAJILI MAJUKUMU")}
      <div class="taaluma-form">

        <label>JINA LA MWALIMU</label>

        <input
          id="talMwalimu"
          type="text"
          placeholder="Jina la mwalimu">

        <label>NA. USAJILI</label>

        <input
          id="talMwalimuId"
          type="text">

        <label>DARASA</label>

        <select id="talJukumuDarasa">
          <option value="">CHAGUA DARASA</option>
        </select>

        <label>SOMO</label>

        <select id="talJukumuSomo">
          <option value="">CHAGUA SOMO</option>
        </select>

        <label>AINA YA JUKUMU</label>

        <select id="talAinaJukumu">

          <option value="">CHAGUA</option>

          <option>MWALIMU WA SOMO</option>

          <option>MWALIMU WA DARASA</option>

          <option>MSIMAMIZI WA MTIHANI</option>

          <option>JUKUMU JINGINE</option>

        </select>

        <button
          onclick="taalumaSaveJukumu()">
          HIFADHI
        </button>

      </div>
    `;
  }

  async function taalumaSaveJukumu() {
    const jina = document.getElementById(
      "talMwalimu"
    ).value.trim();

    const darasa = document.getElementById(
      "talJukumuDarasa"
    ).value;

    const somo = document.getElementById(
      "talJukumuSomo"
    ).value;

    const aina = document.getElementById(
      "talAinaJukumu"
    ).value;

    if (!jina || !aina) {
      alert("Jaza jina na aina ya jukumu.");
      return;
    }

    const ok = await saveRecord("JUKUMU", {

      JINA_LA_MWALIMU: jina,

      REGISTRATION_NO:
        document.getElementById("talMwalimuId").value,

      DARASA_ID: darasa,

      SOMO_ID: somo,

      AINA_YA_JUKUMU: aina

    });

    if (ok) {

      alert("Jukumu limehifadhiwa.");

      taalumaOpen("MAJUKUMU");
    }
  }
/* =================================
   WEKA RATIBA
================================= */
function formWekaRatiba() {

  return `
    ${pageHeader("WEKA RATIBA YA MASOMO/MTIHANI")}

    <div class="taaluma-form">

      <div class="tal-top-filters">

        <select id="talWekaYear">
          ${createYearOptions(new Date().getFullYear())}
        </select>

        <select id="talWekaClass">
          <option value="">DRS</option>
        </select>

        <select id="talWekaType"
          onchange="taalumaOpenWekaRatibaForm()">

          <option value="">CHAGUA</option>
          <option value="MASOMO">MASOMO</option>
          <option value="MITIHANI">MITIHANI</option>

        </select>

      </div>

      <div id="talWekaRatibaArea"></div>

    </div>
  `;
}

function taalumaOpenWekaRatibaForm() {

  const type = document.getElementById(
    "talWekaType"
  ).value;

  const area = document.getElementById(
    "talWekaRatibaArea"
  );

  if (!area) return;

  area.innerHTML = "";

  if (!type) return;

  const mwaka = document.getElementById(
    "talWekaYear"
  ).value;

  const darasa = document.getElementById(
    "talWekaClass"
  ).value;

  if (!darasa) {
    alert("Chagua darasa kwanza.");
    document.getElementById("talWekaType").value = "";
    return;
  }

  area.innerHTML = `
    <div class="tal-sajili-box">

      <h4>
        RATIBA YA ${type} -
        ${escapeHTML(getClassName(darasa))}
      </h4>

      <div style="overflow-x:auto">

        <table class="taaluma-table">

          <thead>
            <tr>
              <th>SIKU</th>
              <th>SOMO</th>
              <th>KUANZA</th>
              <th>MWISHO</th>
              <th></th>
            </tr>
          </thead>

          <tbody id="talRatibaRows">

            ${taalumaRatibaRow(type)}

          </tbody>

        </table>

      </div>

      <button type="button"
        class="tal-add-button"
        onclick="taalumaAddRatibaRow()">
        + ONGEZA ROW
      </button>

      <button type="button"
        onclick="taalumaSaveRatibaRows()">
        HIFADHI
      </button>

    </div>
  `;
  
  taalumaLoadRatibaSubjects(darasa);
}

function taalumaRatibaRow(type) {

  const id = uid();

  return `
    <tr data-ratiba-row="${id}">

      <td>
        <select class="tal-row-day">
          <option value="">SIKU</option>
          <option>JUMATATU</option>
          <option>JUMANNE</option>
          <option>JUMATANO</option>
          <option>ALHAMISI</option>
          <option>IJUMAA</option>
          <option>JUMAMOSI</option>
        </select>
      </td>

      <td>
        <select class="tal-row-subject">
          <option value="">SOMO</option>
        </select>
      </td>

      <td>
        <input type="time"
          class="tal-row-start">
      </td>

      <td>
        <input type="time"
          class="tal-row-end">
      </td>

      <td>
        <button type="button"
          onclick="this.closest('tr').remove()">
          X
        </button>
      </td>

    </tr>
  `;
}

function taalumaAddRatibaRow() {

  const type = document.getElementById(
    "talWekaType"
  ).value;

  const tbody = document.getElementById(
    "talRatibaRows"
  );

  if (!tbody) return;

  tbody.insertAdjacentHTML(
    "beforeend",
    taalumaRatibaRow(type)
  );

  const darasa = document.getElementById(
    "talWekaClass"
  ).value;

  taalumaLoadRatibaSubjects(darasa);
}

function taalumaLoadRatibaSubjects(darasa) {

  document.querySelectorAll(
    ".tal-row-subject"
  ).forEach(select => {

    select.innerHTML = `
      <option value="">CHAGUA SOMO</option>
    `;

    if (!darasa) return;

    // Tafuta masomo yaliyounganishwa na darasa
    const linkedSubjects = DB.masomoDarasa.filter(item => {

      return String(
        item.ID_DARASA || item.DARASA_ID || item.DARASA || ""
      ) === String(darasa);

    });

    // Chukua ID za masomo husika
    const subjectIds = linkedSubjects.map(item =>
      String(item.ID_SOMO || item.SOMO_ID || "")
    );

    // Tafuta majina ya masomo
    const subjects = DB.masomo.filter(item => {

      const id = String(item.ID_SOMO || item.ID || "");

      return subjectIds.includes(id);

    });

    subjects.forEach(item => {

      const option = document.createElement("option");

      option.value = item.ID_SOMO || item.ID;

      option.textContent = item.JINA_LA_SOMO || "";

      select.appendChild(option);

    });

  });
}
async function taalumaSaveRatibaRows() {
  const mwaka = document.getElementById(
    "talWekaYear"
  ).value;

  const darasa = document.getElementById(
    "talWekaClass"
  ).value;

  const type = document.getElementById(
    "talWekaType"
  ).value;

  const rows = [
    ...document.querySelectorAll(
      "#talRatibaRows tr"
    )
  ];

  if (!mwaka || !darasa || !type || !rows.length) {
    alert("Kamilisha uchaguzi wa mwaka, darasa na aina ya ratiba.");
    return;
  }

  const records = [];

  for (const row of rows) {

    const siku = row.querySelector(
      ".tal-row-day"
    ).value;

    const somo = row.querySelector(
      ".tal-row-subject"
    ).value;

    const mwanzo = row.querySelector(
      ".tal-row-start"
    ).value;

    const mwisho = row.querySelector(
      ".tal-row-end"
    ).value;

    if (!siku || !somo || !mwanzo || !mwisho) {
      alert("Jaza taarifa zote kwenye kila row.");
      return;
    }

    if (mwanzo >= mwisho) {
      alert("Muda wa mwisho lazima uwe baada ya muda wa kuanza.");
      return;
    }

    records.push({
      MWAKA: mwaka,
      ID_DARASA: darasa,
      ID_SOMO: somo,
      SIKU: siku,
      MWANZO: mwanzo,
      MWISHO: mwisho
    });
  }

  const recordType = type === "MASOMO"
    ? "RATIBA_MASOMO"
    : "RATIBA_MITIHANI";

  for (const record of records) {

    const ok = await saveRecord(recordType, record);

    if (!ok) return;
  }

  alert("Ratiba imehifadhiwa kikamilifu.");

  taalumaOpen("WEKA_RATIBA");
}

  /* =================================
   9. RATIBA ZA MASOMO
=================================== */
function formRatibaMasomo() {
  return `
    ${pageHeader("WEKA RATIBA YA MASOMO")}

    <div class="taaluma-form">

      <label>DARASA</label>
      <select id="talRatibaDarasa">
        <option value="">CHAGUA DARASA</option>
      </select>

      <label>MKONDO</label>
      <input
        id="talRatibaMkondo"
        type="text"
        placeholder="INGIZA MKONDO">

      <label>SOMO</label>
      <select id="talRatibaSomo">
        <option value="">CHAGUA SOMO</option>
      </select>

      <label>SIKU</label>
      <select id="talRatibaSiku">
        <option value="">CHAGUA SIKU</option>
        <option>JUMATATU</option>
        <option>JUMANNE</option>
        <option>JUMATANO</option>
        <option>ALHAMISI</option>
        <option>IJUMAA</option>
        <option>JUMAMOSI</option>
      </select>

      <label>MWALIMU</label>
      <input
        id="talRatibaMwalimu"
        type="text"
        placeholder="JINA LA MWALIMU">

      <label>MWANZO</label>
      <input
        id="talRatibaMwanzo"
        type="time">

      <label>MWISHO</label>
      <input
        id="talRatibaMwisho"
        type="time">

      <label>HALI</label>
      <select id="talRatibaHali">
        <option value="HAIJAANZA">HAIJAANZA</option>
        <option value="INAENDELEA">INAENDELEA</option>
        <option value="IMESITISHWA">IMESITISHWA</option>
      </select>

      <label>MAELEZO</label>
      <textarea
        id="talRatibaMaelezo"
        placeholder="MAELEZO YA ZIADA"></textarea>

      <button onclick="taalumaSaveRatibaMasomo()">
        HIFADHI
      </button>

    </div>
  `;
}

async function taalumaSaveRatibaMasomo() {

  const darasaSelect = document.getElementById(
    "talRatibaDarasa"
  );

  const somoSelect = document.getElementById(
    "talRatibaSomo"
  );

  const darasa = darasaSelect.value
    ? darasaSelect.options[darasaSelect.selectedIndex].text
    : "";

  const somo = somoSelect.value
    ? somoSelect.options[somoSelect.selectedIndex].text
    : "";

  const mkondo = document.getElementById(
    "talRatibaMkondo"
  ).value.trim();

  const siku = document.getElementById(
    "talRatibaSiku"
  ).value;

  const mwalimu = document.getElementById(
    "talRatibaMwalimu"
  ).value.trim();

  const mwanzo = document.getElementById(
    "talRatibaMwanzo"
  ).value;

  const mwisho = document.getElementById(
    "talRatibaMwisho"
  ).value;

  const hali = document.getElementById(
    "talRatibaHali"
  ).value;

  const maelezo = document.getElementById(
    "talRatibaMaelezo"
  ).value.trim();

  if (
    !darasa ||
    !mkondo ||
    !somo ||
    !siku ||
    !mwalimu ||
    !mwanzo ||
    !mwisho
  ) {
    alert("Jaza taarifa zote muhimu.");
    return;
  }

  if (mwanzo >= mwisho) {
    alert("Muda wa kumaliza lazima uwe baada ya muda wa kuanza.");
    return;
  }

  const idRatiba =
    "RAT-" + Date.now();

  const ok = await saveRecord("RATIBA_MASOMO", {

    KIPENGELE: CONFIG.MODULE,

    ID_RATIBA: idRatiba,

    DARASA: darasa,

    MKONDO: mkondo,

    SOMO: somo,

    MWALIMU: mwalimu,

    SIKU: siku,

    MWANZO: mwanzo,

    MWISHO: mwisho,

    HALI: hali,

    MAELEZO: maelezo

  });

  if (ok) {
    alert("Ratiba imehifadhiwa.");
    taalumaOpen("WEKA_RATIBA_MASOMO");
  }
}

  /* =============================
     10. RATIBA ZA MITIHANI
  ================================ */
  function formRatibaMitihani() {
    return `
      ${pageHeader("WEKA RATIBA YA MITIHANI")}

      <div class="taaluma-form">

        <label>JINA LA MTIHANI</label>

        <input
          id="talMtihani"
          type="text">

        <label>MWAKA</label>

        <input
          id="talMtihaniMwaka"
          type="number"
          value="${new Date().getFullYear()}">

        <label>DARASA</label>

        <select id="talMtihaniDarasa">
          <option value="">CHAGUA DARASA</option>
        </select>

        <label>SOMO</label>

        <select id="talMtihaniSomo">
          <option value="">CHAGUA SOMO</option>
        </select>

        <label>TAREHE</label>

        <input
          id="talMtihaniTarehe"
          type="date">

        <label>MUDA WA KUANZA</label>

        <input
          id="talMtihaniMwanzo"
          type="time">

        <label>MUDA WA KUMALIZA</label>

        <input
          id="talMtihaniMwisho"
          type="time">

        <button
          onclick="taalumaSaveRatibaMitihani()">
          HIFADHI
        </button>

      </div>
    `;
  }

  async function taalumaSaveRatibaMitihani() {

    const jina = document.getElementById(
      "talMtihani"
    ).value.trim();

    const darasa = document.getElementById(
      "talMtihaniDarasa"
    ).value;

    const somo = document.getElementById(
      "talMtihaniSomo"
    ).value;

    const tarehe = document.getElementById(
      "talMtihaniTarehe"
    ).value;

    const mwanzo = document.getElementById(
      "talMtihaniMwanzo"
    ).value;

    const mwisho = document.getElementById(
      "talMtihaniMwisho"
    ).value;

    if (!jina || !darasa || !somo || !tarehe) {
      alert("Jaza taarifa za mtihani.");
      return;
    }

    if (mwanzo && mwisho && mwanzo >= mwisho) {
      alert("Muda wa kumaliza si sahihi.");
      return;
    }

    const ok = await saveRecord("RATIBA_MITIHANI", {

      JINA_LA_MTihANI: jina,

      MWAKA: document.getElementById(
        "talMtihaniMwaka"
      ).value,

      DARASA_ID: darasa,

      SOMO_ID: somo,

      TAREHE: tarehe,

      MUDA_KUANZA: mwanzo,

      MUDA_KUMALIZA: mwisho

    });

    if (ok) {

      alert("Ratiba ya mtihani imehifadhiwa.");

      taalumaOpen("WEKA_RATIBA_MITIHANI");
    }
  }

  /* =================================
   11. WEKA ALAMA
================================== */
function formAlama() {
  return `
    ${pageHeader("WEKA ALAMA")}

    <div class="taaluma-form">

      <div class="taaluma-filter-grid">

  <select id="talAlamaMwaka"
    onchange="taalumaLoadAlamaStudents()">
    <option value="">MWAKA</option>
  </select>

  <select id="talAlamaDarasa"
    onchange="taalumaLoadAlamaStudents()">
    <option value="">DARASA</option>
  </select>

  <select id="talAlamaMtihani"
    onchange="taalumaLoadAlamaStudents()">
    <option value="">MTIHANI</option>
  </select>

  <select id="talAlamaSomo"
    onchange="taalumaLoadAlamaStudents()">
    <option value="">SOMO</option>
  </select>

</div>

      <div id="talAlamaStudentArea">

        <div style="overflow-x:auto">

          <table class="taaluma-table">

            <thead>
              <tr>
                <th>NA. USAJILI</th>
                <th>JINA</th>
                <th>ALAMA</th>
                <th>DARAJA</th>
              </tr>
            </thead>

            <tbody id="talAlamaStudentRows">

              <tr>
                <td colspan="4">
                  CHAGUA MWAKA, DRS, MTIHANI NA SOMO
                </td>
              </tr>

            </tbody>

          </table>

        </div>

        <button
          type="button"
          onclick="taalumaSaveAlama()">

          HIFADHI

        </button>

      </div>

    </div>
  `;
}


/* =================================
   KUPATA WANAFUNZI
=================================== */
function taalumaLoadAlamaStudents() {

  const mwaka = document.getElementById(
    "talAlamaMwaka"
  ).value;

  const darasa = document.getElementById(
    "talAlamaDarasa"
  ).value;

  const mtihani = document.getElementById(
    "talAlamaMtihani"
  ).value;

  const somo = document.getElementById(
    "talAlamaSomo"
  ).value;

  const tbody = document.getElementById(
    "talAlamaStudentRows"
  );

  if (!tbody) return;

  if (!mwaka || !darasa || !mtihani || !somo) {

    tbody.innerHTML = `
      <tr>
        <td colspan="4">
          CHAGUA MWAKA, DRS, MTIHANI NA SOMO.
        </td>
      </tr>
    `;

    return;
  }


  // PATA JINA LA DARASA
  const classItem = DB.madarasa.find(item =>
    String(item.ID_DARASA || item.ID) === String(darasa)
  );

  const className = classItem
    ? String(classItem.JINA_LA_DARASA || "")
    : "";


  // CHUJA WANAFUNZI
  const wanafunzi = (DB.wanafunzi || []).filter(student => {

    const studentYear = String(
      student.MWAKA_WA_MASOMO ||
      student.MWAKA ||
      ""
    );

    const studentClass = String(
      student.DARASA_ID ||
      student.ID_DARASA ||
      student.DARASA ||
      ""
    );

    const status = String(
      student.HALI || "ACTIVE"
    ).trim().toUpperCase();

    const classMatches =
      studentClass === String(darasa) ||
      studentClass === className;

    return (
      studentYear === String(mwaka) &&
      classMatches &&
      status !== "INACTIVE" &&
      status !== "HAIFAI"
    );

  });


  if (!wanafunzi.length) {

    tbody.innerHTML = `
      <tr>
        <td colspan="4">
          HAKUNA WANAFUNZI WALIOPATIKANA.
        </td>
      </tr>
    `;

    return;
  }


  // ONYESHA WANAFUNZI
  tbody.innerHTML = wanafunzi.map(student => {

    const usajili =
      student.NA_USAJILI || "";

    const jina =
      student.JINA ||
      student.JINA_KAMILI ||
      [
        student.JINA_LA_KWANZA,
        student.JINA_LA_KATI,
        student.JINA_LA_MWISHO
      ].filter(Boolean).join(" ");

    return `
      <tr>

        <td>
          ${escapeHTML(usajili)}
        </td>

        <td>
          ${escapeHTML(jina)}
        </td>

        <td>

          <input
            type="number"
            class="tal-alama-input"
            data-usajili="${escapeHTML(usajili)}"
            data-jina="${escapeHTML(jina)}"
            min="0"
            max="100"
            step="0.01"
            oninput="taalumaCalculateGrade(this)"
            style="width:75px"
          >

        </td>

        <td class="tal-alama-grade">
          -
        </td>

      </tr>
    `;

  }).join("");

}


/* =================================
   KUKOKOTOA DARAJA
==================================== */
function taalumaCalculateGrade(input) {

  const mark = Number(input.value);

  const gradeCell = input.closest("tr")
    .querySelector(".tal-alama-grade");

  if (input.value === "") {

    gradeCell.textContent = "-";
    return;

  }

  if (!Number.isFinite(mark) || mark < 0 || mark > 100) {

    gradeCell.textContent = "!";

    return;

  }

  const darasa = document.getElementById(
    "talAlamaDarasa"
  ).value;

  gradeCell.textContent = getGrade(mark, darasa);

}


/* =================================
   KUPATA DARAJA KUTOKA DB.MADARAJA
==================================== */
function getGrade(mark, darasa) {

  const madaraja = (DB.madaraja || [])
    .filter(item => {

      const classId = String(
        item.DARASA || item.ID_DARASA || ""
      );

      return (
        !classId ||
        classId === String(darasa)
      );

    })
    .sort((a, b) => {

      return Number(a.ALAMA_KUANZIA) -
             Number(b.ALAMA_KUANZIA);

    });


  const found = madaraja.find(item => {

    const kuanzia = Number(item.ALAMA_KUANZIA);

    const hadi = Number(item.ALAMA_HADI);

    return (
      mark >= kuanzia &&
      mark <= hadi
    );

  });

  return found
    ? String(found.DARAJA || "-")
    : "-";
}




/* =================================
   KUHIFADHI ALAMA
==================================== */
async function taalumaSaveAlama() {

  const mwaka = document.getElementById(
    "talAlamaMwaka"
  ).value;

  const darasa = document.getElementById(
    "talAlamaDarasa"
  ).value;

  const mtihani = document.getElementById(
    "talAlamaMtihani"
  ).value;

  const somo = document.getElementById(
    "talAlamaSomo"
  ).value;

  if (!mwaka || !darasa || !mtihani || !somo) {

    alert(
      "Chagua MWAKA, DRS, MTIHANI na SOMO."
    );

    return;

  }

  const inputs = [
    ...document.querySelectorAll(".tal-alama-input")
  ];

  if (!inputs.length) {

    alert("Hakuna wanafunzi wa kuhifadhi.");
    return;

  }

  const records = [];

  // HAKIKI ALAMA ZOTE
  for (const input of inputs) {

    if (input.value === "") {

      alert(
        "Weka alama za wanafunzi wote kabla ya kuhifadhi."
      );

      input.focus();
      return;

    }

    const alama = Number(input.value);

    if (
      !Number.isFinite(alama) ||
      alama < 0 ||
      alama > 100
    ) {

      alert(
        "Alama lazima ziwe kati ya 0 na 100."
      );

      input.focus();
      return;

    }

    const daraja = getGrade(alama, darasa);

    if (daraja === "-") {

      alert(
        "Daraja halijapatikana. Kagua mpangilio wa MADARAJA."
      );

      return;

    }

    records.push({

      MWAKA_WA_MASOMO: mwaka,

      ID_DARASA: darasa,

      ID_MTIHANI: mtihani,

      ID_SOMO: somo,

      NA_USAJILI: input.dataset.usajili,

      JINA: input.dataset.jina,

      ALAMA: alama,

      DARAJA: daraja

    });

  }

  // HIFADHI RECORDS
  for (const record of records) {

    const ok = await saveRecord(
      "ALAMA",
      record
    );

    if (!ok) {

      alert(
        "Kuna tatizo kuhifadhi alama. Jaribu tena."
      );

      return;
    }

  }

  alert(
    "Alama za darasa zimehifadhiwa kikamilifu."
  );

}
 /*==================================
     12. MATOKEO YA DARASA
  ==================================== */
  function resultsDarasa() {
    return `
      ${pageHeader("MATOKEO YA DARASA")}

      <div class="taaluma-form">

        <div class="taaluma-filters">

          <select id="resDarasaMwaka">
            <option value="">MWAKA</option>
          </select>

          <select id="resDarasaDarasa">
            <option value="">DARASA</option>
          </select>

          <select id="resDarasaMtihani">
            <option value="">MTIHANI</option>
          </select>

          <select id="resDarasaSomo">
            <option value="">SOMO</option>
          </select>

        </div>

        <button onclick="taalumaGenerateClassResults()">
          ONESHA MATOKEO
        </button>

        <div id="taalumaResultArea"></div>

      </div>
    `;
  }

  function taalumaGenerateClassResults() {

    const mwaka = document.getElementById(
      "resDarasaMwaka"
    ).value;

    const darasa = document.getElementById(
      "resDarasaDarasa"
    ).value;

    const mtihani = document.getElementById(
      "resDarasaMtihani"
    ).value;

    const somo = document.getElementById(
      "resDarasaSomo"
    ).value;

    if (!mwaka || !darasa || !mtihani || !somo) {
      alert("Chagua mwaka, darasa, mtihani na somo.");
      return;
    }

    const records = DB.alama.filter(item =>
      String(item.MWAKA) === mwaka &&
      String(item.DARASA_ID) === darasa &&
      String(item.MTIHANI || item.MTIHANI) === mtihani &&
      String(item.SOMO_ID) === somo
    );

    const rows = records.map((item, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${escapeHTML(item.NA_USAJILI)}</td>
        <td>${escapeHTML(item.JINA)}</td>
        <td>${escapeHTML(item.ALAMA)}</td>
        <td>${escapeHTML(item.DARAJA)}</td>
      </tr>
    `).join("");

    const darasaName = getClassName(darasa);

    const somoName = getSubjectName(somo);

    document.getElementById(
      "taalumaResultArea"
    ).innerHTML = `

      <div id="taalumaPrintable" class="taaluma-report">

        <h2>${escapeHTML(accountName())}</h2>

        <h3>
          MATOKEO YA MTIHANI DARASA LA
          ${escapeHTML(darasaName)}
        </h3>

        <p>
          Mwaka ${escapeHTML(mwaka)}
          — Mtihani wa ${escapeHTML(mtihani)}
        </p>

        <h4>SOMO: ${escapeHTML(somoName)}</h4>

        <table>

          <thead>
            <tr>
              <th>NA.</th>
              <th>NA. USAJILI</th>
              <th>JINA LA MWANAFUNZI</th>
              <th>ALAMA</th>
              <th>DARAJA</th>
            </tr>
          </thead>

          <tbody>
            ${rows || `
              <tr>
                <td colspan="5">
                  Hakuna matokeo yaliyopatikana.
                </td>
              </tr>
            `}
          </tbody>

        </table>

        <div class="taaluma-report-footer">

          <span>
            Imetolewa na: ${escapeHTML(currentUsername())}
          </span>

          <span>
            Tarehe: ${new Date().toLocaleDateString("sw-TZ")}
          </span>

        </div>

      </div>

      <div class="taaluma-report-buttons">

        <button onclick="taalumaPrintReport()">
          PAKUA PDF
        </button>

        <button onclick="taalumaBack()">
          RUDI
        </button>

      </div>
    `;
  }

  /* ===================================
     13. MATOKEO YA MWANAFUNZI
  ==================================== */
  function resultsMwanafunzi() {

    return `
      ${pageHeader("MATOKEO YA MWANAFUNZI")}

      <div class="taaluma-form">

        <div class="taaluma-filters">

          <select id="resMwanafunziMwaka">
            <option value="">MWAKA</option>
          </select>

          <select id="resMwanafunziDarasa">
            <option value="">DARASA</option>
          </select>

          <select id="resMwanafunziJina">
            <option value="">JINA</option>
          </select>

          <select id="resMwanafunziMtihani">
            <option value="">MTIHANI</option>
          </select>

        </div>

        <button onclick="taalumaGenerateStudentResults()">
          ONESHA MATOKEO
        </button>

        <div id="taalumaStudentResultArea"></div>

      </div>
    `;
  }

  function taalumaGenerateStudentResults() {

    const mwaka = document.getElementById(
      "resMwanafunziMwaka"
    ).value;

    const darasa = document.getElementById(
      "resMwanafunziDarasa"
    ).value;

    const jina = document.getElementById(
      "resMwanafunziJina"
    ).value;

    const mtihani = document.getElementById(
      "resMwanafunziMtihani"
    ).value;

    if (!mwaka || !darasa || !jina || !mtihani) {
      alert("Chagua mwaka, darasa, jina na mtihani.");
      return;
    }

    const records = DB.alama.filter(item =>
      String(item.MWAKA) === mwaka &&
      String(item.DARASA_ID) === darasa &&
      String(item.JINA) === jina &&
      String(item.MTIHANI || item.MTIHANI) === mtihani
    );

    const student = records[0];

    const rows = records.map(item => `
      <tr>
        <td>${escapeHTML(getSubjectName(item.SOMO_ID))}</td>
        <td>${escapeHTML(item.ALAMA)}</td>
        <td>${escapeHTML(item.DARAJA)}</td>
      </tr>
    `).join("");

    document.getElementById(
      "taalumaStudentResultArea"
    ).innerHTML = `

      <div id="taalumaPrintable" class="taaluma-report">

        <h2>${escapeHTML(accountName())}</h2>

        <h3>
          MATOKEO YA MWANAFUNZI
          ${escapeHTML(jina)}
          DARASA LA ${escapeHTML(getClassName(darasa))}
        </h3>

        <p>
          Mtihani wa ${escapeHTML(mtihani)}
          — Mwaka ${escapeHTML(mwaka)}
        </p>

        <div class="taaluma-student-info">

          <strong>NA. USAJILI:</strong>
          ${escapeHTML(student?.NA_USAJILI || "")}

          <strong>JINA:</strong>
          ${escapeHTML(jina)}

        </div>

        <table>

          <thead>
            <tr>
              <th>SOMO</th>
              <th>ALAMA</th>
              <th>DARAJA</th>
            </tr>
          </thead>

          <tbody>

            ${rows || `
              <tr>
                <td colspan="3">
                  Hakuna matokeo yaliyopatikana.
                </td>
              </tr>
            `}

          </tbody>

        </table>

        <div class="taaluma-report-footer">

          <span>
            Imetolewa na: ${escapeHTML(currentUsername())}
          </span>

          <span>
            Tarehe: ${new Date().toLocaleDateString("sw-TZ")}
          </span>

        </div>

      </div>

      <div class="taaluma-report-buttons">

        <button onclick="taalumaPrintReport()">
          PAKUA PDF
        </button>

        <button onclick="taalumaBack()">
          HARIRI / RUDI
        </button>

      </div>
    `;
  }

  /* ===================================
     14. PRINT / PDF
  ================================== */
  function taalumaPrintReport() {

    const report = document.getElementById(
      "taalumaPrintable"
    );

    if (!report) return;

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert("Ruhusu kufungua ukurasa wa PDF.");
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>

      <html lang="sw">

      <head>

        <meta charset="UTF-8">

        <title>MATOKEO - DS</title>

        <style>

          @page {
            size: A4 portrait;
            margin: 12mm;
          }

          * {
            box-sizing: border-box;
          }

          body {
            font-family: Arial, sans-serif;
            color: #111;
            margin: 0;
            font-size: 11px;
          }

          .taaluma-report {
            width: 100%;
          }

          h2, h3, h4, p {
            text-align: center;
          }

          h2 {
            font-size: 18px;
          }

          h3 {
            font-size: 14px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
          }

          th, td {
            border: 1px solid #333;
            padding: 7px 5px;
            text-align: center;
            overflow-wrap: anywhere;
          }

          th {
            background: #eeeeee;
          }

          tr {
            break-inside: avoid;
          }

          .taaluma-report-footer {
            display: flex;
            justify-content: space-between;
            margin-top: 30px;
            gap: 10px;
          }

          .taaluma-student-info {
            margin: 20px 0;
            display: flex;
            justify-content: space-between;
            gap: 10px;
          }

        </style>

      </head>

      <body>

        ${report.outerHTML}

        <script>
          window.onload = function() {
            window.print();
          };
        <\/script>

      </body>

      </html>
    `);

    printWindow.document.close();
  }

  /* ===================================
     15. RATIBA VIEW
  =============================== */
  function viewRatiba(type) {

  const title = type === "MASOMO"
    ? "RATIBA YA MASOMO"
    : "RATIBA YA MITIHANI";

  return `
    ${pageHeader(title)}

    <div class="taaluma-form">

      <div class="tal-top-filters">

        <select id="viewRatibaYear"
          onchange="taalumaShowFullRatiba('${type}')">

          ${createYearOptions(new Date().getFullYear())}

        </select>

        <select id="viewRatibaClass"
          onchange="taalumaShowFullRatiba('${type}')">

          <option value="">DRS</option>

        </select>

        <select id="viewRatibaType"
          onchange="taalumaShowFullRatiba('${type}')">

          <option value="">CHAGUA</option>
          <option value="YOTE">YOTE</option>
          <option value="JUMATATU">JUMATATU</option>
          <option value="JUMANNE">JUMANNE</option>
          <option value="JUMATANO">JUMATANO</option>
          <option value="ALHAMISI">ALHAMISI</option>
          <option value="IJUMAA">IJUMAA</option>
          <option value="JUMAMOSI">JUMAMOSI</option>

        </select>

      </div>

      <div id="viewRatibaTable"></div>

    </div>
  `;
}

function taalumaShowFullRatiba(type) {

  const mwaka = document.getElementById(
    "viewRatibaYear"
  ).value;

  const darasa = document.getElementById(
    "viewRatibaClass"
  ).value;

  const siku = document.getElementById(
    "viewRatibaType"
  ).value;

  const area = document.getElementById(
    "viewRatibaTable"
  );

  const key = type === "MASOMO"
    ? "ratibaMasomo"
    : "ratibaMitihani";

  const records = (DB[key] || []).filter(item => {

    return (
      String(item.MWAKA || item.MWAKA_WA_MASOMO || "") === String(mwaka) &&
      String(item.ID_DARASA || item.DARASA || "") === String(darasa) &&
      (!siku || siku === "YOTE" || String(item.SIKU || "") === siku)
    );

  });

  const rows = records.map((item, index) => {

    return `
      <tr>
        <td>${index + 1}</td>
        <td>${escapeHTML(item.SIKU || "")}</td>
        <td>${escapeHTML(getSubjectName(item.ID_SOMO || item.SOMO))}</td>
        <td>${escapeHTML(item.MWANZO || "")}</td>
        <td>${escapeHTML(item.MWISHO || "")}</td>
      </tr>
    `;

  }).join("");

  area.innerHTML = `
    <div style="overflow-x:auto">

      <table class="taaluma-table">

        <thead>
          <tr>
            <th>NA.</th>
            <th>SIKU</th>
            <th>SOMO</th>
            <th>KUANZA</th>
            <th>MWISHO</th>
          </tr>
        </thead>

        <tbody>

          ${rows || `
            <tr>
              <td colspan="5">
                HAKUNA RATIBA ILIYOPATIKANA.
              </td>
            </tr>
          `}

        </tbody>

      </table>

    </div>
  `;
}
  /* ==================================
     16. DATA HELPERS
  =================================== */
  function getClassName(id) {

    const item = DB.madarasa.find(
      x => x.ID === id
    );

    return item?.JINA_LA_DARASA || id;
  }

  function getSubjectName(id) {

    const item = DB.masomo.find(
      x => x.ID === id
    );

    return item?.JINA_LA_SOMO || id;
  }

  function fillSelect(id, records, valueKey, labelKey) {

    const select = document.getElementById(id);

    if (!select) return;

    const first = select.options[0]?.outerHTML || "";

    select.innerHTML = first;

    records.forEach(item => {

      const option = document.createElement("option");

      option.value = item[valueKey];

      option.textContent = item[labelKey];

      select.appendChild(option);

    });
  }

  /* ============================
   KUPAKIA DATA ZA UKURASA
================================= */
async function loadPageData(page) {

  // 1. PAKIA DATA KUTOKA API
  if (CONFIG.API_URL) {

    const result = await taalumaAPI(
      "getTaalumaData",
      { page }
    );

    if (result.success && result.data) {

      Object.keys(DB).forEach(key => {

        if (Array.isArray(result.data[key])) {
          DB[key] = result.data[key];
        }

      });

    }

  }

  // 2. MADARASA
  fillSelect(
    "talSomoDarasa",
    DB.madarasa,
    "ID_DARASA",
    "JINA_LA_DARASA"
  );

  fillSelect(
    "talJukumuDarasa",
    DB.madarasa,
    "ID_DARASA",
    "JINA_LA_DARASA"
  );

  fillSelect(
    "talRatibaDarasa",
    DB.madarasa,
    "ID_DARASA",
    "JINA_LA_DARASA"
  );

fillSelect(
  "talWekaClass",
  DB.madarasa,
  "ID_DARASA",
  "JINA_LA_DARASA"
);
  fillSelect(
    "talMtihaniDarasa",
    DB.madarasa,
    "ID_DARASA",
    "JINA_LA_DARASA"
  );

  fillSelect(
    "talAlamaDarasa",
    DB.madarasa,
    "ID_DARASA",
    "JINA_LA_DARASA"
  );

  fillSelect(
    "resDarasaDarasa",
    DB.madarasa,
    "ID_DARASA",
    "JINA_LA_DARASA"
  );

  fillSelect(
    "resMwanafunziDarasa",
    DB.madarasa,
    "ID_DARASA",
    "JINA_LA_DARASA"
  );

  fillSelect(
    "viewRatibaClass",
    DB.madarasa,
    "ID_DARASA",
    "JINA_LA_DARASA"
  );


  // 3. MASOMO
  fillSelect(
    "talJukumuSomo",
    DB.masomo,
    "ID_SOMO",
    "JINA_LA_SOMO"
  );

  fillSelect(
    "talRatibaSomo",
    DB.masomo,
    "ID_SOMO",
    "JINA_LA_SOMO"
  );

  fillSelect(
    "talMtihaniSomo",
    DB.masomo,
    "ID_SOMO",
    "JINA_LA_SOMO"
  );

  fillSelect(
    "talAlamaSomo",
    DB.masomo,
    "ID_SOMO",
    "JINA_LA_SOMO"
  );


  // 4. DARASA LA USAJILI WA MASOMO / MITIHANI
  const classSelect = document.getElementById(
    "talSajiliDarasa"
  );

  if (classSelect) {

    classSelect.innerHTML =
      '<option value="">CHAGUA DRS</option>';

    DB.madarasa.forEach(item => {

      const id = item.ID_DARASA || item.ID;

      const option = document.createElement("option");

      option.value = id;

      option.textContent =
        item.JINA_LA_DARASA || id;

      classSelect.appendChild(option);

    });
  }

  // 5. VICHUJIO VYA MATOKEO
  fillResultFilters();

}

  function fillResultFilters() {
    const years = [
      ...new Set(DB.alama.map(x => String(x.MWAKA)))
    ];

    const exams = [
      ...new Set(DB.alama.map(x => x.MTIHANI || x.MTIHANI))
    ];

    const students = [
      ...new Set(DB.alama.map(x => x.JINA))
    ];

    const subjects = [
      ...new Set(DB.alama.map(x => x.SOMO_ID))
    ];

    function options(id, values) {

      const select = document.getElementById(id);

      if (!select) return;

      values.forEach(value => {

        const option = document.createElement("option");

        option.value = value;

        option.textContent = value;

        select.appendChild(option);

      });
    }

    options("resDarasaMwaka", years);
    options("resDarasaMtihani", exams);
    options("resDarasaSomo", subjects);

    options("resMwanafunziMwaka", years);
    options("resMwanafunziMtihani", exams);
    options("resMwanafunziJina", students);
  }

  /* ==================================
     17. CSS
  =================================== */
  function injectStyles() {
    if (document.getElementById("taalumaStyles")) {
      return;
    }

    const style = document.createElement("style");

    style.id = "taalumaStyles";

    style.textContent = `
.taaluma-filter-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  width: 100%;
}
.tal-top-filters {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
  width: 100%;
  margin-bottom: 14px;
}

.tal-top-filters select {
  width: 100%;
  min-width: 0;
  padding: 10px 5px;
  border: 1px solid #ccc;
  border-radius: 6px;
  background: #fff;
  font-size: 11px;
  font-weight: bold;
}

.taaluma-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 11px;
  margin-top: 10px;
}

.taaluma-table th,
.taaluma-table td {
  border: 1px solid #ccc;
  padding: 6px 4px;
  text-align: center;
}

.taaluma-table input,
.taaluma-table select {
  width: 100%;
  min-width: 65px;
  padding: 7px 3px;
  box-sizing: border-box;
  font-size: 11px;
}

.taaluma-filter-grid select {
  width: 100%;
  box-sizing: border-box;
  padding: 11px;
  margin: 0;
  font-size: 12px;
}

.tal-sajili-box {
  margin-top: 18px;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: #f8f8f8;
}

.tal-sajili-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.tal-sajili-title button {
  background: #F28C28;
  color: white;
  padding: 7px 13px;
}

.tal-input-row {
  margin-bottom: 10px;
}

.tal-add-button {
  width: 100%;
  background: #F28C28 !important;
  color: white;
}

@media(max-width:450px) {
  .taaluma-filter-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
  .taaluma-container {
  width: 100%;
  padding: 2px 10px 10px;
  box-sizing: border-box;
}
   .taaluma-heading h3 {
    color: #222;
    font-size: 16px;
    margin: 0;
  }

      /* KADI KUU */
    .card-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
    margin-top: -12px;
    align-items: stretch;
}

.card-actions button {
    width: 100%;
    min-width: 0;
    min-height: 76px;
    padding: 11px 8px;
    box-sizing: border-box;
    border: 1px solid #d2d2d2;
    border-radius: 8px;
    background: #eeeeee;
    color: #111;
    text-align: center;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 5px;
    box-shadow: inset 0 0 5px rgba(0,0,0,.035);
}

.card-actions button:active {
    background: #e2e2e2;
}
      .taaluma-card-title {
        font-size: 13px;
        font-weight: 700;
        line-height: 1.3;
      }

      .taaluma-card-description {
        font-size: 10px;
        color: #444;
        font-weight: 400;
      }

      /* VICHWA */

      .taaluma-page-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin: 20px 0 12px;
        padding-bottom: 9px;
        border-bottom: 1px solid #ccc;
      }

      .taaluma-page-header h3 {
        font-size: 15px;
        color: #222;
        margin: 0;
      }

      .taaluma-page-header button {
        padding: 8px 13px;
        background: #eeeeee;
        color: #222;
        border: 1px solid #ccc;
        border-radius: 6px;
      }

      /* FORM */

      .taaluma-form {
        background: #fff;
        border: 1px solid #ddd;
        border-radius: 9px;
        padding: 13px;
        margin-top: 10px;
      }

      .taaluma-form label {
        display: block;
        margin-top: 13px;
        font-size: 12px;
        font-weight: bold;
        color: #222;
      }

      .taaluma-form input,
      .taaluma-form select,
      .taaluma-form textarea {
        width: 100%;
        box-sizing: border-box;
        padding: 11px;
        margin-top: 5px;
        border: 1px solid #ccc;
        border-radius: 6px;
        background: white;
        color: #222;
        font-size: 13px;
      }

      .taaluma-form textarea {
        min-height: 75px;
      }

      .taaluma-form > button,
      .taaluma-form button {
        padding: 11px;
        margin-top: 15px;
        border: 0;
        border-radius: 7px;
        background: #4B5320;
        color: white;
        font-weight: bold;
        cursor: pointer;
      }

      .taaluma-form > button {
        width: 100%;
      }

      /* FILTERS */

      .taaluma-filters {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 9px;
        margin-bottom: 12px;
      }

      .taaluma-filters select {
        width: 100%;
        min-width: 0;
        padding: 10px 5px;
        border: 1px solid #ccc;
        border-radius: 6px;
        background: #fff;
        font-size: 11px;
      }

      /* REPORT */

      .taaluma-report {
        background: white;
        padding: 15px 8px;
        margin-top: 15px;
        color: #111;
        border: 1px solid #ddd;
      }

      .taaluma-report h2,
      .taaluma-report h3,
      .taaluma-report h4,
      .taaluma-report p {
        text-align: center;
      }

      .taaluma-report h2 {
        font-size: 18px;
      }

      .taaluma-report h3 {
        font-size: 14px;
      }

      .taaluma-report table {
        width: 100%;
        border-collapse: collapse;
        font-size: 11px;
        margin-top: 15px;
      }

      .taaluma-report th,
      .taaluma-report td {
        border: 1px solid #777;
        padding: 7px 4px;
        text-align: center;
      }

      .taaluma-report th {
        background: #eee;
      }

      .taaluma-student-info {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        justify-content: space-between;
        font-size: 12px;
        margin: 18px 0;
      }

      .taaluma-report-footer {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
        font-size: 11px;
        margin-top: 25px;
      }

      .taaluma-report-buttons {
        display: flex;
        gap: 10px;
        margin-top: 12px;
      }

      .taaluma-report-buttons button {
        flex: 1;
        padding: 11px;
        border: 0;
        border-radius: 6px;
        background: #4B5320;
        color: white;
        font-weight: bold;
      }

      @media(max-width:360px) {

        .taaluma-card-title {
          font-size: 11px;
        }

        .taaluma-card-description {
          font-size: 9px;
        }

        .taaluma-report table {
          font-size: 9px;
        }

      }

    `;

    document.head.appendChild(style);
  }

  /* ===================================
     18. PUBLIC FUNCTIONS
  ================================= */
  window.renderTaalumaPage = renderTaalumaPage;

  window.taalumaOpen = taalumaOpen;
  window.taalumaBack = taalumaBack;

  window.taalumaSaveDarasa = taalumaSaveDarasa;

  window.taalumaSaveJukumu = taalumaSaveJukumu;

  window.taalumaSaveRatibaMasomo =
    taalumaSaveRatibaMasomo;

  window.taalumaSaveRatibaMitihani =
    taalumaSaveRatibaMitihani;

  window.taalumaSaveAlama = taalumaSaveAlama;

  window.taalumaGenerateClassResults =
    taalumaGenerateClassResults;

  window.taalumaGenerateStudentResults =
    taalumaGenerateStudentResults;

  window.taalumaPrintReport = taalumaPrintReport;

window.taalumaShowSajiliForm = taalumaShowSajiliForm;
window.taalumaCloseSajiliForm = taalumaCloseSajiliForm;

window.taalumaAddSubject = taalumaAddSubject;
window.taalumaAddExam = taalumaAddExam;

window.taalumaSaveSubjects = taalumaSaveSubjects;
window.taalumaSaveExams = taalumaSaveExams;
})();

window.taalumaDSMOpenForm = taalumaDSMOpenForm;

window.taalumaOpenWekaRatibaForm =
  taalumaOpenWekaRatibaForm;

window.taalumaAddRatibaRow =
  taalumaAddRatibaRow;

window.taalumaSaveRatibaRows =
  taalumaSaveRatibaRows;

window.taalumaShowFullRatiba =
  taalumaShowFullRatiba;