/* ==========================================
   DSERVICES - SYSTEM OWNER DASHBOARD
   FILE: Dokasmdasboard.js
========================================== */

(function () {

  "use strict";

  /* ==================================
     DASHBOARD CONFIGURATION
  ================================== */

  const OWNER_DASHBOARD = {
    version: "1.0.0",
    refreshInterval: 60000,
    loading: false,
    data: {}
  };


  /* ==================================
     MSAIDIZI WA DASHBOARD
  ================================== */

  function ownerElement(id) {
    return document.getElementById(id);
  }


  function ownerText(id, value) {
    const element = ownerElement(id);

    if (element) {
      element.textContent = value ?? "—";
    }
  }


  function ownerNumber(value) {
    return Number(value || 0).toLocaleString("en-US");
  }


  /* ==================================
     HALI YA MFUMO
  ================================== */

  function ownerSystemStatus() {

    ownerText(
      "ownerNetwork",
      navigator.onLine ? "ONLINE" : "OFFLINE"
    );

    ownerText(
      "ownerVersion",
      OWNER_DASHBOARD.version
    );

  }


  /* ==================================
     KUONYESHA TAKWIMU
  ================================== */

  function renderOwnerStatistics(data) {

    ownerText("statAccounts", ownerNumber(data.accounts));

    ownerText("statUsers", ownerNumber(data.users));

    ownerText("statServices", ownerNumber(data.services));

    ownerText("statTeams", ownerNumber(data.teams));

  }


  /* ==================================
     KUONYESHA TAARIFA ZA ZIADA
  ================================== */

  function renderOwnerDetails(data) {

    ownerText(
      "ownerActiveAccounts",
      ownerNumber(data.activeAccounts)
    );

    ownerText(
      "ownerSuspendedAccounts",
      ownerNumber(data.suspendedAccounts)
    );

    ownerText(
      "ownerExpiringAccounts",
      ownerNumber(data.expiringAccounts)
    );

    ownerText(
      "ownerOnlineUsers",
      ownerNumber(data.onlineUsers)
    );

  }


  /* ==================================
     KUANZISHA DASHBOARD
  ================================== */

  window.renderDokasmdasboard = function () {

    ownerSystemStatus();

    console.log("DServices Owner Dashboard imeanzishwa.");

  };


  /* ==================================
     MWISHO
  ================================== */

})();