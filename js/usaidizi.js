/* =================================
   USAIDIZI SMART DASHBOARD
   FILE: usaidizi.js
   ================================ */
(function () {
  "use strict";

  const CONFIG = {
    blue: "#0077B6",
    orange: "#f28c28",
    background: "#f4f6f8"
  };

  const MONTHS = [
    "JANUARI", "FEBRUARI", "MACHI", "APRILI", "MEI", "JUNI",
    "JULAI", "AGOSTI", "SEPTEMBA", "OKTOBA", "NOVEMBA", "DESEMBA"
  ];

  let state = {
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
    period: "TODAY",
    week: null,
    transactionType: "ALL",
    search: ""
  };

  let currentData = {};

  const money = value => "TZS " + Number(value || 0).toLocaleString("en-US");

  const safe = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));

  const asDate = value => {
    if (!value) return null;
    const d = value instanceof Date ? new Date(value) : new Date(String(value).length === 10 ? value + "T00:00:00" : value);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const dateKey = d => {
    const x = new Date(d);
    return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`;
  };

  const fmtDate = d => d ? new Intl.DateTimeFormat("sw-TZ", {
    day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Africa/Dar_es_Salaam"
  }).format(d) : "—";

  function addStyles() {
    if (document.getElementById("usaidiziDashboardStyles")) return;

    const style = document.createElement("style");
    style.id = "usaidiziDashboardStyles";

    style.textContent = `
      #usaidiziRoot{
        font-family:Arial,sans-serif;
        color:#172018;
        width:100%;
        box-sizing:border-box;
      }

      #usaidiziRoot *{
        box-sizing:border-box;
      }

      /* WELCOME */
      #usaidiziRoot .uz-welcome{
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:12px;
        background:${CONFIG.blue};
        color:#111;
        border-radius:13px;
        padding:15px 18px;
        margin:-8px 0 16px;
      }

     #usaidiziRoot .uz-welcome{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  background:${CONFIG.blue};
  color:#fff;
  border-radius:13px;
  padding:15px 18px;
  margin:-8px 0 16px;
}

#usaidiziRoot .uz-welcome h2{
  font-size:clamp(17px,2.5vw,25px);
  margin:0;
  font-weight:750;
  color:#fff;
}

      /* MWAKA */
      #usaidiziRoot .uz-year-wrap{
        display:flex;
        align-items:center;
        gap:5px;
        background:#fff;
        color:#111;
        border-radius:9px;
        padding:3px 8px;
        white-space:nowrap;
        font-size:12px;
        font-weight:800;
      }

      #usaidiziRoot .uz-year{
        background:#fff;
        color:#111;
        border:0;
        border-radius:7px;
        padding:7px 3px;
        font-weight:800;
        min-width:75px;
        outline:none;
      }

      /* KADI KUU - TATU KWA MSTARI */
      #usaidiziRoot .uz-stats{
        display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:12px;
        margin-bottom:14px;
      }

      #usaidiziRoot .uz-stat{
        border-radius:12px;
        padding:15px 12px;
        box-shadow:0 2px 8px #15200d18;
        border-left:5px solid ${CONFIG.blue};
        min-width:0;
        background:#e8eaff;
      }

      #usaidiziRoot .uz-stat:nth-child(2){
        background:#e1f2ff;
        border-color:#1683db;
      }

      #usaidiziRoot .uz-stat:nth-child(3){
        background:#fff0dc;
        border-color:${CONFIG.orange};
      }

      #usaidiziRoot .uz-stat:nth-child(4){
        background:#e3f5e7;
        border-color:#299447;
      }

      #usaidiziRoot .uz-stat:nth-child(5){
        background:#f2e8ff;
        border-color:#8744b5;
      }

      #usaidiziRoot .uz-stat:nth-child(6){
        background:#fff5cf;
        border-color:#b49a16;
      }

      #usaidiziRoot .uz-stat-label{
        font-size:11px;
        font-weight:700;
        color:#5d6259;
        line-height:1.35;
      }

      #usaidiziRoot .uz-stat-value{
        font-size:clamp(18px,2vw,25px);
        font-weight:800;
        margin-top:7px;
        overflow-wrap:anywhere;
      }

      /* PANELS */
      #usaidiziRoot .uz-grid{
        display:grid;
        grid-template-columns:minmax(0,1.15fr) minmax(300px,.85fr);
        gap:14px;
        margin-bottom:14px;
      }

      #usaidiziRoot .uz-panel{
        background:#fff;
        border-radius:12px;
        box-shadow:0 2px 8px #15200d12;
        border:1px solid #e1e5df;
        overflow:hidden;
        min-width:0;
      }

      #usaidiziRoot .uz-panel-head{
  background:#0077B6;
  color:#fff;
  padding:12px 15px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  flex-wrap:nowrap;
}

