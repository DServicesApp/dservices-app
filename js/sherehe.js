/* =============================
   SHEREHE DASHBOARD
   File: sherehe.js
   ============================== */
(function () {
  "use strict";

  const STYLE_ID = "sherehe-dashboard-styles";

  const money = (value) => {
    const n = Number(value || 0);
    return "Tsh " + n.toLocaleString("en-US");
  };

  const number = (value) => Number(value || 0).toLocaleString("en-US");

  function parseDate(value) {
    if (!value) return null;
    if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
    // Tumia tarehe ya local bila kuhamisha siku kutokana na timezone.
    const s = String(value).slice(0, 10);
    const parts = s.split("-");
    if (parts.length === 3) {
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      return isNaN(d.getTime()) ? null : d;
    }
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }

  function dateText(value, withDay = false) {
    const d = parseDate(value);
    if (!d) return "Tarehe haijawekwa";
    return new Intl.DateTimeFormat("sw-TZ", {
      day: "numeric", month: "long", year: "numeric",
      ...(withDay ? { weekday: "long" } : {})
    }).format(d);
  }

  function isoDate(value) {
    const d = parseDate(value);
    if (!d) return "";
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0")
    ].join("-");
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .shd { --sh-green:#4b5320; --sh-deep:#263b16; --sh-orange:#f28c28;
        --sh-bg:#f4f6f8; --sh-text:#172033; --sh-muted:#687385;
        --sh-border:#e0e5eb; color:var(--sh-text); font-family:inherit;
        margin-top:-12px; padding:0 0 18px; }
      .shd * { box-sizing:border-box; }
      .shd .sh-hero { min-height:142px; border-radius:15px; overflow:hidden;
        display:flex; align-items:center; justify-content:center; text-align:center;
        padding:22px; margin-bottom:13px; position:relative;
        background:linear-gradient(110deg,#fff8ed,#ffffff 48%,#f0f6e9);
        border:1px solid #e5e8df; box-shadow:0 2px 8px rgba(20,35,20,.07); }
      .shd .sh-hero:before,.shd .sh-hero:after { content:""; position:absolute;
        width:190px;height:190px;border-radius:50%;opacity:.12;pointer-events:none; }
      .shd .sh-hero:before { background:var(--sh-orange);left:-85px;top:-105px; }
      .shd .sh-hero:after { background:#4b8a38;right:-85px;bottom:-125px; }
      .shd .sh-hero-inner { position:relative;z-index:1; }
      .shd .sh-hero-icon { font-size:34px;line-height:1.2;margin-bottom:5px; }
      .shd .sh-hero h2 { margin:0;color:#183b20;font-size:clamp(19px,2.4vw,30px);
        font-weight:850;letter-spacing:.2px;text-transform:uppercase; }
      .shd .sh-hero p { margin:7px 0 0;color:#243d28;font-size:16px;font-weight:750; }
      .shd .sh-hero small { display:block;margin-top:8px;color:#6a6d58;font-style:italic;font-size:14px; }
      .shd .sh-section-title { display:flex;align-items:center;gap:9px;
        margin:15px 0 9px;font-weight:850;font-size:15px;color:var(--sh-deep);
        text-transform:uppercase; }
      .shd .sh-stats { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:12px; }
      .shd .sh-finance-cards { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px; }
      .shd .sh-card { background:#fff;border:1px solid var(--sh-border);border-radius:13px;
        box-shadow:0 2px 7px rgba(20,30,40,.055);min-width:0; }
      .shd .sh-stat { display:flex;align-items:center;gap:13px;padding:13px 15px;
        background:linear-gradient(110deg,#f5fbf5,#fff); }
      .shd .sh-stat:nth-child(2) { background:linear-gradient(110deg,#fff8ef,#fff); }
      .shd .sh-stat:nth-child(3) { background:linear-gradient(110deg,#f0f6ff,#fff); }
      .shd .sh-icon { width:54px;height:54px;flex:0 0 54px;border-radius:50%;
        display:grid;place-items:center;font-size:27px;background:#e4f3e6;color:#16813d; }
      .shd .sh-stat:nth-child(2) .sh-icon { background:#fff0d9;color:#ed8b12; }
      .shd .sh-stat:nth-child(3) .sh-icon { background:#e5efff;color:#2874df; }
      .shd .sh-label { font-size:12px;font-weight:850;color:#263044; }
      .shd .sh-value { font-size:clamp(21px,2.2vw,29px);font-weight:900;line-height:1.2;margin-top:3px; }
      .shd .sh-fin { display:flex;align-items:center;gap:10px;padding:12px 13px; }
      .shd .sh-fin .sh-icon { width:48px;height:48px;flex-basis:48px;font-size:23px; }
      .shd .sh-fin:nth-child(1) .sh-icon { background:#e5f4e7;color:#228b45; }
      .shd .sh-fin:nth-child(2) .sh-icon { background:#fff0d9;color:#ef8b12; }
      .shd .sh-fin:nth-child(3) .sh-icon { background:#e5efff;color:#2874df; }
      .shd .sh-fin:nth-child(4) .sh-icon { background:#f4e8ff;color:#933bd0; }
      .shd .sh-fin-value { font-size:clamp(14px,1.6vw,21px);font-weight:900;white-space:normal;overflow-wrap:anywhere;margin-top:3px; }
      .shd .sh-main-grid { display:grid;grid-template-columns:1.35fr .9fr 1.05fr;gap:12px;align-items:start; }
      .shd .sh-panel { overflow:hidden; }
      .shd .sh-panel-head { background:var(--sh-green);color:white;padding:11px 13px;
        display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14px;font-weight:850; }
      .shd .sh-panel-head.orange { background:linear-gradient(90deg,#f28c28,#ff7900); }
      .shd .sh-panel-head span { display:flex;align-items:center;gap:8px; }
      .shd .sh-panel-body { padding:11px; }
      .shd .sh-select { border:1px solid #d8dee6;border-radius:8px;background:white;
        padding:7px 9px;color:#172033;font:inherit;font-size:12px;max-width:145px; }
      .shd .sh-table-wrap { overflow-x:auto; }
      .shd table { width:100%;border-collapse:collapse;font-size:12px; }
      .shd th { background:#e7f0e4;color:#18291b;text-align:left;font-weight:850; }
      .shd th,.shd td { border:1px solid #e2e6e9;padding:9px 8px;white-space:nowrap; }
      .shd td:nth-child(n+2),.shd th:nth-child(n+2) { text-align:center; }
      .shd .sh-balance { background:#e0f1dc;padding:11px 13px;display:flex;
        justify-content:space-between;gap:10px;font-weight:900;color:#163b1d; }
      .shd .sh-donut-area { display:flex;align-items:center;justify-content:center;gap:17px;padding:14px 4px; }
      .shd .sh-donut { width:158px;height:158px;border-radius:50%;display:grid;place-items:center;
        background:conic-gradient(#229b4a var(--sh-percent,0%),#ff941e 0);position:relative;flex:0 0 auto; }
      .shd .sh-donut:before { content:"";position:absolute;width:108px;height:108px;border-radius:50%;background:#fff; }
      .shd .sh-donut-center { position:relative;text-align:center;font-size:12px;font-weight:700; }
      .shd .sh-donut-center strong { display:block;font-size:26px; }
      .shd .sh-legend { font-size:12px;line-height:1.55; }
      .shd .sh-legend div { margin:7px 0; }
      .shd .sh-dot { display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px; }
      .shd .sh-progress { height:10px;background:#e2e6eb;border-radius:20px;overflow:hidden;margin:2px 0 4px; }
      .shd .sh-progress span { display:block;height:100%;background:#24984b;border-radius:20px; }
      .shd .sh-alert-list { padding:5px 8px 8px; }
      .shd .sh-alert { width:100%;border:0;border-bottom:1px solid #e7e8e8;
        display:flex;align-items:center;gap:9px;text-align:left;padding:9px 5px;
        background:#fff;cursor:pointer;color:inherit;font:inherit; }
      .shd .sh-alert:last-child { border-bottom:0; }
      .shd .sh-alert:hover { background:#fafbf8; }
      .shd .sh-alert-icon { width:42px;height:42px;flex:0 0 42px;border-radius:12px;
        display:grid;place-items:center;font-size:20px;background:#e8f3e5; }
      .shd .sh-alert:nth-child(2) .sh-alert-icon { background:#fff0d8; }
      .shd .sh-alert:nth-child(3) .sh-alert-icon { background:#e8f0ff; }
      .shd .sh-alert:nth-child(4) .sh-alert-icon { background:#f0eaff; }
      .shd .sh-alert:nth-child(5) .sh-alert-icon { background:#f2f4e5; }
      .shd .sh-alert-copy { flex:1;min-width:0; }
      .shd .sh-alert-copy strong { display:block;font-size:11px;font-weight:900; }
      .shd .sh-alert-copy small { display:block;font-size:11px;color:#586273;margin-top:2px; }
      .shd .sh-alert-go { white-space:nowrap;font-size:11px;color:#33451e;font-weight:750; }
      .shd .sh-bottom-grid { display:grid;grid-template-columns:1.35fr 2fr;gap:12px;margin-top:12px; }
      .shd .sh-change { background:#eaf1ff;border:1px solid #bfd0ff;border-radius:10px;padding:12px;
        font-size:12px;line-height:1.55; }
      .shd .sh-actions { display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;padding:10px; }
      .shd .sh-action { min-height:82px;border:1px solid #e3e8e5;border-radius:12px;
        background:#f1f8f1;display:flex;flex-direction:column;align-items:center;
        justify-content:center;gap:4px;font:inherit;font-size:12px;font-weight:850;
        color:#172033;cursor:pointer;padding:8px 4px; }
      .shd .sh-action:nth-child(2){background:#fff6e5}
      .shd .sh-action:nth-child(3){background:#edf3ff}
      .shd .sh-action:nth-child(4){background:#f6edff}
      .shd .sh-action:nth-child(5){background:#eef8ef}
      .shd .sh-action:nth-child(6){background:#fff1e8}
      .shd .sh-action span:first-child { font-size:25px; }
      .shd .sh-empty { color:var(--sh-muted);font-size:12px;padding:12px;text-align:center; }
      .shd .sh-modal-backdrop { position:fixed;inset:0;background:rgba(15,23,42,.48);z-index:99999;
        display:flex;align-items:center;justify-content:center;padding:15px; }
      .shd .sh-modal { width:min(760px,100%);max-height:85vh;overflow:auto;background:white;
        border-radius:14px;box-shadow:0 15px 50px rgba(0,0,0,.22); }
      .shd .sh-modal-head { display:flex;justify-content:space-between;align-items:center;
        padding:14px 16px;background:var(--sh-green);color:white;font-weight:850; }
      .shd .sh-modal-close { border:0;background:transparent;color:white;font-size:24px;cursor:pointer; }
      .shd .sh-modal-content { padding:14px; }
      .shd .sh-modal-content .sh-table-wrap { max-height:55vh;overflow:auto; }
      .shd .sh-pill { display:inline-block;padding:4px 8px;border-radius:20px;font-size:10px;font-weight:850; }
      .shd .sh-pill.red { background:#ffe7e7;color:#a21b1b; }
      .shd .sh-pill.yellow { background:#fff2d5;color:#8b5b00; }
      .shd .sh-pill.green { background:#e3f5e8;color:#176b31; }
      @media(max-width:1050px){.shd .sh-main-grid{grid-template-columns:1fr 1fr}.shd .sh-alert-panel{grid-column:1/-1}.shd .sh-bottom-grid{grid-template-columns:1fr}.shd .sh-actions{grid-template-columns:repeat(3,1fr)}}
      @media(max-width:650px){.shd .sh-hero{min-height:118px;padding:16px 10px}.shd .sh-hero h2{font-size:18px}.shd .sh-hero p{font-size:14px}
        .shd .sh-stats{gap:6px}.shd .sh-stat{padding:9px 7px;gap:6px;flex-direction:column;text-align:center}
        .shd .sh-icon{width:39px;height:39px;flex-basis:39px;font-size:20px}.shd .sh-label{font-size:10px}
        .shd .sh-value{font-size:20px}.shd .sh-finance-cards{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
        .shd .sh-fin{padding:9px;gap:7px}.shd .sh-fin .sh-icon{width:38px;height:38px;flex-basis:38px;font-size:19px}
        .shd .sh-fin-value{font-size:13px}.shd .sh-main-grid{grid-template-columns:1fr}.shd .sh-alert-panel{grid-column:auto}
        .shd .sh-donut-area{gap:10px}.shd .sh-donut{width:135px;height:135px}.shd .sh-donut:before{width:92px;height:92px}
        .shd .sh-bottom-grid{grid-template-columns:1fr}.shd .sh-actions{grid-template-columns:repeat(3,1fr);gap:6px}
        .shd .sh-action{min-height:74px;font-size:11px}.shd .sh-panel-head{font-size:12px}.shd th,.shd td{padding:8px 6px}}
    `;
    document.head.appendChild(style);
  }

  function getStatus(donor) {
    const pledged = Number(donor.pledged || donor.promise || 0);
    const paid = Number(donor.paid || donor.contributed || 0);
    if (pledged <= 0) return paid > 0 ? "Amechangia" : "Hajaanza";
    if (paid >= pledged) return "Amekamilisha";
    if (paid > 0) return "Sehemu";
    return "Hajaanza";
  }

  function renderShereheDashboard(workspace, data = {}) {
    if (!workspace) {
      console.error("Sherehe: workspace haijapatikana.");
      return;
    }

    injectStyles();
    const d = Object.assign({}, window.shereheData || {}, data || {});
    const event = d.event || {};
    const stats = d.stats || {};
    const finance = d.finance || {};
    const meetings = Array.isArray(d.meetings) ? d.meetings.slice() : [];
    const donors = Array.isArray(d.donors) ? d.donors : [];
    const changes = Array.isArray(d.changes) ? d.changes : [];
    const actions = d.actions || {};

    const eventType = String(event.type || "SHEREHE MAALUMU").toUpperCase();
    const person = event.personName || event.title || "Jina la mwenye tukio";
    const eventTitle = event.displayTitle ||
      (eventType === "NDOA" ? "NDOA YA " + person :
       eventType === "SEND OFF" ? "SEND OFF YA " + person :
       "SHEREHE MAALUMU YA " + person);
    const eventDate = dateText(event.date);
    const today = new Date();
    today.setHours(0,0,0,0);
    const eventDay = parseDate(event.date);
    const daysLeft = eventDay ? Math.ceil((eventDay.getTime() - today.getTime()) / 86400000) : null;

    const pledged = Number(finance.pledges || 0);
    const contributions = Number(finance.contributions || 0);
    const expenses = Number(finance.expenses || 0);
    const budget = Number(finance.budget || 0);
    const balance = contributions - expenses;
    const percent = pledged > 0 ? Math.max(0, Math.min(100, (contributions / pledged) * 100)) : 0;
    const incompleteDonors = donors.filter(x => {
      const p = Number(x.pledged || x.promise || 0);
      const paid = Number(x.paid || x.contributed || 0);
      return p > paid;
    });

    const meetingDates = [...new Set(meetings.map(m => isoDate(m.date)).filter(Boolean))]
      .sort((a,b) => b.localeCompare(a));
    const selectedMeeting = meetingDates[0] || "";
    const rowsForDate = (date) => {
      const meeting = meetings.find(m => isoDate(m.date) === date);
      return meeting && Array.isArray(meeting.contributions) ? meeting.contributions : [];
    };

    const statCards = [
      { label:"WALIOAHIDI", value:stats.pledgedPeople, icon:"👥" },
      { label:"WALIOCHANGIA", value:stats.contributors, icon:"🤲" },
      { label:"WAALIKWA", value:stats.invitees, icon:"👨‍👩‍👧‍👦" }
    ];
    const financeCards = [
      { label:"AHADI", value:pledged, icon:"🤝" },
      { label:"MICHANGO", value:contributions, icon:"🪙" },
      { label:"MATUMIZI", value:expenses, icon:"💼" },
      { label:"BAJETI", value:budget, icon:"🧮" }
    ];

    workspace.innerHTML = `
      <div class="shd">
        <section class="sh-hero">
          <div class="sh-hero-inner">
            <div class="sh-hero-icon">${eventType === "NDOA" ? "💍" : eventType === "SEND OFF" ? "🎉" : "🎊"}</div>
            <h2>${escapeHTML(eventTitle)}</h2>
            <p>📅 Tarehe: ${escapeHTML(eventDate)}</p>
            <small>${escapeHTML(event.venue || "Pamoja milele...")}</small>
          </div>
        </section>

        <div class="sh-section-title">📊 TAKWIMU</div>
        <section class="sh-stats">
          ${statCards.map(x => `<div class="sh-card sh-stat"><div class="sh-icon">${x.icon}</div><div><div class="sh-label">${x.label}</div><div class="sh-value">${number(x.value)}</div></div></div>`).join("")}
        </section>

        <div class="sh-section-title">💰 MUHTASARI WA FEDHA</div>
        <section class="sh-finance-cards">
          ${financeCards.map(x => `<div class="sh-card sh-fin"><div class="sh-icon">${x.icon}</div><div><div class="sh-label">${x.label}</div><div class="sh-fin-value">${money(x.value)}</div></div></div>`).join("")}
        </section>

        <section class="sh-main-grid">
          <div class="sh-card sh-panel">
            <div class="sh-panel-head"><span>▥ MUHTASARI WA FEDHA</span>
              <select class="sh-select" id="shMeetingDate" aria-label="Chagua tarehe ya kikao">
                ${meetingDates.length ? meetingDates.map(x => `<option value="${x}" ${x===selectedMeeting?"selected":""}>${dateText(x)}</option>`).join("") : `<option value="">Hakuna kikao kilichorekodiwa</option>`}
              </select>
            </div>
            <div id="shMeetingTable">
              ${buildMeetingTable(rowsForDate(selectedMeeting), selectedMeeting)}
            </div>
          </div>

          <div class="sh-card sh-panel">
            <div class="sh-panel-head"><span>◔ HALI YA MICHANGO</span></div>
            <div class="sh-panel-body">
              <div class="sh-donut-area">
                <div class="sh-donut" style="--sh-percent:${percent}%">
                  <div class="sh-donut-center"><strong>${Math.round(percent)}%</strong>Utekelezaji</div>
                </div>
                <div class="sh-legend">
                  <div><span class="sh-dot" style="background:#229b4a"></span>Michango<br><b>${money(contributions)}</b></div>
                  <div><span class="sh-dot" style="background:#ff941e"></span>Bado<br><b>${money(Math.max(0, pledged-contributions))}</b></div>
                </div>
              </div>
              <div class="sh-progress"><span style="width:${percent}%"></span></div>
              <div style="font-size:11px;color:#687385;text-align:center">${pledged ? "Asilimia ya ahadi zilizolipwa" : "Weka ahadi na michango ili kuona maendeleo."}</div>
            </div>
          </div>

          <div class="sh-card sh-panel sh-alert-panel">
            <div class="sh-panel-head orange"><span>⚠ TAHADHARI</span><span>⌃</span></div>
            <div class="sh-alert-list">
              <button class="sh-alert" type="button" data-alert="days">
                <span class="sh-alert-icon">📅</span><span class="sh-alert-copy"><strong>ZIMEBAKI SIKU</strong><small>${daysLeft === null ? "Tarehe ya tukio haijawekwa" : daysLeft < 0 ? "Tarehe ya tukio imepita" : `<b>${daysLeft}</b> kabla ya tukio`}</small></span><span class="sh-alert-go">Tazama ›</span>
              </button>
              <button class="sh-alert" type="button" data-alert="donors">
                <span class="sh-alert-icon">🪙</span><span class="sh-alert-copy"><strong>WAKUMBUSHO WA MICHANGO</strong><small>Watu <b>${incompleteDonors.length}</b> hawajakamilisha ahadi zao</small></span><span class="sh-alert-go">Tazama ›</span>
              </button>
              <button class="sh-alert" type="button" data-alert="deadline">
                <span class="sh-alert-icon">🗓️</span><span class="sh-alert-copy"><strong>MWISHO WA KUPOKEA MICHANGO</strong><small>${event.contributionDeadline ? dateText(event.contributionDeadline) : "Tarehe haijawekwa"}</small></span><span class="sh-alert-go">Tazama ›</span>
              </button>
              <button class="sh-alert" type="button" data-alert="changes">
                <span class="sh-alert-icon">ℹ️</span><span class="sh-alert-copy"><strong>MABADILIKO</strong><small>${changes.length ? `${changes.length} mabadiliko mapya` : "Hakuna mabadiliko mapya"}</small></span><span class="sh-alert-go">Tazama ›</span>
              </button>
              <button class="sh-alert" type="button" data-alert="budget">
                <span class="sh-alert-icon">💰</span><span class="sh-alert-copy"><strong>BAJETI</strong><small>${budget > 0 ? `Matumizi: ${Math.round((expenses/budget)*100)}% ya bajeti` : "Bajeti haijawekwa"}</small></span><span class="sh-alert-go">Tazama ›</span>
              </button>
            </div>
          </div>
        </section>

        <section class="sh-bottom-grid">
          <div class="sh-card sh-panel">
            <div class="sh-panel-head"><span>◷ MABADILIKO YA TUKIO</span><span style="font-size:11px">Tazama yote →</span></div>
            <div class="sh-panel-body">
              ${changes.length ? changes.slice(0,2).map(c => `<div class="sh-change" style="margin-bottom:7px"><b>${escapeHTML(dateText(c.date))}</b><br>${escapeHTML(c.title || "Mabadiliko")}: ${escapeHTML(c.detail || "")}</div>`).join("") :
                `<div class="sh-change">ℹ️ Hakuna mabadiliko mapya yaliyorekodiwa.${event.date ? ` Tarehe ya tukio: <b>${escapeHTML(eventDate)}</b>.` : ""}</div>`}
            </div>
          </div>
          <div class="sh-card sh-panel">
            <div class="sh-panel-head"><span>⚡ VITENDO VYA HARAKA</span></div>
            <div class="sh-actions">
              ${[
                ["➕","Sajili<br>Ahadi","onAddPledge","AHADI"],
                ["🪙","Pokea<br>Mchango","onReceiveContribution","MICHANGO"],
                ["📝","Sajili<br>Matumizi","onAddExpense","MATUMIZI"],
                ["👥","Sajili<br>Mgeni","onAddGuest","WAALIKWA"],
                ["🗓️","Rekodi<br>Kikao","onAddMeeting","MIKUTANO"],
                ["📊","Tazama<br>Taarifa","onViewReports","TAARIFA"]
              ].map((a,i)=>`<button type="button" class="sh-action" data-action="${a[2]}" data-module="${a[3]}"><span>${a[0]}</span><span>${a[1]}</span></button>`).join("")}
            </div>
          </div>
        </section>
      </div>
    `;

    function buildMeetingTable(rows, date) {
      const content = rows.length ? rows.map(r => `<tr>
        <td>${escapeHTML(r.type || r.name || "Mchango")}</td>
        <td>${number(r.count)}</td><td>${money(r.amount)}</td><td>${money(r.expense)}</td>
      </tr>`).join("") : `<tr><td colspan="4" class="sh-empty">Hakuna taarifa za michango kwa kikao hiki.</td></tr>`;
      const totalIncome = rows.reduce((s,r)=>s+Number(r.amount||0),0);
      const totalExpense = rows.reduce((s,r)=>s+Number(r.expense||0),0);
      return `<div class="sh-table-wrap"><table><thead><tr><th>Aina ya Mchango</th><th>Idadi</th><th>Kiasi</th><th>Matumizi</th></tr></thead><tbody>${content}</tbody></table></div>
        <div class="sh-balance"><span>SALIO:</span><span>${money(totalIncome-totalExpense)}</span></div>
        <div style="padding:6px 11px;color:#687385;font-size:10px">Tarehe ya kikao: ${date ? escapeHTML(dateText(date)) : "Haijawekwa"}</div>`;
    }

    const dateSelect = workspace.querySelector("#shMeetingDate");
    if (dateSelect) dateSelect.addEventListener("change", () => {
      const rows = rowsForDate(dateSelect.value);
      workspace.querySelector("#shMeetingTable").innerHTML = buildMeetingTable(rows, dateSelect.value);
    });

    workspace.querySelectorAll("[data-alert]").forEach(button => {
      button.addEventListener("click", () => openAlert(button.dataset.alert));
    });

    workspace.querySelectorAll("[data-action]").forEach(button => {
      button.addEventListener("click", () => {
        const key = button.dataset.action;
        if (typeof actions[key] === "function") {
          actions[key]({ event, data:d, module:button.dataset.module });
        } else if (typeof window.openModuleFromDashboard === "function") {
          window.openModuleFromDashboard(button.dataset.module);
        } else {
          showModal("VITENDO VYA HARAKA", `<p>Sehemu ya <b>${escapeHTML(button.dataset.module)}</b> itaunganishwa na menu yake baada ya kuandaa modules/sheets.</p>`);
        }
      });
    });

    function showModal(title, html) {
      const old = workspace.querySelector(".sh-modal-backdrop");
      if (old) old.remove();
      const wrap = document.createElement("div");
      wrap.className = "sh-modal-backdrop";
      wrap.innerHTML = `<div class="sh-modal" role="dialog" aria-modal="true">
        <div class="sh-modal-head"><span>${escapeHTML(title)}</span><button class="sh-modal-close" type="button" aria-label="Funga">×</button></div>
        <div class="sh-modal-content">${html}</div></div>`;
      workspace.querySelector(".shd").appendChild(wrap);
      wrap.querySelector(".sh-modal-close").addEventListener("click",()=>wrap.remove());
      wrap.addEventListener("click",e=>{if(e.target===wrap)wrap.remove();});
    }

    function openAlert(type) {
      if (type === "donors") {
        const rows = incompleteDonors.length ? incompleteDonors.map(x => {
          const p = Number(x.pledged || x.promise || 0);
          const paid = Number(x.paid || x.contributed || 0);
          const remain = Math.max(0,p-paid);
          const status = getStatus(x);
          return `<tr><td>${escapeHTML(x.name || "Bila jina")}<br><small>${escapeHTML(x.phone || "")}</small></td>
            <td>${money(p)}</td><td>${money(paid)}</td><td><b>${money(remain)}</b></td>
            <td><span class="sh-pill ${paid>0?"yellow":"red"}">${status}</span></td></tr>`;
        }).join("") : `<tr><td colspan="5" class="sh-empty">Hakuna mchangiaji mwenye ahadi ambayo haijakamilika.</td></tr>`;
        showModal("WACHANGIAJI AMBAO HAWAJAKAMILISHA", `<div class="sh-table-wrap"><table><thead><tr><th>Jina / Simu</th><th>Ahadi</th><th>Amelipa</th><th>Baki</th><th>Hali</th></tr></thead><tbody>${rows}</tbody></table></div>`);
      } else if (type === "changes") {
        const html = changes.length ? changes.map(c=>`<div class="sh-change" style="margin-bottom:8px"><b>${escapeHTML(dateText(c.date))}</b><br><b>${escapeHTML(c.title||"Mabadiliko")}</b><br>${escapeHTML(c.detail||"")}</div>`).join("") : `<p>Hakuna mabadiliko yaliyorekodiwa.</p>`;
        showModal("MABADILIKO YA TUKIO", html);
      } else if (type === "days") {
        showModal("MUDA ULIOBAKI", `<p>${daysLeft === null ? "Tarehe ya tukio haijawekwa." : daysLeft < 0 ? "Tarehe ya tukio imepita." : `Zimebaki <b>${daysLeft} siku</b> kabla ya tukio la ${escapeHTML(eventDate)}.`}</p>`);
      } else if (type === "deadline") {
        showModal("MWISHO WA KUPOKEA MICHANGO", `<p>${event.contributionDeadline ? `Mwisho wa kupokea michango ni <b>${escapeHTML(dateText(event.contributionDeadline))}</b>.` : "Tarehe ya mwisho ya kupokea michango haijawekwa."}</p>`);
      } else if (type === "budget") {
        const used = budget > 0 ? (expenses/budget)*100 : 0;
        showModal("HALI YA BAJETI", `<p>Bajeti: <b>${money(budget)}</b></p><p>Matumizi: <b>${money(expenses)}</b></p><p>Salio la bajeti: <b>${money(budget-expenses)}</b></p><p>${budget && expenses>budget ? "⚠️ Matumizi yamezidi bajeti!" : budget ? `Matumizi ni ${Math.round(used)}% ya bajeti.` : "Weka bajeti ili kufuatilia matumizi."}</p>`);
      }
    }
  }

  window.renderShereheDashboard = renderShereheDashboard;
})();
