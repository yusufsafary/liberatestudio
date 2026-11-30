// LIBERATE · fills contract lists and address rows from CONFIG.
(function () {
  var C = window.LIBERATE_CONFIG || {};
  var scan = "https://bscscan.com/address/";
  function short(a) { return a ? a.slice(0, 6) + "…" + a.slice(-4) : ""; }
  var list = document.getElementById("contractList");
  if (list && C.canvasContract) {
    var a = document.createElement("a");
    a.href = scan + C.canvasContract;
    a.rel = "noopener";
    a.textContent = "Daily Canvas · " + short(C.canvasContract);
    list.insertBefore(a, list.children[1] || null);
  }
  var addr = document.getElementById("addrCanvas");
  if (addr && C.canvasContract) { addr.textContent = C.canvasContract; }
})();