#usaidiziRoot .uz-panel-head h3{
  margin:0;
  padding:0;
  font-size:15px;
  white-space:nowrap;
}

#usaidiziRoot .uz-panel-head select{
  width:auto;
  min-width:115px;
  margin-left:auto;
  flex-shrink:0;
}

      #usaidiziRoot .uz-panel-head h3{
        font-size:14px;
        margin:0;
        font-weight:750;
      }

      #usaidiziRoot .uz-panel-body{
        padding:13px;
      }

      #usaidiziRoot .uz-filters{
        display:flex;
        align-items:center;
        gap:7px;
        flex-wrap:wrap;
      }

      #usaidiziRoot select,
      #usaidiziRoot input{
        font:inherit;
      }

      #usaidiziRoot .uz-select,
      #usaidiziRoot .uz-search{
        border:1px solid #d5dbd2;
        border-radius:8px;
        background:#fff;
        padding:8px 10px;
        color:#20251d;
      }

      #usaidiziRoot .uz-toggle{
        border:1px solid #d5dbd2;
        background:#fff;
        color:#20251d;
        border-radius:20px;
        padding:8px 17px;
        font-weight:700;
        cursor:pointer;
      }

      #usaidiziRoot .uz-toggle.active{
        background:${CONFIG.orange};
        border-color:${CONFIG.orange};
        color:#fff;
      }

      /* KADI ZA FEDHA */
#usaidiziRoot .uz-finance-cards{
  display:grid;
  grid-template-columns:repeat(5,minmax(0,1fr));
  gap:9px;
}

#usaidiziRoot .uz-fin-card{
  position:relative;
  border-radius:12px;
  padding:15px 9px;
  text-align:center;
  min-width:0;
  background:linear-gradient(145deg,#ffffff,#e5f2e1);
  border:1px solid #dce9df;
  border-bottom:4px solid #31933b;
  box-shadow:0 3px 9px rgba(0,0,0,.08);
  transition:transform .2s ease,box-shadow .2s ease;
}

#usaidiziRoot .uz-fin-card:nth-child(2){
  background:linear-gradient(145deg,#ffffff,#ffead6);
  border-color:#f5dfc9;
  border-bottom-color:#f28c28;
}

#usaidiziRoot .uz-fin-card:nth-child(3){
  background:linear-gradient(145deg,#ffffff,#e1efff);
  border-color:#d6e8f7;
  border-bottom-color:#1683db;
}

#usaidiziRoot .uz-fin-card:nth-child(4){
  background:linear-gradient(145deg,#ffffff,#f0e5fa);
  border-color:#e8dcf5;
  border-bottom-color:#8744b5;
}

#usaidiziRoot .uz-fin-card:nth-child(5){
  background:linear-gradient(145deg,#ffffff,#fff5d9);
  border-color:#f0e6c5;
  border-bottom-color:#c69a13;
}

#usaidiziRoot .uz-fin-card span{
  display:block;
  font-size:10px;
  font-weight:800;
  color:#59645b;
  line-height:1.4;
  min-height:28px;
}

#usaidiziRoot .uz-fin-card strong{
  display:block;
  font-size:clamp(13px,1.6vw,18px);
  font-weight:850;
  color:#172018;
  margin-top:8px;
  overflow-wrap:anywhere;
}

