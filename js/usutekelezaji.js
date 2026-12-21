/* ================================
   USAIDIZI - UTEKELEZAJI SMART MODULE
   FILE: usutekelezaji.js
   VERSION: 1.0.0
   ================================ */
(function () {
  "use strict";

  const CONFIG = {
    blue: "#0077B6",
    orange: "#f28c28",
    background: "#f4f6f8",
    storageKey: "usaidizi_utekelezaji_records_v1"
  };

  const STATUSES = [
    "ODA MPYA",
    "INASUBIRI",
    "INAENDELEA",
    "IMEKAMILIKA",
    "IMESITISHWA",
    "IMESHAWASILISHWA"
  ];

  const STATUS_CLASS = {
    "ODA MPYA": "new",
    "INASUBIRI": "waiting",
    "INAENDELEA": "progress",
    "IMEKAMILIKA": "done",
    "IMESITISHWA": "stopped",
    "IMESHAWASILISHWA": "delivered"
  };

  let records = [];
  let activeWorkspace = null;
  let searchTerm = "";
  let historyFilter = "ZOTE";
  let currentView = "home";
  let editingId = null;

  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const safe = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));

  const money = value => "TZS " + Number(value || 0).toLocaleString("en-US");

  function loadRecords() {
    try {
      const saved = JSON.parse(localStorage.getItem(CONFIG.storageKey) || "[]");
      records = Array.isArray(saved) ? saved : [];
    } catch (error) {
      console.warn("USAIDIZI UTEKELEZAJI: Imeshindwa kusoma kumbukumbu.", error);
      records = [];
    }
  }

  function saveRecords() {
    try {
      localStorage.setItem(CONFIG.storageKey, JSON.stringify(records));
      publishData();
      return true;
    } catch (error) {
      alert("Imeshindikana kuhifadhi taarifa. Hakikisha nafasi ya simu/browser inaruhusu kuhifadhi data.");
      console.error(error);
      return false;
    }
  }

  function makeId() {
    const now = new Date();
    const stamp = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")
    ].join("");
    const serial = String(Date.now()).slice(-6);
    return `US-${stamp}-${serial}`;
  }

  function publishData() {
    const orders = records.filter(r => r.recordType === "ODA MPYA" || r.status === "ODA MPYA");
    const activities = records.filter(r => r.status !== "ODA MPYA");

    window.usUtekelezajiData = {
      records: records.slice(),
      orders: orders.map(r => ({ ...r })),
      activities: activities.map(r => ({
        ...r,
        date: r.date,
        description: r.description,
        status: r.status,
        user: r.staff
      }))
    };

    document.dispatchEvent(new CustomEvent("usaidizi:utekelezaji-updated", {
      detail: window.usUtekelezajiData
    }));

    if (typeof window.onUsUtekelezajiChange === "function") {
      window.onUsUtekelezajiChange(window.usUtekelezajiData);
    }
  }

  function addStyles() {
    if (document.getElementById("usUtekelezajiStyles")) return;

    const style = document.createElement("style");
    style.id = "usUtekelezajiStyles";
    style.textContent = `
      #usUtekelezajiRoot{font-family:Arial,sans-serif;color:#172018;width:100%;box-sizing:border-box}
      #usUtekelezajiRoot *{box-sizing:border-box}
      #usUtekelezajiRoot .us-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:${CONFIG.blue};color:#fff;padding:15px 17px;border-radius:12px;margin-bottom:14px}
      #usUtekelezajiRoot .us-head h2{margin:0;font-size:clamp(17px,2.4vw,23px)}
      #usUtekelezajiRoot .us-head p{margin:5px 0 0;font-size:12px;opacity:.9}
      #usUtekelezajiRoot .us-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
      #usUtekelezajiRoot button,#usUtekelezajiRoot input,#usUtekelezajiRoot select,#usUtekelezajiRoot textarea{font:inherit}
      #usUtekelezajiRoot .us-btn{border:0;border-radius:8px;padding:10px 14px;font-size:12px;font-weight:800;cursor:pointer}
      #usUtekelezajiRoot .us-btn-primary{background:${CONFIG.orange};color:#fff}
      #usUtekelezajiRoot .us-btn-light{background:#fff;color:${CONFIG.blue};border:1px solid #dbe4e9}
      #usUtekelezajiRoot .us-btn-dark{background:${CONFIG.blue};color:#fff}
      #usUtekelezajiRoot .us-toolbar{display:grid;grid-template-columns:minmax(180px,1fr) auto auto;gap:8px;margin-bottom:14px}
      #usUtekelezajiRoot .us-search{width:100%;padding:11px 12px;border:1px solid #d5ddd9;border-radius:8px;background:#fff;outline:none}
      #usUtekelezajiRoot .us-search:focus,#usUtekelezajiRoot .us-field input:focus,#usUtekelezajiRoot .us-field select:focus,#usUtekelezajiRoot .us-field textarea:focus{border-color:${CONFIG.blue};box-shadow:0 0 0 2px #0077b618}
      #usUtekelezajiRoot .us-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin-bottom:14px}
      #usUtekelezajiRoot .us-stat{background:#fff;border:1px solid #e3e8e4;border-left:4px solid ${CONFIG.blue};border-radius:10px;padding:12px;min-width:0;box-shadow:0 2px 6px #00000008}
      #usUtekelezajiRoot .us-stat:nth-child(2){border-left-color:${CONFIG.orange}}
      #usUtekelezajiRoot .us-stat:nth-child(3){border-left-color:#299447}
      #usUtekelezajiRoot .us-stat:nth-child(4){border-left-color:#8744b5}
      #usUtekelezajiRoot .us-stat span{display:block;color:#657067;font-size:10px;font-weight:800;line-height:1.4}
      #usUtekelezajiRoot .us-stat strong{display:block;margin-top:6px;font-size:21px;overflow-wrap:anywhere}
      #usUtekelezajiRoot .us-panel{background:#fff;border:1px solid #e1e6e1;border-radius:11px;overflow:hidden;box-shadow:0 2px 7px #00000008}
      #usUtekelezajiRoot .us-panel-title{padding:12px 14px;background:#f5f8f6;border-bottom:1px solid #e6ebe6;font-size:13px;font-weight:800;display:flex;justify-content:space-between;gap:10px;align-items:center}
      #usUtekelezajiRoot .us-table-wrap{width:100%;overflow:auto}
      #usUtekelezajiRoot table{width:100%;border-collapse:collapse;min-width:850px;font-size:12px}
      #usUtekelezajiRoot th,#usUtekelezajiRoot td{padding:10px 9px;text-align:left;border-bottom:1px solid #edf0ed;white-space:nowrap}
      #usUtekelezajiRoot th{background:#f8faf8;color:#4d594f;font-size:10px}
      #usUtekelezajiRoot .us-status{display:inline-block;border-radius:20px;padding:5px 9px;font-size:10px;font-weight:800}
      #usUtekelezajiRoot .us-status.new{background:#e5f1ff;color:#1264a3}
      #usUtekelezajiRoot .us-status.waiting{background:#fff4ce;color:#8b6900}
      #usUtekelezajiRoot .us-status.progress{background:#ffead9;color:#b45a0b}
      #usUtekelezajiRoot .us-status.done{background:#e1f4e5;color:#21833a}
      #usUtekelezajiRoot .us-status.stopped{background:#ffe5e5;color:#b42318}
      #usUtekelezajiRoot .us-status.delivered{background:#f0e6ff;color:#7040a0}
      #usUtekelezajiRoot .us-row-actions{display:flex;gap:5px}
      #usUtekelezajiRoot .us-small-btn{border:1px solid #dce4dd;background:#fff;border-radius:6px;padding:6px 8px;font-size:10px;font-weight:700;cursor:pointer}
      #usUtekelezajiRoot .us-empty{text-align:center;padding:28px 12px;color:#778078;font-size:13px}
      #usUtekelezajiRoot .us-filter{border:1px solid #d7dfd8;background:#fff;border-radius:7px;padding:7px 9px;font-size:11px}
      #usUtekelezajiRoot .us-modal{position:fixed;inset:0;background:#0008;z-index:100000;display:flex;align-items:center;justify-content:center;padding:12px}
      #usUtekelezajiRoot .us-modal-box{width:min(760px,100%);max-height:94vh;overflow:auto;background:#fff;border-radius:13px;box-shadow:0 15px 45px #0004}
      #usUtekelezajiRoot .us-modal-head{position:sticky;top:0;z-index:2;background:${CONFIG.blue};color:#fff;padding:13px 16px;display:flex;justify-content:space-between;align-items:center}
      #usUtekelezajiRoot .us-modal-head h3{margin:0;font-size:15px}
      #usUtekelezajiRoot .us-close{border:0;background:transparent;color:#fff;font-size:25px;cursor:pointer;line-height:1}
      #usUtekelezajiRoot .us-form{padding:15px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      #usUtekelezajiRoot .us-field{min-width:0}
      #usUtekelezajiRoot .us-field.full{grid-column:1/-1}
      #usUtekelezajiRoot .us-field label{display:block;font-size:11px;font-weight:800;margin-bottom:6px;color:#354238}
      #usUtekelezajiRoot .us-field input,#usUtekelezajiRoot .us-field select,#usUtekelezajiRoot .us-field textarea{width:100%;padding:10px;border:1px solid #d5ddd7;border-radius:7px;background:#fff;min-width:0;color:#202820;font-size:13px}
      #usUtekelezajiRoot .us-field textarea{min-height:75px;resize:vertical}
      #usUtekelezajiRoot .us-field input[readonly]{background:#f1f4f2;color:#657067}
      #usUtekelezajiRoot .us-form-foot{grid-column:1/-1;display:flex;justify-content:flex-end;gap:8px;padding-top:5px;flex-wrap:wrap}
      #usUtekelezajiRoot .us-detail{padding:15px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
      #usUtekelezajiRoot .us-detail-item{padding:10px;background:#f7f9f7;border-radius:8px;min-width:0}
      #usUtekelezajiRoot .us-detail-item span{display:block;color:#68736a;font-size:10px;font-weight:700;margin-bottom:5px}
      #usUtekelezajiRoot .us-detail-item strong{font-size:13px;overflow-wrap:anywhere}
      #usUtekelezajiRoot .us-modal-actions{padding:0 15px 15px;display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}
      @media(max-width:700px){
        #usUtekelezajiRoot .us-toolbar{grid-template-columns:minmax(0,1fr) auto auto;gap:5px}
        #usUtekelezajiRoot .us-btn{padding:10px 9px;font-size:11px}
        #usUtekelezajiRoot .us-stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
        #usUtekelezajiRoot .us-stat{padding:10px}
        #usUtekelezajiRoot .us-stat strong{font-size:18px}
        #usUtekelezajiRoot .us-form{grid-template-columns:1fr;gap:10px;padding:12px}
        #usUtekelezajiRoot .us-field.full{grid-column:auto}
        #usUtekelezajiRoot .us-detail{grid-template-columns:1fr}
      }
      @media(max-width:360px){
        #usUtekelezajiRoot .us-toolbar{grid-template-columns:1fr 1fr}
        #usUtekelezajiRoot .us-toolbar .us-search{grid-column:1/-1}
      }
    `;
    document.head.appendChild(style);
  }

  function statusBadge(status) {
    const key = STATUS_CLASS[status] || "new";
    return `<span class="us-status ${key}">${safe(status || "Haijawekwa")}</span>`;
  }

  function filteredRecords() {
    const q = searchTerm.trim().toLowerCase();
    return records.filter(r => {
      const matchesText = !q || [
        r.id, r.date, r.customer, r.phone, r.customerType, r.need,
        r.description, r.staff, r.recordType, r.status
      ].join(" ").toLowerCase().includes(q);

      const matchesStatus = historyFilter === "ZOTE" || r.status === historyFilter;
      return matchesText && matchesStatus;
    }).sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  }

  function tableMarkup(rows) {
    if (!rows.length) return `<div class="us-empty">Hakuna taarifa zilizopatikana.</div>`;

    return `<div class="us-table-wrap"><table>
      <thead><tr>
        <th>ID</th><th>TAREHE</th><th>JINA LA MTEJA</th><th>SIMU</th>
        <th>AINA YA REKODI</th><th>MAHITAJI</th><th>THAMANI</th>
        <th>GHARAMA ZA HUDUMA</th><th>HALI</th><th>VITENDO</th>
      </tr></thead>
      <tbody>${rows.map(r => `<tr>
        <td>${safe(r.id)}</td>
        <td>${safe(r.date)}</td>
        <td>${safe(r.customer)}</td>
        <td>${safe(r.phone)}</td>
        <td>${safe(r.recordType)}</td>
        <td>${safe(r.need)}</td>
        <td>${money(r.value)}</td>
        <td>${money(r.serviceCost)}</td>
        <td>${statusBadge(r.status)}</td>
        <td><div class="us-row-actions">
          <button class="us-small-btn" data-action="view" data-id="${safe(r.id)}">Angalia</button>
          <button class="us-small-btn" data-action="edit" data-id="${safe(r.id)}">Hariri</button>
        </div></td>
      </tr>`).join("")}</tbody>
    </table></div>`;
  }

  function renderHome() {
    const orders = records.filter(r => r.status === "ODA MPYA").length;
    const progressing = records.filter(r => r.status === "INAENDELEA").length;
    const completed = records.filter(r => r.status === "IMEKAMILIKA" || r.status === "IMESHAWASILISHWA").length;
    const pending = records.filter(r => r.status === "INASUBIRI").length;

    return `
      <div class="us-head">
        <div><h2>UTEKELEZAJI WA HUDUMA</h2><p>Usajili, ufuatiliaji wa oda na utekelezaji wa kazi</p></div>
        <div class="us-actions"><button class="us-btn us-btn-light" data-action="home">Muhtasari</button></div>
      </div>
      <div class="us-toolbar">
        <input class="us-search" id="usSearch" type="search" placeholder="Search kwa ID, jina la mteja au simu..." value="${safe(searchTerm)}">
        <button class="us-btn us-btn-primary" data-action="new">＋ NEW</button>
        <button class="us-btn us-btn-light" data-action="history">HISTORY</button>
      </div>
      <div class="us-stats">
        <div class="us-stat"><span>ODA MPYA</span><strong>${orders}</strong></div>
        <div class="us-stat"><span>ZINAZOENDELEA</span><strong>${progressing}</strong></div>
        <div class="us-stat"><span>ZINAZOSUBIRI</span><strong>${pending}</strong></div>
        <div class="us-stat"><span>ZILIZOKAMILIKA</span><strong>${completed}</strong></div>
      </div>
      <section class="us-panel">
        <div class="us-panel-title"><span>TAARIFA ZA HIVI KARIBUNI</span><span style="font-size:10px;color:#68736a">${records.length} jumla</span></div>
        ${tableMarkup(filteredRecords().slice(0, 8))}
      </section>`;
  }

  function renderHistory() {
    return `
      <div class="us-head">
        <div><h2>HISTORY - KUMBUKUMBU</h2><p>Oda na kazi zote zilizosajiliwa</p></div>
        <div class="us-actions"><button class="us-btn us-btn-light" data-action="home">← Rudi</button><button class="us-btn us-btn-primary" data-action="new">＋ NEW</button></div>
      </div>
      <div class="us-toolbar">
        <input class="us-search" id="usSearch" type="search" placeholder="Tafuta ID, mteja, simu, mhudumu..." value="${safe(searchTerm)}">
        <select class="us-filter" id="usHistoryFilter">
          <option value="ZOTE">Hali zote</option>
          ${STATUSES.map(s => `<option value="${s}" ${historyFilter === s ? "selected" : ""}>${s}</option>`).join("")}
        </select>
        <button class="us-btn us-btn-light" data-action="home">Funga</button>
      </div>
      <section class="us-panel">
        <div class="us-panel-title">REKODI ZOTE <span style="font-size:10px;color:#68736a">${filteredRecords().length} rekodi</span></div>
        ${tableMarkup(filteredRecords())}
      </section>`;
  }

  function render() {
    const root = document.getElementById("usUtekelezajiRoot");
    if (!root) return;
    root.innerHTML = currentView === "history" ? renderHistory() : renderHome();
    bindRootEvents(root);
  }

  function openForm(record) {
    editingId = record ? record.id : null;
    const r = record || {
      id: makeId(), date: todayISO(), customer: "", phone: "",
      customerType: "Mtu Binafsi", recordType: "ODA MPYA", need: "Usimamizi",
      description: "", quantity: "", value: "", serviceCost: "",
      status: "ODA MPYA", staff: ""
    };

    const host = document.getElementById("usUtekelezajiModalHost");
    if (!host) return;

    host.innerHTML = `
      <div class="us-modal" id="usFormModal">
        <div class="us-modal-box">
          <div class="us-modal-head"><h3>${record ? "HARIRI TAARIFA" : "FOMU MPYA"}</h3><button class="us-close" data-action="close-modal">×</button></div>
          <form class="us-form" id="usRecordForm">
            <div class="us-field"><label>ID</label><input name="id" value="${safe(r.id)}" readonly></div>
            <div class="us-field"><label>Tarehe *</label><input name="date" type="date" value="${safe(r.date)}" required></div>
            <div class="us-field"><label>Jina la Mteja *</label><input name="customer" value="${safe(r.customer)}" placeholder="Andika jina la mteja" required></div>
            <div class="us-field"><label>Simu *</label><input name="phone" type="tel" inputmode="tel" value="${safe(r.phone)}" placeholder="Namba ya simu" required></div>
            <div class="us-field"><label>Mteja ni *</label><select name="customerType" required>
              ${["Mtu Binafsi", "Kikundi", "Taasisi"].map(x => `<option ${r.customerType === x ? "selected" : ""}>${x}</option>`).join("")}
            </select></div>
            <div class="us-field"><label>Aina ya Rekodi *</label><select name="recordType" id="usRecordType" required>
              ${["ODA MPYA", "UTEKELEZAJI KAZI"].map(x => `<option ${r.recordType === x ? "selected" : ""}>${x}</option>`).join("")}
            </select></div>
            <div class="us-field"><label>Mahitaji *</label><select name="need" required>
              ${["Usimamizi", "Uratibu"].map(x => `<option ${r.need === x ? "selected" : ""}>${x}</option>`).join("")}
            </select></div>
            <div class="us-field"><label>Hali ya Kazi *</label><select name="status" id="usRecordStatus" required>
              ${STATUSES.map(x => `<option ${r.status === x ? "selected" : ""}>${x}</option>`).join("")}
            </select></div>
            <div class="us-field full"><label>Maelezo</label><textarea name="description" placeholder="Eleza mahitaji au kazi inayotakiwa...">${safe(r.description)}</textarea></div>
            <div class="us-field"><label>Idadi *</label><input name="quantity" type="number" min="0" step="1" inputmode="numeric" value="${safe(r.quantity)}" placeholder="Weka idadi kwa namba" required></div>
            <div class="us-field"><label>Thamani (TZS) *</label><input name="value" type="number" min="0" step="0.01" inputmode="decimal" value="${safe(r.value)}" placeholder="Weka kiasi kwa namba" required></div>
            <div class="us-field"><label>Gharama za Huduma (TZS)</label><input name="serviceCost" type="number" min="0" step="0.01" inputmode="decimal" value="${safe(r.serviceCost)}" placeholder="Weka gharama kwa namba"></div>
            <div class="us-field"><label>Muhudumu (Jina la Muhudumu)</label><input name="staff" value="${safe(r.staff)}" placeholder="Jina la mhudumu"></div>
            <div class="us-form-foot">
              <button type="button" class="us-btn us-btn-light" data-action="close-modal">Funga</button>
              <button type="reset" class="us-btn us-btn-light">Safisha</button>
              <button type="submit" class="us-btn us-btn-primary">HIFADHI TAARIFA</button>
            </div>
          </form>
        </div>
      </div>`;

    host.querySelectorAll('[data-action="close-modal"]').forEach(btn => btn.onclick = closeModal);
    host.querySelector("#usFormModal").addEventListener("click", e => {
      if (e.target.id === "usFormModal") closeModal();
    });

    const typeSelect = host.querySelector("#usRecordType");
    const statusSelect = host.querySelector("#usRecordStatus");
    typeSelect.addEventListener("change", () => {
      if (typeSelect.value === "UTEKELEZAJI KAZI" && statusSelect.value === "ODA MPYA") {
        statusSelect.value = "INASUBIRI";
      } else if (typeSelect.value === "ODA MPYA" && statusSelect.value === "INASUBIRI") {
        statusSelect.value = "ODA MPYA";
      }
    });

    host.querySelector("#usRecordForm").addEventListener("submit", e => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      const data = Object.fromEntries(formData.entries());

      data.id = r.id;
      data.quantity = Number(data.quantity || 0);
      data.value = Number(data.value || 0);
      data.serviceCost = Number(data.serviceCost || 0);
      data.createdAt = record ? (record.createdAt || new Date().toISOString()) : new Date().toISOString();
      data.updatedAt = new Date().toISOString();

      if (!data.customer.trim() || !data.phone.trim() || !data.date) {
        alert("Tafadhali jaza jina la mteja, simu na tarehe.");
        return;
      }

      if (editingId) {
        const index = records.findIndex(x => x.id === editingId);
        if (index >= 0) records[index] = { ...records[index], ...data };
      } else {
        records.unshift(data);
      }

      if (saveRecords()) {
        closeModal();
        render();
      }
    });
  }

  function openDetails(record) {
    const host = document.getElementById("usUtekelezajiModalHost");
    if (!host || !record) return;
    const fields = [
      ["ID", record.id], ["Tarehe", record.date], ["Jina la Mteja", record.customer],
      ["Simu", record.phone], ["Aina ya Mteja", record.customerType],
      ["Aina ya Rekodi", record.recordType], ["Mahitaji", record.need],
      ["Idadi", record.quantity], ["Thamani", money(record.value)],
      ["Gharama za Huduma", money(record.serviceCost)], ["Hali", record.status],
      ["Muhudumu", record.staff], ["Maelezo", record.description]
    ];
    host.innerHTML = `<div class="us-modal" id="usDetailModal"><div class="us-modal-box">
      <div class="us-modal-head"><h3>TAARIFA ZA REKODI</h3><button class="us-close" data-action="close-modal">×</button></div>
      <div class="us-detail">${fields.map(([label, value]) => `<div class="us-detail-item"><span>${safe(label)}</span><strong>${safe(value || "—")}</strong></div>`).join("")}</div>
      <div class="us-modal-actions"><button class="us-btn us-btn-light" data-action="close-modal">Funga</button><button class="us-btn us-btn-primary" data-action="edit" data-id="${safe(record.id)}">Hariri</button></div>
    </div></div>`;
    host.querySelectorAll('[data-action="close-modal"]').forEach(btn => btn.onclick = closeModal);
    host.querySelector('[data-action="edit"]').onclick = () => openForm(record);
    host.querySelector("#usDetailModal").onclick = e => { if (e.target.id === "usDetailModal") closeModal(); };
  }

  function closeModal() {
    const host = document.getElementById("usUtekelezajiModalHost");
    if (host) host.innerHTML = "";
    editingId = null;
  }

  function bindRootEvents(root) {
    const search = root.querySelector("#usSearch");
    if (search) search.addEventListener("input", e => {
      searchTerm = e.target.value;
      const pos = search.selectionStart;
      render();
      const next = root.querySelector("#usSearch");
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });

    const filter = root.querySelector("#usHistoryFilter");
    if (filter) filter.addEventListener("change", e => {
      historyFilter = e.target.value;
      render();
    });

    root.querySelectorAll("[data-action]").forEach(btn => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.action;
        const id = btn.dataset.id;
        if (action === "new") openForm(null);
        if (action === "history") { currentView = "history"; render(); }
        if (action === "home") { currentView = "home"; render(); }
        if (action === "view") openDetails(records.find(r => r.id === id));
        if (action === "edit") openForm(records.find(r => r.id === id));
      });
    });
  }

  window.renderUsUtekelezaji = function (workspace, data = {}) {
    if (!workspace) {
      console.error("USAIDIZI UTEKELEZAJI: workspace haijapatikana.");
      return;
    }
    activeWorkspace = workspace;
    loadRecords();

    // Hiari: leta rekodi za zamani zilizotumwa na dashboard ikiwa localStorage bado haina data.
    if (!records.length && Array.isArray(data.usUtekelezaji)) {
      records = data.usUtekelezaji.slice();
      saveRecords();
    }

    addStyles();
    workspace.innerHTML = `<div id="usUtekelezajiRoot"></div><div id="usUtekelezajiModalHost"></div>`;
    currentView = "home";
    render();
    publishData();
  };

  window.updateUsUtekelezajiData = function () {
    loadRecords();
    render();
    publishData();
  };

  window.getUsUtekelezajiData = function () {
    return {
      records: records.slice(),
      orders: records.filter(r => r.status === "ODA MPYA").map(r => ({ ...r })),
      activities: records.filter(r => r.status !== "ODA MPYA").map(r => ({ ...r }))
    };
  };

})();
