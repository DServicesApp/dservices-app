/* =====================================================
   DSERVICES - BIASHARA DASHBOARD
   File: biashara.js
   VERSION: 2.0
   ===================================================== */

(function () {
  "use strict";

  const STYLE_ID = "biashara-dashboard-styles";

  const MONTHS = [
    "JAN", "FEB", "MAR", "APR", "MEI", "JUN",
    "JUL", "AGO", "SEP", "OKT", "NOV", "DES"
  ];

  const MONTH_NAMES = [
    "Januari", "Februari", "Machi", "Aprili",
    "Mei", "Juni", "Julai", "Agosti",
    "Septemba", "Oktoba", "Novemba", "Desemba"
  ];

  const COLORS = {
    green: "#4B5320",
    greenSoft: "#eef1e6",

    blue: "#2878B8",
    blueSoft: "#eaf3fb",

    orange: "#F28C28",
    orangeSoft: "#fff3e6",

    red: "#D94848",
    redSoft: "#fff0f0",

    maroon: "#800020",

    purple: "#7652A5",
    purpleSoft: "#f3edfa",

    text: "#20252b",
    muted: "#748091",
    border: "#e8ebef",
    background: "#f4f6f8"
  };

  const $ = (root, selector) => root.querySelector(selector);

  const money = value =>
    "Tsh " + Math.round(Number(value) || 0).toLocaleString("en-US");

  const number = value =>
    (Number(value) || 0).toLocaleString("en-US");

  const safe = value =>
    String(value == null ? "" : value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));

  function pick(obj, names, fallback) {
    if (!obj) return fallback;

    for (const name of names) {
      if (
        obj[name] !== undefined &&
        obj[name] !== null &&
        obj[name] !== ""
      ) {
        return obj[name];
      }

      const lower = name.toLowerCase();

      if (
        obj[lower] !== undefined &&
        obj[lower] !== null &&
        obj[lower] !== ""
      ) {
        return obj[lower];
      }
    }

    return fallback;
  }

  function asArray(value) {
    return Array.isArray(value) ? value : [];
  }

  function dateOf(record) {
    const value = pick(record, [
      "DATE",
      "CREATED_AT",
      "SALE_DATE",
      "PURCHASE_DATE",
      "TRANSACTION_DATE",
      "TAREHE"
    ], "");

    if (!value) return null;

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
  }

  function amountOf(record) {
    return Number(pick(record, [
      "TOTAL",
      "TOTAL_AMOUNT",
      "AMOUNT",
      "JUMLA",
      "BEI_JUMLA",
      "SELLING_TOTAL",
      "GRAND_TOTAL"
    ], 0)) || 0;
  }

  function qtyOf(record) {
    return Number(pick(record, [
      "QUANTITY",
      "QTY",
      "KIASI",
      "UNITS",
      "IDADI"
    ], 0)) || 0;
  }

  function unitCost(record) {
    return Number(pick(record, [
      "COST_PRICE",
      "BUYING_PRICE",
      "UNIT_COST",
      "PURCHASE_PRICE",
      "BEI_NUNUA",
      "COST"
    ], 0)) || 0;
  }

  function isCancelled(record) {
    const status = String(
      pick(record, ["STATUS", "HALI"], "")
    ).toUpperCase();

    return [
      "CANCELLED",
      "CANCELED",
      "VOID",
      "IMEFUTWA",
      "CANCEL"
    ].includes(status);
  }

  function getWelcomeName() {
    const sources = [
      window.currentUser,
      window.currentUserData,
      window.user,
      window.DS_CURRENT_USER
    ];

    for (const source of sources) {
      const full = pick(source, [
        "FULL_NAME",
        "fullName",
        "NAME",
        "JINA"
      ], "");

      if (full) {
        const parts = String(full)
          .trim()
          .split(/\s+/)
          .filter(Boolean);

        if (parts.length > 1) {
          return parts[0] + " " + parts[parts.length - 1];
        }

        if (parts.length === 1) return parts[0];
      }
    }

    return "Kalist kalist";
  }

  /* =====================================================
     CSS
     ===================================================== */

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;

    style.textContent = `

      .bd-wrap{
        font-family:Arial,Helvetica,sans-serif;
        color:${COLORS.text};
        margin-top:-12px;
        padding:0 0 22px;
        width:100%;
        box-sizing:border-box;
      }

      .bd-wrap *{
        box-sizing:border-box;
      }

      /* WELCOME */

      .bd-welcome{
        background:#fff;
        border:1px solid ${COLORS.border};
        border-radius:15px;
        padding:16px;
        margin-bottom:14px;
        box-shadow:0 3px 12px rgba(20,30,40,.045);
      }

      .bd-welcome-title{
        font-size:20px;
        font-weight:800;
        color:${COLORS.green};
        margin:0 0 14px;
      }

      /* CONTROLS */

      .bd-controls{
        display:flex;
        flex-wrap:wrap;
        gap:8px;
        align-items:center;
      }

      .bd-select{
        height:38px;
        min-width:92px;
        padding:0 30px 0 11px;
        border:1px solid #dfe3e8;
        border-radius:8px;
        background:#fff;
        color:#20252b;
        font-weight:700;
        font-size:12px;
        outline:none;
      }

      .bd-select:focus{
        border-color:${COLORS.green};
      }

      .bd-action{
        height:38px;
        border:0;
        border-radius:8px;
        padding:0 13px;
        color:#fff;
        font-size:11px;
        font-weight:800;
        cursor:pointer;
        display:inline-flex;
        align-items:center;
        justify-content:center;
        gap:6px;
      }

      .bd-print{
        background:${COLORS.green};
      }

      .bd-pdf{
        background:${COLORS.red};
      }

      .bd-excel{
        background:${COLORS.maroon};
      }

      .bd-action:active{
        transform:scale(.97);
      }

      /* SECTIONS */

      .bd-section{
        margin:15px 0;
      }

      .bd-section-title{
        font-size:14px;
        font-weight:800;
        margin:0 0 10px;
        color:#303740;
      }

      /* CARDS */

      .bd-grid{
        display:grid;
        grid-template-columns:repeat(4,minmax(0,1fr));
        gap:10px;
      }

      .bd-card{
        position:relative;
        overflow:hidden;
        background:#fff;
        border:1px solid ${COLORS.border};
        border-radius:12px;
        padding:13px 12px 12px 15px;
        min-height:91px;
        box-shadow:0 2px 9px rgba(20,30,40,.035);
      }

      .bd-card:before{
        content:"";
        position:absolute;
        left:0;
        top:0;
        bottom:0;
        width:4px;
        background:var(--accent);
      }

      .bd-card:after{
        content:"";
        position:absolute;
        left:0;
        right:0;
        bottom:0;
        height:4px;
        background:var(--accent);
      }

      .bd-card-label{
        font-size:11px;
        font-weight:800;
        color:${COLORS.muted};
        letter-spacing:.25px;
        margin-bottom:9px;
      }

      .bd-card-value{
        font-size:clamp(15px,2vw,20px);
        font-weight:800;
        color:#20252b;
        line-height:1.2;
        overflow-wrap:anywhere;
      }

      .bd-card-note{
        font-size:10px;
        color:${COLORS.muted};
        margin-top:5px;
      }

      /* PANELS */

      .bd-panels{
        display:grid;
        grid-template-columns:1.35fr 1fr;
        gap:12px;
      }

      .bd-panel{
        background:#fff;
        border:1px solid ${COLORS.border};
        border-radius:12px;
        padding:14px;
        min-width:0;
        box-shadow:0 2px 9px rgba(20,30,40,.03);
      }

      .bd-panel-title{
        font-size:13px;
        font-weight:800;
        margin:0 0 13px;
      }

      /* CHART */

      .bd-legend{
        display:flex;
        gap:13px;
        flex-wrap:wrap;
        font-size:10px;
        color:${COLORS.muted};
        margin-bottom:10px;
      }

      .bd-dot{
        display:inline-block;
        width:8px;
        height:8px;
        border-radius:50%;
        margin-right:4px;
      }

      .bd-chart{
        height:178px;
        display:flex;
        align-items:stretch;
        gap:8px;
        border-bottom:1px solid ${COLORS.border};
        padding:8px 3px 0;
      }

      .bd-month-col{
        flex:1;
        min-width:0;
        display:flex;
        flex-direction:column;
        justify-content:flex-end;
        align-items:center;
        gap:5px;
      }

      .bd-bars{
        height:142px;
        width:100%;
        display:flex;
        align-items:flex-end;
        justify-content:center;
        gap:3px;
      }

      .bd-bar{
        width:35%;
        min-width:4px;
        border-radius:4px 4px 0 0;
        min-height:2px;
      }

      .bd-month-label{
        font-size:9px;
        color:${COLORS.muted};
      }

      /* BEST SELLERS */

      .bd-best-row{
        margin:12px 0;
      }

      .bd-best-head{
        display:flex;
        justify-content:space-between;
        gap:8px;
        font-size:11px;
        margin-bottom:6px;
      }

      .bd-best-name{
        font-weight:700;
        overflow:hidden;
        text-overflow:ellipsis;
        white-space:nowrap;
      }

      .bd-best-percent{
        font-weight:800;
        color:${COLORS.green};
      }

      .bd-track{
        height:8px;
        border-radius:10px;
        background:#edf0f3;
        overflow:hidden;
      }

      .bd-fill{
        height:100%;
        border-radius:10px;
        background:${COLORS.green};
      }

      /* PROFIT */

      .bd-profit{
        background:${COLORS.green};
        color:#fff;
        border-radius:13px;
        padding:16px;
        margin:14px 0;
        box-shadow:0 4px 12px rgba(75,83,32,.16);
      }

      .bd-profit-label{
        font-size:11px;
        font-weight:800;
        opacity:.9;
        letter-spacing:.4px;
      }

      .bd-profit-value{
        font-size:25px;
        font-weight:900;
        margin-top:6px;
      }

      /* TABLE */

      .bd-table-wrap{
        overflow-x:auto;
        border:1px solid ${COLORS.border};
        border-radius:10px;
        background:#fff;
      }

      .bd-table{
        width:100%;
        border-collapse:collapse;
        min-width:650px;
        font-size:11px;
      }

      .bd-table th{
        background:#f5f7f8;
        color:#58616c;
        text-align:left;
        padding:11px 9px;
        white-space:nowrap;
      }

      .bd-table td{
        padding:10px 9px;
        border-top:1px solid #edf0f2;
        white-space:nowrap;
      }

      .bd-table td:last-child{
        font-weight:800;
        color:${COLORS.green};
      }

      /* BOTTOM */

      .bd-bottom-panels{
        display:grid;
        grid-template-columns:1fr 1fr;
        gap:12px;
      }

      .bd-alert,
      .bd-quick{
        list-style:none;
        margin:0;
        padding:0;
      }

      .bd-alert li,
      .bd-quick li{
        font-size:11px;
        padding:9px 0;
        border-bottom:1px solid #f0f2f4;
        display:flex;
        align-items:center;
        gap:8px;
      }

      .bd-alert li:last-child,
      .bd-quick li:last-child{
        border-bottom:0;
      }

      .bd-alert-mark{
        width:7px;
        height:7px;
        border-radius:50%;
        background:${COLORS.orange};
        flex:none;
      }

      .bd-quick button{
        border:0;
        background:#f4f6f8;
        border-radius:7px;
        padding:8px 11px;
        color:#333;
        font-size:11px;
        font-weight:700;
        cursor:pointer;
      }

      .bd-quick button:hover{
        background:${COLORS.greenSoft};
        color:${COLORS.green};
      }

      .bd-empty{
        font-size:11px;
        color:${COLORS.muted};
        padding:12px 0;
      }

      .bd-footnote{
        font-size:10px;
        color:${COLORS.muted};
        margin-top:8px;
      }

      /* MOBILE */

      @media(max-width:650px){

        .bd-welcome{
          padding:13px;
        }

        .bd-welcome-title{
          font-size:18px;
        }

        .bd-controls{
          display:grid;
          grid-template-columns:repeat(3,minmax(0,1fr));
        }

        .bd-select{
          width:100%;
          min-width:0;
          padding-left:8px;
          padding-right:20px;
        }

        .bd-action{
          width:100%;
          padding:0 5px;
          font-size:10px;
        }

        .bd-grid{
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:8px;
        }

        .bd-card{
          min-height:82px;
          padding:11px 9px 10px 13px;
        }

        .bd-card-value{
          font-size:16px;
        }

        .bd-panels,
        .bd-bottom-panels{
          grid-template-columns:1fr;
        }

        .bd-chart{
          height:160px;
        }

        .bd-bars{
          height:125px;
        }
      }

      @media print{

        body *{
          visibility:hidden!important;
        }

        .bd-wrap,
        .bd-wrap *{
          visibility:visible!important;
        }

        .bd-wrap{
          position:absolute;
          left:0;
          top:0;
          width:100%;
          margin:0;
          padding:0;
        }

        .bd-controls{
          display:none!important;
        }

        .bd-panel,
        .bd-card,
        .bd-profit{
          break-inside:avoid;
        }
      }

    `;

    document.head.appendChild(style);
  }

  /* =====================================================
     DATA
     ===================================================== */

  function normalizeData(input) {

    const source = input || window.BIASHARA_DATA || {};

    return {

      products: asArray(pick(
        source,
        ["PRODUCTS", "products", "BIDHAA"],
        []
      )),

      sales: asArray(pick(
        source,
        ["SALES", "sales", "MAUZO"],
        []
      )),

      purchases: asArray(pick(
        source,
        ["PURCHASES", "purchases", "MANUNUZI"],
        []
      )),

      expenses: asArray(pick(
        source,
        ["EXPENSES", "expenses", "MATUMIZI"],
        []
      )),

      stock: asArray(pick(
        source,
        ["STOCK", "stock", "STOO"],
        []
      ))

    };
  }

  function getProductId(record) {

    return String(pick(record, [
      "PRODUCT_ID",
      "productId",
      "BIDHAA_ID",
      "ITEM_ID",
      "ID"
    ], ""));
  }

  function getProductName(record) {

    return String(pick(record, [
      "PRODUCT_NAME",
      "productName",
      "NAME",
      "JINA",
      "BIDHAA"
    ], "Bidhaa"));
  }

  function getLines(record) {

    return asArray(pick(record, [
      "ITEMS",
      "items",
      "PRODUCTS",
      "products",
      "LINES"
    ], []));
  }

  function getLineQty(line) {
    return qtyOf(line);
  }

  function getLineProductId(line) {
    return getProductId(line);
  }

  function getLineName(line) {
    return getProductName(line);
  }

  function getLineRevenue(line) {

    const total = Number(pick(line, [
      "TOTAL",
      "LINE_TOTAL",
      "AMOUNT",
      "JUMLA"
    ], 0));

    if (total) return total;

    return getLineQty(line) *
      Number(pick(line, [
        "SELLING_PRICE",
        "PRICE",
        "BEI"
      ], 0));
  }

  /* =====================================================
     DASHBOARD
     ===================================================== */

  function buildDashboard(root, input) {

    const data = normalizeData(input);

    const now = new Date();

    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    let selectedYear = String(currentYear);
    let selectedMonth = String(currentMonth);
    let selectedProduct = "ALL";

    const products = data.products;

    const productOptions = products.map((p, i) => ({
      id: String(pick(p, [
        "ID",
        "PRODUCT_ID",
        "productId"
      ], i)),

      name: getProductName(p)
    }));

    function sameProduct(record, id, name) {

      return (
        getProductId(record) === id ||
        getProductName(record) === name
      );
    }

    function lineMatches(line, id, name) {

      return (
        getLineProductId(line) === id ||
        getLineName(line) === name
      );
    }

    function inSelectedPeriod(record) {

      const date = dateOf(record);

      if (!date) return false;

      const yearOK =
        selectedYear === "ALL" ||
        date.getFullYear() === Number(selectedYear);

      const monthOK =
        selectedMonth === "ALL" ||
        date.getMonth() === Number(selectedMonth);

      return yearOK && monthOK;
    }

    function productMatches(record) {

      if (selectedProduct === "ALL") return true;

      const id = getProductId(record);

      if (id) return id === selectedProduct;

      return getProductName(record) === selectedProduct;
    }

    function filteredTransactions(list) {

      return list.filter(record =>
        !isCancelled(record) &&
        inSelectedPeriod(record)
      );
    }

    function transactionAmount(record) {

      const lines = getLines(record);

      if (selectedProduct === "ALL" || !lines.length) {
        return amountOf(record);
      }

      return lines
        .filter(line =>
          lineMatches(
            line,
            selectedProduct,
            selectedProduct
          )
        )
        .reduce((sum, line) =>
          sum + getLineRevenue(line), 0
        );
    }

    function selectedSales() {

      return filteredTransactions(data.sales).filter(record => {

        if (selectedProduct === "ALL") return true;

        const lines = getLines(record);

        if (!lines.length) return productMatches(record);

        return lines.some(line =>
          getLineProductId(line) === selectedProduct ||
          getLineName(line) === selectedProduct
        );

      });
    }

    function selectedPurchases() {

      return filteredTransactions(data.purchases).filter(record => {

        if (selectedProduct === "ALL") return true;

        const lines = getLines(record);

        if (!lines.length) return productMatches(record);

        return lines.some(line =>
          getLineProductId(line) === selectedProduct ||
          getLineName(line) === selectedProduct
        );

      });
    }

    function selectedExpenses() {

      return filteredTransactions(data.expenses);
    }

    function totals() {

      const sales = selectedSales().reduce(
        (sum, record) => sum + transactionAmount(record),
        0
      );

      const purchases = selectedPurchases().reduce(
        (sum, record) => sum + transactionAmount(record),
        0
      );

      const expenses = selectedExpenses().reduce(
        (sum, record) => sum + amountOf(record),
        0
      );

      const debts = selectedSales().reduce((sum, record) => {

        const debt = Number(pick(record, [
          "BALANCE",
          "DEBT",
          "DENI",
          "UNPAID_AMOUNT"
        ], 0)) || 0;

        return sum + debt;

      }, 0);

      return {
        sales,
        purchases,
        expenses,
        debts
      };
    }

    /* =====================================================
       STOCK
       ===================================================== */

    function getStockQty(product) {

      const id = String(pick(product, [
        "ID",
        "PRODUCT_ID",
        "productId"
      ], ""));

      const stockRow = data.stock.find(s =>
        getProductId(s) === id
      );

      return Number(pick(stockRow || product, [
        "CURRENT_STOCK",
        "STOCK_QTY",
        "BALANCE",
        "QUANTITY",
        "STOCK",
        "BAKI"
      ], 0)) || 0;
    }

    /* =====================================================
       PRODUCT METRICS
       ===================================================== */

    function productMetrics() {

      const metrics = products.map((product, index) => {

        const id = String(pick(product, [
          "ID",
          "PRODUCT_ID",
          "productId"
        ], index));

        const name = getProductName(product);

        let entered = 0;
        let sold = 0;
        let damaged = 0;
        let revenue = 0;
        let soldCost = 0;

        /* MANUNUZI */

        filteredTransactions(data.purchases).forEach(record => {

          const lines = getLines(record);

          if (lines.length) {

            lines
              .filter(line => lineMatches(line, id, name))
              .forEach(line => {
                entered += getLineQty(line);
              });

          } else if (sameProduct(record, id, name)) {

            entered += qtyOf(record);

          }

        });

        /* MAUZO */

        filteredTransactions(data.sales).forEach(record => {

          const lines = getLines(record);

          if (lines.length) {

            lines
              .filter(line => lineMatches(line, id, name))
              .forEach(line => {

                const q = getLineQty(line);

                sold += q;

                revenue += getLineRevenue(line);

                soldCost += q * Number(pick(line, [
                  "COST_PRICE",
                  "BUYING_PRICE",
                  "UNIT_COST"
                ], pick(product, [
                  "COST_PRICE",
                  "BUYING_PRICE"
                ], 0)));

              });

          } else if (sameProduct(record, id, name)) {

            sold += qtyOf(record);

            revenue += amountOf(record);

            soldCost += qtyOf(record) * unitCost(record);

          }

        });

        /* BIDHAA ZILIZOHARIBIKA */

        data.stock.forEach(record => {

          if (getProductId(record) !== id) return;

          const type = String(pick(record, [
            "TYPE",
            "ACTION",
            "MOVEMENT",
            "AINA"
          ], "")).toUpperCase();

          const date = dateOf(record);

          const periodOK = !date || inSelectedPeriod(record);

          if (
            periodOK &&
            ["DAMAGED", "HARIBIKA", "WASTED", "LOSS"].includes(type)
          ) {
            damaged += qtyOf(record);
          }

        });

        return {

          id,
          name,
          entered,
          sold,
          damaged,
          revenue,
          soldCost,
          stock: getStockQty(product)

        };

      });

      if (selectedProduct === "ALL") return metrics;

      return metrics.filter(m =>
        m.id === selectedProduct ||
        m.name === selectedProduct
      );
    }

    /* =====================================================
       MONTH TOTALS
       ===================================================== */

    function monthTotals(year, month) {

      function dateMatch(record) {

        const date = dateOf(record);

        return (
          date &&
          date.getFullYear() === year &&
          date.getMonth() === month &&
          !isCancelled(record)
        );

      }

      const sales = data.sales
        .filter(dateMatch)
        .filter(record => {

          if (selectedProduct === "ALL") return true;

          const lines = getLines(record);

          if (!lines.length) return productMatches(record);

          return lines.some(line =>
            getLineProductId(line) === selectedProduct ||
            getLineName(line) === selectedProduct
          );

        })
        .reduce((sum, record) => {

          if (selectedProduct === "ALL") {
            return sum + amountOf(record);
          }

          const lines = getLines(record);

          if (!lines.length) return sum + amountOf(record);

          return sum + lines
            .filter(line =>
              getLineProductId(line) === selectedProduct ||
              getLineName(line) === selectedProduct
            )
            .reduce((s, line) => s + getLineRevenue(line), 0);

        }, 0);

      const purchases = data.purchases
        .filter(dateMatch)
        .reduce((sum, record) => {

          if (selectedProduct === "ALL") {
            return sum + amountOf(record);
          }

          const lines = getLines(record);

          if (!lines.length) {
            return productMatches(record)
              ? sum + amountOf(record)
              : sum;
          }

          return sum + lines
            .filter(line =>
              getLineProductId(line) === selectedProduct ||
              getLineName(line) === selectedProduct
            )
            .reduce((s, line) => s + getLineRevenue(line), 0);

        }, 0);

      return {
        sales,
        purchases
      };
    }

    /* =====================================================
       CARD
       ===================================================== */

    function makeCard(label, value, color, note) {

      return `
        <div class="bd-card" style="--accent:${color}">

          <div class="bd-card-label">
            ${safe(label)}
          </div>

          <div class="bd-card-value">
            ${safe(value)}
          </div>

          ${note ? `
            <div class="bd-card-note">
              ${safe(note)}
            </div>
          ` : ""}

        </div>
      `;
    }

    /* =====================================================
       RENDER
       ===================================================== */

    function render() {

      const t = totals();

      const metrics = productMetrics();

      const profit = metrics.reduce(
        (sum, m) => sum + (m.revenue - m.soldCost),
        0
      );

      const stockTotal = metrics.reduce(
        (sum, m) => sum + m.stock,
        0
      );

      const soldTotal = metrics.reduce(
        (sum, m) => sum + m.sold,
        0
      );

      const damagedTotal = metrics.reduce(
        (sum, m) => sum + m.damaged,
        0
      );

      const availableProducts = metrics.filter(
        m => m.stock > 0
      ).length;

      const yearsSet = new Set();

      yearsSet.add(currentYear);

      [...data.sales, ...data.purchases, ...data.expenses]
        .forEach(record => {

          const date = dateOf(record);

          if (date) yearsSet.add(date.getFullYear());

        });

      const years = [...yearsSet].sort((a, b) => b - a);

      root.innerHTML = `

        <div class="bd-wrap">

          <!-- WELCOME CARD -->

          <section class="bd-welcome">

            <h2 class="bd-welcome-title">
              Karibu, ${safe(getWelcomeName())}
            </h2>

            <div class="bd-controls">

              <select class="bd-select" id="bdYear">

                <option value="ALL"
                  ${selectedYear === "ALL" ? "selected" : ""}>
                  YOTE
                </option>

                ${years.map(y => `
                  <option value="${y}"
                    ${selectedYear === String(y) ? "selected" : ""}>
                    ${y}
                  </option>
                `).join("")}

              </select>

              <select class="bd-select" id="bdMonth">

                <option value="ALL"
                  ${selectedMonth === "ALL" ? "selected" : ""}>
                  YOTE
                </option>

                ${MONTHS.map((m, i) => `
                  <option value="${i}"
                    ${selectedMonth === String(i) ? "selected" : ""}>
                    ${m}
                  </option>
                `).join("")}

              </select>

              <select class="bd-select" id="bdProduct">

                <option value="ALL"
                  ${selectedProduct === "ALL" ? "selected" : ""}>
                  ZOTE
                </option>

                ${productOptions.map(p => `
                  <option value="${safe(p.id)}"
                    ${selectedProduct === p.id ? "selected" : ""}>
                    ${safe(p.name)}
                  </option>
                `).join("")}

              </select>

              <button class="bd-action bd-print" id="bdPrint">
                CHAPISHA
              </button>

              <button class="bd-action bd-pdf" id="bdPdf">
                PAKUA PDF
              </button>

              <button class="bd-action bd-excel" id="bdExcel">
                PAKUA EXCEL
              </button>

            </div>

          </section>

          <!-- FEDHA -->

          <section class="bd-section">

            <h3 class="bd-section-title">
              MUHTASARI WA FEDHA
            </h3>

            <div class="bd-grid">

              ${makeCard(
                "MAUZO",
                money(t.sales),
                COLORS.green,
                "Jumla ya mauzo"
              )}

              ${makeCard(
                "MANUNUZI",
                money(t.purchases),
                COLORS.blue,
                "Jumla ya manunuzi"
              )}

              ${makeCard(
                "MATUMIZI",
                money(t.expenses),
                COLORS.orange,
                "Gharama za biashara"
              )}

              ${makeCard(
                "MADENI",
                money(t.debts),
                COLORS.red,
                "Madeni yanayosubiri"
              )}

            </div>

          </section>

          <!-- STOO -->

          <section class="bd-section">

            <h3 class="bd-section-title">
              MUHTASARI WA STOO
            </h3>

            <div class="bd-grid">

              ${makeCard(
                "STOO",
                number(products.length),
                COLORS.blue,
                "Aina za bidhaa"
              )}

              ${makeCard(
                "UZWA",
                number(soldTotal),
                COLORS.green,
                "Idadi iliyouzwa"
              )}

              ${makeCard(
                "HARIBIKA",
                number(damagedTotal),
                COLORS.red,
                "Bidhaa zilizoharibika"
              )}

              ${makeCard(
                "BAKI",
                number(stockTotal),
                COLORS.orange,
                "Idadi iliyopo stoo"
              )}

            </div>

            <div class="bd-footnote">
              Bidhaa zilizopo: ${number(availableProducts)} aina.
            </div>

          </section>

          <!-- GRAFU NA BIDHAA -->

          <section class="bd-section bd-panels">

            <div class="bd-panel">

              <h3 class="bd-panel-title">
                Hali ya Mauzo na Manunuzi
              </h3>

              <div class="bd-legend">

                <span>
                  <i class="bd-dot"
                    style="background:${COLORS.green}">
                  </i>
                  Mauzo
                </span>

                <span>
                  <i class="bd-dot"
                    style="background:${COLORS.blue}">
                  </i>
                  Manunuzi
                </span>

              </div>

              <div class="bd-chart" id="bdChart"></div>

              <div class="bd-footnote">
                Mwenendo wa mauzo na manunuzi kwa miezi 12.
              </div>

            </div>

            <div class="bd-panel">

              <h3 class="bd-panel-title">
                Bidhaa zilizouzwa zaidi
              </h3>

              <div id="bdBestSellers"></div>

            </div>

          </section>

          <!-- FAIDA -->

          <section class="bd-profit">

            <div class="bd-profit-label">
              JUMLA FAIDA GHAFI
            </div>

            <div class="bd-profit-value">
              ${money(profit)}
            </div>

          </section>

          <!-- TATHIMINI -->

          <section class="bd-section">

            <h3 class="bd-section-title">
              TATHIMINI YA BIDHAA
            </h3>

            <div class="bd-table-wrap">

              <table class="bd-table">

                <thead>

                  <tr>
                    <th>BIDHAA</th>
                    <th>INGIA</th>
                    <th>TOKA</th>
                    <th>UZA</th>
                    <th>NUNUA</th>
                    <th>FAIDA</th>
                  </tr>

                </thead>

                <tbody id="bdAssessment"></tbody>

              </table>

            </div>

          </section>

          <!-- TAHADHARI NA VITENDO -->

          <section class="bd-section bd-bottom-panels">

            <div class="bd-panel">

              <h3 class="bd-panel-title">
                TAHADHARI
              </h3>

              <ul class="bd-alert" id="bdAlerts"></ul>

            </div>

            <div class="bd-panel">

              <h3 class="bd-panel-title">
                VITENDO VYA HARAKA
              </h3>

              <ul class="bd-quick">

                <li>
                  <button data-module="MAUZO">
                    ＋ Sajili mauzo
                  </button>
                </li>

                <li>
                  <button data-module="MANUNUZI">
                    ＋ Sajili manunuzi
                  </button>
                </li>

                <li>
                  <button data-module="BIDHAA">
                    ＋ Sajili bidhaa
                  </button>
                </li>

                <li>
                  <button data-module="MATUMIZI">
                    ＋ Rekodi matumizi
                  </button>
                </li>

                <li>
                  <button data-module="MADENI">
                    ＋ Rekodi malipo ya deni
                  </button>
                </li>

              </ul>

            </div>

          </section>

          <div class="bd-footnote">
            Taarifa zinaonyesha kipindi na bidhaa ulizochagua.
            Thamani hutegemea taarifa zilizopokelewa kutoka kwenye mfumo.
          </div>

        </div>

      `;

      renderChart();

      renderBestSellers(metrics);

      renderAssessment(metrics);

      renderAlerts(metrics);

      bindEvents();

    }

    /* =====================================================
       CHART
       ===================================================== */

    function renderChart() {

      const chart = $("#bdChart", root);

      const year = selectedYear === "ALL"
        ? currentYear
        : Number(selectedYear);

      const values = Array.from(
        { length: 12 },
        (_, i) => monthTotals(year, i)
      );

      const max = Math.max(
        1,
        ...values.flatMap(v => [
          v.sales,
          v.purchases
        ])
      );

      chart.innerHTML = values.map((v, i) => {

        const salesH = v.sales
          ? Math.max(3, (v.sales / max) * 132)
          : 1;

        const purchaseH = v.purchases
          ? Math.max(3, (v.purchases / max) * 132)
          : 1;

        return `

          <div class="bd-month-col">

            <div class="bd-bars">

              <div
                class="bd-bar"
                title="Mauzo: ${safe(money(v.sales))}"
                style="
                  height:${salesH}px;
                  background:${COLORS.green};
                ">
              </div>

              <div
                class="bd-bar"
                title="Manunuzi: ${safe(money(v.purchases))}"
                style="
                  height:${purchaseH}px;
                  background:${COLORS.blue};
                ">
              </div>

            </div>

            <div class="bd-month-label">
              ${MONTHS[i]}
            </div>

          </div>

        `;

      }).join("");

    }

    /* =====================================================
       BEST SELLERS
       ===================================================== */

    function renderBestSellers(metrics) {

      const target = $("#bdBestSellers", root);

      const sorted = [...metrics]
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 6);

      const max = Math.max(
        1,
        ...sorted.map(m => m.sold)
      );

      if (
        !sorted.length ||
        !sorted.some(m => m.sold > 0)
      ) {

        target.innerHTML = `
          <div class="bd-empty">
            Bado hakuna taarifa za mauzo ya bidhaa.
          </div>
        `;

        return;
      }

      target.innerHTML = sorted.map(m => {

        const pct = Math.round(
          (m.sold / max) * 100
        );

        return `

          <div class="bd-best-row">

            <div class="bd-best-head">

              <span class="bd-best-name">
                ${safe(m.name)}
              </span>

              <span class="bd-best-percent">
                ${pct}%
              </span>

            </div>

            <div class="bd-track">

              <div
                class="bd-fill"
                style="width:${pct}%">
              </div>

            </div>

            <div class="bd-footnote">
              Zilizouzwa: ${number(m.sold)}
            </div>

          </div>

        `;

      }).join("");

    }

    /* =====================================================
       ASSESSMENT
       ===================================================== */

    function renderAssessment(metrics) {

      const body = $("#bdAssessment", root);

      if (!metrics.length) {

        body.innerHTML = `
          <tr>
            <td colspan="6">
              Hakuna bidhaa zilizopatikana.
            </td>
          </tr>
        `;

        return;
      }

      body.innerHTML = metrics.map(m => {

        const profit = m.revenue - m.soldCost;

        return `

          <tr>

            <td>${safe(m.name)}</td>

            <td>${number(m.entered)}</td>

            <td>${number(m.sold + m.damaged)}</td>

            <td>${number(m.sold)}</td>

            <td>${number(m.entered)}</td>

            <td>${safe(money(profit))}</td>

          </tr>

        `;

      }).join("");

    }

    /* =====================================================
       ALERTS
       ===================================================== */

    function renderAlerts(metrics) {

      const alerts = [];

      metrics.forEach(m => {

        if (m.stock <= 0) {

          alerts.push(
            `${m.name}: bidhaa imeisha stoo.`
          );

        } else if (m.stock <= 5) {

          alerts.push(
            `${m.name}: bidhaa zimebaki ${number(m.stock)} tu.`
          );

        }

        if (m.damaged > 0) {

          alerts.push(
            `${m.name}: bidhaa ${number(m.damaged)} zimeharibika kipindi hiki.`
          );

        }

      });

      const debts = totals().debts;

      if (debts > 0) {

        alerts.push(
          `Kuna madeni ya ${money(debts)} yanayosubiri kulipwa.`
        );

      }

      const target = $("#bdAlerts", root);

      target.innerHTML = alerts.length

        ? alerts.slice(0, 8).map(a => `

            <li>
              <span class="bd-alert-mark"></span>
              ${safe(a)}
            </li>

          `).join("")

        : `

            <li>
              Hakuna tahadhari mpya kwa sasa.
            </li>

          `;

    }

    /* =====================================================
       EXPORT DATA
       ===================================================== */

    function exportRows() {

      const metrics = productMetrics();

      const t = totals();

      return [

        ["MUHTASARI WA BIASHARA"],

        ["Mwaka",
          selectedYear === "ALL" ? "YOTE" : selectedYear
        ],

        ["Mwezi",
          selectedMonth === "ALL"
            ? "YOTE"
            : MONTHS[Number(selectedMonth)]
        ],

        ["Bidhaa",
          selectedProduct === "ALL"
            ? "ZOTE"
            : selectedProduct
        ],

        [],

        ["MAUZO", t.sales],

        ["MANUNUZI", t.purchases],

        ["MATUMIZI", t.expenses],

        ["MADENI", t.debts],

        [],

        [
          "BIDHAA",
          "INGIA",
          "TOKA",
          "UZA",
          "NUNUA",
          "FAIDA GHAFI"
        ],

        ...metrics.map(m => [

          m.name,
          m.entered,
          m.sold + m.damaged,
          m.sold,
          m.entered,
          m.revenue - m.soldCost

        ])

      ];

    }

    /* =====================================================
       EXCEL EXPORT
       ===================================================== */

    function downloadExcel() {

      const rows = exportRows();

      const table = `

        <html>
        <head>
          <meta charset="UTF-8">
        </head>

        <body>

          <table border="1">

            ${rows.map(row => `

              <tr>

                ${row.map(value => `

                  <td>
                    ${safe(value)}
                  </td>

                `).join("")}

              </tr>

            `).join("")}

          </table>

        </body>
        </html>

      `;

      const blob = new Blob(
        ["\uFEFF", table],
        {
          type: "application/vnd.ms-excel;charset=utf-8;"
        }
      );

      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");

      a.href = url;

      a.download = "biashara-dashboard.xls";

      document.body.appendChild(a);

      a.click();

      a.remove();

      URL.revokeObjectURL(url);

    }

    /* =====================================================
       EVENTS
       ===================================================== */

    function bindEvents() {

      $("#bdYear", root).addEventListener(
        "change",
        e => {

          selectedYear = e.target.value;

          render();

        }
      );

      $("#bdMonth", root).addEventListener(
        "change",
        e => {

          selectedMonth = e.target.value;

          render();

        }
      );

      $("#bdProduct", root).addEventListener(
        "change",
        e => {

          selectedProduct = e.target.value;

          render();

        }
      );

      $("#bdPrint", root).addEventListener(
        "click",
        () => window.print()
      );

      $("#bdPdf", root).addEventListener(
        "click",
        () => window.print()
      );

      $("#bdExcel", root).addEventListener(
        "click",
        downloadExcel
      );

      root.querySelectorAll("[data-module]").forEach(button => {

        button.addEventListener("click", () => {

          const module = button.getAttribute("data-module");

          if (
            typeof window.openModuleFromDashboard === "function"
          ) {

            window.openModuleFromDashboard(module);

          } else {

            window.dispatchEvent(
              new CustomEvent(
                "dservices:open-module",
                {
                  detail: {
                    module
                  }
                }
              )
            );

          }

        });

      });

    }

    render();

  }

  /* =====================================================
     GLOBAL FUNCTION
     ===================================================== */

  window.renderBiasharaDashboard = function (
    workspace,
    data
  ) {

    if (!workspace) {

      console.error(
        "BIASHARA: workspace haijapatikana."
      );

      return;

    }

    injectStyles();

    buildDashboard(
      workspace,
      data || window.BIASHARA_DATA || {}
    );

  };

})();