#usaidiziRoot .uz-fin-card:hover{
  transform:translateY(-3px);
  box-shadow:0 6px 14px rgba(0,0,0,.12);
}

      /* CHART */
      #usaidiziRoot .uz-chart{
        height:155px;
        display:flex;
        align-items:flex-end;
        justify-content:space-around;
        gap:16px;
        padding:15px 12px 5px;
        border-bottom:1px solid #cfd5cc;
        margin-top:12px;
      }

      #usaidiziRoot .uz-bar-group{
        height:100%;
        display:flex;
        align-items:flex-end;
        justify-content:center;
        gap:5px;
        flex:1;
        position:relative;
      }

      #usaidiziRoot .uz-bar{
        width:min(25%,34px);
        min-height:2px;
        border-radius:4px 4px 0 0;
      }

      #usaidiziRoot .uz-bar.in{background:#31933b}
      #usaidiziRoot .uz-bar.out{background:${CONFIG.orange}}

      #usaidiziRoot .uz-bar-label{
        position:absolute;
        bottom:-21px;
        font-size:11px;
        font-weight:700;
      }

      #usaidiziRoot .uz-legend{
        display:flex;
        gap:14px;
        justify-content:center;
        font-size:11px;
        margin-top:26px;
      }

      #usaidiziRoot .uz-dot{
        display:inline-block;
        width:9px;
        height:9px;
        border-radius:3px;
        margin-right:5px;
      }

      /* UTEKELEZAJI */
      #usaidiziRoot .uz-progress-list{
        display:grid;
        gap:16px;
        padding:12px 4px;
      }

      #usaidiziRoot .uz-progress-top{
        display:flex;
        justify-content:space-between;
        font-size:12px;
        font-weight:700;
        margin-bottom:6px;
      }

      #usaidiziRoot .uz-track{
        height:10px;
        background:#edf0eb;
        border-radius:10px;
        overflow:hidden;
      }

      #usaidiziRoot .uz-fill{
        height:100%;
        background:#329344;
        border-radius:10px;
      }

      /* TABLE */
      #usaidiziRoot .uz-table-wrap{
        overflow:auto;
      }

      #usaidiziRoot table{
        border-collapse:collapse;
        width:100%;
        min-width:590px;
        font-size:12px;
      }

      #usaidiziRoot th,
      #usaidiziRoot td{
        padding:10px 9px;
        border-bottom:1px solid #e7eae5;
        text-align:left;
        white-space:nowrap;
      }

      #usaidiziRoot th{
        background:#f5f7f3;
        font-weight:800;
      }

      #usaidiziRoot .uz-status{
        display:inline-block;
        padding:4px 8px;
        border-radius:15px;
        background:#e5f4e7;
        color:#21833a;
        font-weight:700;
      }

      #usaidiziRoot .uz-link{
        border:0;
        background:#31933b;
        color:#fff;
        border-radius:20px;
        padding:8px 12px;
        font-size:11px;
        font-weight:700;
        cursor:pointer;
      }

      #usaidiziRoot .uz-empty{
        text-align:center;
        color:#777;
        padding:22px 10px;
        font-size:13px;
      }

      /* MODALS */
      #usaidiziRoot .uz-modal{
        position:fixed;
        inset:0;
        background:#0008;
        z-index:99999;
        display:flex;
        align-items:center;
        justify-content:center;
        padding:16px;
      }

      #usaidiziRoot .uz-modal-box{
        background:#fff;
        width:min(480px,100%);
        max-height:85vh;
        overflow:auto;
        border-radius:14px;
        box-shadow:0 12px 40px #0003;
      }

      #usaidiziRoot .uz-modal-head{
        background:${CONFIG.blue};
        color:#fff;
        padding:14px 16px;
        display:flex;
        justify-content:space-between;
        align-items:center;
      }

      #usaidiziRoot .uz-modal-head h3{
        margin:0;
        font-size:16px;
      }

      #usaidiziRoot .uz-close{
        border:0;
        background:transparent;
        color:#fff;
        font-size:24px;
        cursor:pointer;
      }

      #usaidiziRoot .uz-week{
        width:100%;
        text-align:left;
        border:1px solid #e0e5dc;
        background:#fff;
        border-radius:9px;
        padding:12px;
        margin:7px 0;
        cursor:pointer;
        font-weight:700;
      }

      #usaidiziRoot .uz-week:hover{
        border-color:${CONFIG.blue};
        background:#fff8ef;
      }

      /* TABLET */
      @media(max-width:1050px){
        #usaidiziRoot .uz-stats{
          grid-template-columns:repeat(3,minmax(0,1fr));
        }

        #usaidiziRoot .uz-finance-cards{
          grid-template-columns:repeat(3,minmax(0,1fr));
        }
      }

      /* SIMU */
      @media(max-width:700px){
        #usaidiziRoot .uz-grid{
          grid-template-columns:1fr;
        }

        #usaidiziRoot .uz-stats{
          grid-template-columns:repeat(3,minmax(0,1fr));
          gap:7px;
        }

        #usaidiziRoot .uz-finance-cards{
          grid-template-columns:repeat(2,minmax(0,1fr));
        }

        #usaidiziRoot .uz-welcome{
          padding:12px;
          gap:6px;
        }

        #usaidiziRoot .uz-stat{
          padding:12px 8px;
        }

        #usaidiziRoot .uz-stat-label{
          font-size:10px;
        }

        #usaidiziRoot .uz-stat-value{
          font-size:16px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  function getRows(name) {
    const rows = currentData[name];
    return Array.isArray(rows) ? rows : [];
  }

  function getTransactionDate(row) {
    return asDate(row.date || row.tarehe || row.createdAt || row.timestamp);
  }

  function getAmount(row) {
    return Number(row.amount ?? row.kiasi ?? row.total ?? 0) || 0;
  }

  function getType(row) {
    const type = String(row.type || row.aina || row.category || "").toUpperCase();
    return ["MATUMIZI", "EXPENSE", "OUT", "GHARAMA"].includes(type) ? "MATUMIZI" : "MAPATO";
  }

  function getWeeks(year, month) {
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const monday = new Date(first);
    monday.setDate(first.getDate() - ((first.getDay() + 6) % 7));

    const weeks = [];
    let start = monday;
    let index = 1;

    while (start <= last) {
      const end = new Date(start);
      end.setDate(start.getDate() + 6);

      weeks.push({
        index,
        start: new Date(start),
        end,
        label: `Wiki ${index}`,
        range: `${fmtDate(start)} – ${fmtDate(end)}`
      });

      start = new Date(end);
      start.setDate(start.getDate() + 1);
      index++;
    }
    return weeks;
  }

    function selectedRange() {
    if (state.period === "TODAY") {
      const today = new Date();

      if (
        today.getFullYear() !== state.year ||
        today.getMonth() !== state.month
      ) return null;

      return {
        start: dateKey(today),
        end: dateKey(today)
      };
    }

    if (state.period === "WEEK" && state.week) {
      return {
        start: dateKey(state.week.start),
        end: dateKey(state.week.end)
      };
    }

    if (state.period === "MONTH") {
      return {
        start: dateKey(new Date(state.year,state.month,1)),
        end: dateKey(new Date(state.year,state.month+1,0))
      };
    }

    return null;
  }

  function inRange(row, range) {
    const d = getTransactionDate(row);
    if (!d) return false;

    if (state.period === "YEAR") return d.getFullYear() === state.year;

    if (state.period === "MONTH") {
      return d.getFullYear() === state.year && d.getMonth() === state.month;
    }

    if (!range) return false;

    const key = dateKey(d);
    return key >= range.start && key <= range.end;
  }

  function financialRows() {
    const range = selectedRange();
    return getRows("transactions").filter(row => inRange(row, range));
  }

  function render() {
    const root = document.getElementById("usaidiziRoot");
    if (!root) return;

    const transactions = financialRows();

    const income = transactions
      .filter(r => getType(r) === "MAPATO")
      .reduce((s,r) => s + getAmount(r), 0);

    const expenses = transactions
      .filter(r => getType(r) === "MATUMIZI")
      .reduce((s,r) => s + getAmount(r), 0);

    const balance = income - expenses;

    const debts = transactions
      .filter(r => String(r.status || r.hali || "").toUpperCase().includes("DENI"))
      .reduce((s,r) => s + getAmount(r), 0);

    const pending = transactions
      .filter(r => /PENDING|SUBIRI|INASUBIRI/i.test(String(r.status || r.hali || "")))
      .reduce((s,r) => s + getAmount(r), 0);

    const allYearTransactions = getRows("transactions").filter(r => {
      const d = getTransactionDate(r);
      return d && d.getFullYear() === state.year;
    });

    const orders = getRows("orders").filter(r => {
      const d = asDate(r.date || r.tarehe || r.createdAt);
      return !d || d.getFullYear() === state.year;
    });

    const activities = getRows("activities").filter(r => {
      const d = asDate(r.date || r.tarehe || r.createdAt);
      return !d || d.getFullYear() === state.year;
    });

    const completed = activities.filter(r =>
      /DONE|COMPLETED|IMEKAMILIKA|IMEFANYIKA/i.test(String(r.status || r.hali || ""))
    ).length;

    const progressing = activities.filter(r =>
      /PROGRESS|INAENDELEA|INATEKELEZWA/i.test(String(r.status || r.hali || ""))
    ).length;

    const today = new Date();

    const periodLabel = state.period === "TODAY" ? `Tarehe ${fmtDate(today)}` :
      state.period === "WEEK" && state.week ? `${state.week.label}: ${state.week.range}` :
      state.period === "MONTH" ? MONTHS[state.month] : `MWAKA ${state.year}`;

    root.innerHTML = `
  <!-- WELCOME -->
  <div class="uz-welcome">

    <div class="uz-welcome-user">
      <h2>✨ Hi, ${safe(
        String(
          currentData.userName ||
          currentData.fullName ||
          currentData.user ||
          "Mtumiaji"
        )
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .filter((name, index, arr) =>
          index === 0 || index === arr.length - 1
        )
        .join(" ")
      )}</h2>
    </div>

    <div class="uz-year-wrap">
      <span>MWAKA:</span>

      <select class="uz-year" id="uzYear" aria-label="Chagua mwaka">
        ${Array.from({length:8},(_,i)=>state.year-4+i)
          .map(y=>`
            <option value="${y}" ${y===state.year?"selected":""}>
              ${y}
            </option>
          `).join("")}
      </select>
    </div>
  </div>

      <div class="uz-stats">
        ${stat("JUMLA SHUGHULI", activities.length)}
        ${stat("SHUGHULI MPYA", activities.filter(r=>/NEW|MPYA|PENDING/i.test(String(r.status||r.hali||""))).length)}
        ${stat("ZINAZOENDELEA", progressing)}
        ${stat("ZILIZOKAMILIKA", completed)}
        ${stat("ODA ZOTE", orders.length)}
        ${stat("MAPATO MWAKA", money(allYearTransactions.filter(r=>getType(r)==="MAPATO").reduce((s,r)=>s+getAmount(r),0)))}
      </div>

          <!-- MUHTASARI WA FEDHA -->
        <section class="uz-panel">

          <div class="uz-panel-head">

            <h3>💰 MUHTASARI WA FEDHA</h3>

            <select class="uz-select" id="uzMonth"
              aria-label="Chagua mwezi"
              style="width:auto;min-width:115px;padding:6px 9px;font-size:13px;font-weight:800;">

              ${MONTHS.map((m,i)=>`
                <option value="${i}" ${i===state.month?"selected":""}>
                  ${m}
                </option>
              `).join("")}

            </select>

          </div>

          <div class="uz-panel-body">

         <div style="display:flex;flex-direction:column;align-items:center;gap:10px;margin-bottom:15px">

  <div style="font-size:11px;color:#687064;font-weight:700">
    ${safe(periodLabel)}
  </div>

  <div class="uz-filters" style="justify-content:center;width:100%">
    <button class="uz-toggle ${state.period==="TODAY"?"active":""}" id="uzToday">
      LEO
    </button>
    <button class="uz-toggle ${state.period==="WEEK"?"active":""}" id="uzWeek">
      WIKI
    </button>
  </div>

</div>

              <div style="font-size:11px;color:#687064;font-weight:700">
                ${safe(periodLabel)}
              </div>

              <div class="uz-filters">

                <button class="uz-toggle ${state.period==="TODAY"?"active":""}" id="uzToday">
                  LEO
                </button>

                <button class="uz-toggle ${state.period==="WEEK"?"active":""}" id="uzWeek">
                  WIKI
                </button>

              </div>

            </div>

            <div class="uz-finance-cards">

       ${finCard("JUMLA MAPATO",income)}
      ${finCard("JUMLA MATUMIZI",expenses)}
              ${finCard("SALIO",balance}
              ${finCard("MADENI",debts)}
              ${finCard("MALIPO YANAYOSUBIRI",pending)}

            </div>

            <h4 style="font-size:13px;margin:16px 0 0">
              Mchoro wa Fedha
            </h4>

            <div class="uz-chart">

              <div class="uz-bar-group">

                <div class="uz-bar in"
                  style="height:${barHeight(income,income,expenses)}%">
                </div>

                <div class="uz-bar out"
                  style="height:${barHeight(expenses,income,expenses)}%">
                </div>

                <span class="uz-bar-label">Kipindi</span>

              </div>

            </div>

            <div class="uz-legend">

              <span>
                <i class="uz-dot" style="background:#31933b"></i>
                Mapato
              </span>

              <span>
                <i class="uz-dot" style="background:${CONFIG.orange}"></i>
                Matumizi
              </span>

            </div>

            <div style="display:flex;justify-content:flex-end;margin-top:12px">

              <button class="uz-link" id="uzAllTransactions">
                Tazama yote →
              </button>

            </div>

          </div>

        </section>


        <!-- UTEKELEZAJI KAZI -->
        <section class="uz-panel">

          <div class="uz-panel-head">
            <h3>UTEKELEZAJI KAZI</h3>
          </div>

          <div class="uz-panel-body">

            <div style="font-size:32px;font-weight:800;color:${CONFIG.blue};text-align:center;margin:8px 0">
              ${activities.length ? Math.round(completed/activities.length*100) : 0}%
            </div>

            <div style="text-align:center;font-size:12px;color:#687064">
              Kiwango cha ukamilishaji
            </div>

            <div class="uz-progress-list">

              ${progressRow("Zilizokamilika",completed,activities.length)}

              ${progressRow("Zinazoendelea",progressing,activities.length)}

              ${progressRow("Zisizoanza / nyingine",Math.max(0,activities.length-completed-progressing),activities.length)}

            </div>

            <div style="background:#e5f2e1;border-radius:9px;padding:14px;color:${CONFIG.blue};font-weight:700;font-size:13px">
  ✓ Kufuatilia utekelezaji wa shughuli.
            </div>

          </div>

        </section>

      </div>


      <!-- SHUGHULI NA MIAMALA YA HIVI KARIBUNI -->
      <div class="uz-grid">

        <!-- SHUGHULI ZA HIVI KARIBUNI -->
        <section class="uz-panel">

          <div class="uz-panel-head">

            <h3>SHUGHULI ZA HIVI KARIBUNI</h3>

            <button class="uz-link" id="uzAllActivities">
              Tazama zote →
            </button>

          </div>

          <div class="uz-table-wrap">
            ${activityTable(activities.slice().sort(sortNewest).slice(0,6))}
          </div>

        </section>


        <!-- MIAMALA YA FEDHA -->
        <section class="uz-panel">

          <div class="uz-panel-head">

            <h3>MIAMALA FEDHA</h3>

            <button class="uz-link" id="uzRecentTransactions">
              Tazama yote →
            </button>

          </div>

          <div class="uz-table-wrap">
            ${transactionTable(transactions.slice().sort(sortNewest).slice(0,6))}
          </div>

        </section>

      </div>

      <!-- MODAL HOST -->
      <div id="uzModalHost"></div>
    `;
    bindEvents(root);
  }

  function stat(label,value) {
    return `<div class="uz-stat"><div class="uz-stat-label">${label}</div><div class="uz-stat-value">${safe(value)}</div></div>`;
  }

  function finCard(label,value) {
    return `<div class="uz-fin-card"><span>${label}</span><strong>${money(value)}</strong></div>`;
  }

  function barHeight(v,a,b) {
    const max=Math.max(a,b,1);
    return Math.max(v?4:0,Math.round(v/max*100));
  }

  function progressRow(label,value,total) {
    const pct=total?Math.round(value/total*100):0;
    return `<div><div class="uz-progress-top"><span>${label}</span><span>${value} (${pct}%)</span></div><div class="uz-track"><div class="uz-fill" style="width:${pct}%"></div></div></div>`;
  }

  function sortNewest(a,b) {
    return (getTransactionDate(b)||asDate(b.date||b.tarehe)||0)-(getTransactionDate(a)||asDate(a.date||a.tarehe)||0);
  }

  function activityTable(rows) {
    if(!rows.length) return `<div class="uz-empty">Hakuna shughuli mwaka huu.</div>`;

    return `<table>
      <thead>
        <tr><th>Tarehe</th><th>Maelezo</th><th>Hali</th><th>Mhusika</th></tr>
      </thead>
      <tbody>
        ${rows.map(r=>`<tr>
          <td>${safe(fmtDate(asDate(r.date||r.tarehe||r.createdAt)))}</td>
          <td>${safe(r.description||r.maelezo||r.name||"Shughuli")}</td>
          <td><span class="uz-status">${safe(r.status||r.hali||"Haijawekwa")}</span></td>
          <td>${safe(r.user||r.assignee||r.mhusika||"—")}</td>
        </tr>`).join("")}
      </tbody>
    </table>`;
  }

  function transactionTable(rows) {
    if(!rows.length) return `<div class="uz-empty">Hakuna miamala kipindi hiki.</div>`;

    return `<table>
      <thead>
        <tr><th>Tarehe</th><th>Maelezo</th><th>Aina</th><th>Kiasi (TZS)</th><th>Hali</th></tr>
      </thead>
      <tbody>
        ${rows.map(r=>`<tr>
          <td>${safe(fmtDate(getTransactionDate(r)))}</td>
          <td>${safe(r.description||r.maelezo||"Muamala")}</td>
          <td style="color:${getType(r)==="MAPATO"?"#21833a":"#c33"};font-weight:700">${getType(r)}</td>
          <td>${getAmount(r).toLocaleString("en-US")}</td>
          <td>${safe(r.status||r.hali||"Imerekodiwa")}</td>
        </tr>`).join("")}
      </tbody>
    </table>`;
  }

  function showWeeks() {
    const host=document.getElementById("uzModalHost");
    if(!host) return;

    const weeks=getWeeks(state.year,state.month);

    host.innerHTML=`<div class="uz-modal" id="uzWeekModal">
      <div class="uz-modal-box">
        <div class="uz-modal-head">
          <h3>CHAGUA WIKI - ${MONTHS[state.month]} ${state.year}</h3>
          <button class="uz-close" id="uzCloseWeek">×</button>
        </div>

        <div style="padding:14px">
          ${weeks.map(w=>`<button class="uz-week" data-week="${w.index}">
            ${w.label}<br>
            <small style="font-weight:400;color:#687064">${w.range}</small>
          </button>`).join("")}
        </div>
      </div>
    </div>`;

    host.querySelector("#uzCloseWeek").onclick=()=>host.innerHTML="";

    host.querySelectorAll("[data-week]").forEach(btn=>btn.onclick=()=>{
      state.week=weeks.find(w=>w.index===Number(btn.dataset.week));
      state.period="WEEK";
      render();
    });

    host.querySelector("#uzWeekModal").addEventListener("click",e=>{
      if(e.target.id==="uzWeekModal") host.innerHTML="";
    });
  }

  function showTransactions() {
    const host=document.getElementById("uzModalHost");
    if(!host) return;

    const rows=financialRows().slice().sort(sortNewest);

    host.innerHTML=`<div class="uz-modal" id="uzTransactionsModal">
      <div class="uz-modal-box" style="width:min(900px,100%)">
        <div class="uz-modal-head">
          <h3>MIAMALA YOTE - ${MONTHS[state.month]} ${state.year}</h3>
          <button class="uz-close" id="uzCloseTx">×</button>
        </div>

        <div class="uz-modal-body" style="padding:14px">
          <div class="uz-filters" style="margin-bottom:12px">
            <input class="uz-search" id="uzTxSearch" placeholder="Tafuta muamala..." value="${safe(state.search)}">

            <select class="uz-select" id="uzTxType">
              <option value="ALL">Aina zote</option>
              <option value="MAPATO">Mapato</option>
              <option value="MATUMIZI">Matumizi</option>
            </select>
          </div>

          <div id="uzTxTable">${transactionTable(filterTransactions(rows))}</div>

          <div style="font-size:12px;font-weight:700;margin-top:10px">
            Idadi ya miamala: ${rows.length}
          </div>
        </div>
      </div>
    </div>`;

    const modal=host.querySelector("#uzTransactionsModal");

    modal.querySelector("#uzCloseTx").onclick=()=>host.innerHTML="";

    modal.querySelector("#uzTxType").value=state.transactionType;

    modal.querySelector("#uzTxSearch").oninput=e=>{
      state.search=e.target.value;
      updateTxTable(rows,modal);
    };

    modal.querySelector("#uzTxType").onchange=e=>{
      state.transactionType=e.target.value;
      updateTxTable(rows,modal);
    };

    modal.addEventListener("click",e=>{
      if(e.target===modal) host.innerHTML="";
    });
  }

  function filterTransactions(rows) {
    return rows.filter(r=>
      (state.transactionType==="ALL"||getType(r)===state.transactionType) &&
      `${r.description||r.maelezo||""} ${r.reference||r.namba||""} ${r.user||r.aliyeingiza||""}`.toLowerCase().includes(state.search.toLowerCase())
    );
  }

  function updateTxTable(rows,modal) {
    modal.querySelector("#uzTxTable").innerHTML=transactionTable(filterTransactions(rows));
  }

  function bindEvents(root) {
    root.querySelector("#uzYear").onchange=e=>{
      state.year=Number(e.target.value);
      state.week=null;
      render();
    };

        root.querySelector("#uzMonth").onchange=e=>{
      state.month=Number(e.target.value);
      state.week=null;
      state.period="MONTH";
      render();
    };

    root.querySelector("#uzToday").onclick=()=>{
      state.period="TODAY";
      state.week=null;
      render();
    };

    root.querySelector("#uzWeek").onclick=showWeeks;

    root.querySelector("#uzAllTransactions").onclick=showTransactions;
    root.querySelector("#uzRecentTransactions").onclick=showTransactions;

    root.querySelector("#uzAllActivities").onclick=()=>{
      const host=document.getElementById("uzModalHost");

      host.innerHTML=`<div class="uz-modal" id="uzActivitiesModal">
        <div class="uz-modal-box" style="width:min(900px,100%)">
          <div class="uz-modal-head">
            <h3>SHUGHULI ZOTE - ${state.year}</h3>
            <button class="uz-close" id="uzCloseAct">×</button>
          </div>

          <div class="uz-table-wrap">
            ${activityTable(getRows("activities"))}
          </div>
        </div>
      </div>`;

      host.querySelector("#uzCloseAct").onclick=()=>host.innerHTML="";

      host.querySelector("#uzActivitiesModal").onclick=e=>{
        if(e.target.id==="uzActivitiesModal") host.innerHTML="";
      };
    };
  }

  window.renderUsaidiziDashboard = function (workspace, data = {}) {
    if (!workspace) {
      console.error("USAIDIZI: workspace haijapatikana.");
      return;
    }

    currentData = data && typeof data === "object" ? data : {};

    addStyles();

    workspace.innerHTML = `<div id="usaidiziRoot"></div>`;

    render();
  };

  // Ruhusu dashboard kupokea data mpya bila kujenga upya sehemu ya routing.
  window.updateUsaidiziDashboardData = function (data = {}) {
    currentData = data && typeof data === "object" ? data : {};
    render();
  };

})();