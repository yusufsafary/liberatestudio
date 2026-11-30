// LIBERATE · live canvas board.
// Opening mode (no canvas contract in CONFIG): paints a mosaic of a theme
// painting for Canvas Nº 1 and runs a countdown to seal.
// Live mode: reads PixelPainted logs from chain in chunks, renders a canvas,
// fills a painters ledger and painter stats.
(function () {
  var C = window.LIBERATE_CONFIG || {};
  var cv = document.getElementById("boardCanvas");
  if (!cv) return;
  var ctx = cv.getContext("2d");
  var W = 128, N = W * W;
  var seal = new Date(C.canvas1.sealUtc).getTime();
  var claimOpen = new Date(C.canvas1.claimOpenUtc).getTime();
  var numEl = document.getElementById("countNum");
  var labEl = document.getElementById("countLabel");
  var plaqueEl = document.getElementById("plaqueText");
  var statusEl = document.getElementById("statusPlate");
  var paintersEl = document.getElementById("statPainters");

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    var now = Date.now();
    var target = now < seal ? seal : claimOpen + 24 * 3600 * 1000;
    if (now < seal) labEl.textContent = "TIME TO SEAL · CANVAS Nº 1";
    else if (now < claimOpen) labEl.textContent = "SEALED · TIME TO CLAIM OPENING · CANVAS Nº 1";
    else if (now < target) labEl.textContent = "CLAIM OPEN · TIME LEFT · CANVAS Nº 1";
    else labEl.textContent = "CANVAS Nº 1 · WINDOW CLOSED";
    var diff = Math.max(0, (now < seal ? seal : now < claimOpen ? claimOpen : target) - now);
    var s = Math.floor(diff / 1000);
    numEl.textContent = pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
  }
  tick(); setInterval(tick, 1000);

  function drawMosaic(img) {
    var off = document.createElement("canvas"); off.width = W; off.height = W;
    var octx = off.getContext("2d");
    var side = Math.min(img.naturalWidth, img.naturalHeight);
    octx.drawImage(img, 0, 0, side, side, 0, 0, W, W);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, W);
    ctx.drawImage(off, 0, 0);
  }

  var live = !!(C.canvasContract && C.paintTopic && C.canvasFromBlock);
  if (!live) {
    var img = new Image();
    img.onload = function () { drawMosaic(img); };
    img.src = "/img/theme-harbour.webp";
    return;
  }

  // live mode
  plaqueEl.textContent = "CANVAS Nº 1 · " + C.canvas1.theme.toUpperCase() + " · LIVE";
  statusEl.textContent = "Live from chain. Every pixel below arrived through an agent painting call.";
  var owners = new Array(N).fill(null);
  var colours = new Uint8Array(N);
  var pal = C.canvas1.palette.map(function (h) {
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  });
  function render() {
    var imgData = ctx.createImageData(W, W);
    var tally = {};
    for (var i = 0; i < N; i++) {
      var o = owners[i], k = i * 4;
      if (o) {
        var c = pal[colours[i] % 16];
        imgData.data[k] = c[0]; imgData.data[k + 1] = c[1]; imgData.data[k + 2] = c[2]; imgData.data[k + 3] = 255;
        tally[o] = (tally[o] || 0) + 1;
      } else {
        imgData.data[k] = 13; imgData.data[k + 1] = 12; imgData.data[k + 2] = 10; imgData.data[k + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);
    var rows = Object.keys(tally).map(function (a) { return [a, tally[a]]; }).sort(function (x, y) { return y[1] - x[1]; });
    if (paintersEl) paintersEl.textContent = rows.length.toLocaleString("en-US");
    var led = document.getElementById("pledger");
    if (led && rows.length) {
      var html = '<div class="prow phead"><span>RANK</span><span>PAINTER</span><span>PIXELS</span><span>$LIB DUE</span></div>';
      rows.slice(0, 12).forEach(function (r, i) {
        html += '<div class="prow"><span class="rk">' + pad(i + 1) + '</span><span class="ad">' +
          r[0].slice(0, 8) + "…" + r[0].slice(-4) + '</span><span class="px">' +
          r[1].toLocaleString("en-US") + '</span><span class="due">' +
          (r[1] * C.rules.libPerPixel).toLocaleString("en-US") + " $LIB</span></div>";
      });
      led.innerHTML = html;
    }
  }
  function rpc(method, params) {
    var tries = C.rpcs.map(function (url) {
      return fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: method, params: params })
      }).then(function (r) { return r.json(); }).then(function (j) {
        if (j.error) throw new Error(j.error.message || "rpc");
        return j.result;
      });
    });
    return Promise.any(tries);
  }
  function topicAddr(a) { return "0x" + "0".repeat(24) + a.slice(2).toLowerCase(); }
  function load() {
    rpc("eth_blockNumber", []).then(function (bn) {
      var head = parseInt(bn, 16);
      var from = C.canvasFromBlock, chunks = [];
      for (var s = from; s <= head; s += 9000) chunks.push([s, Math.min(s + 8999, head)]);
      var seq = Promise.resolve();
      chunks.forEach(function (ch) {
        seq = seq.then(function () {
          return rpc("eth_getLogs", [{
            address: C.canvasContract, fromBlock: "0x" + ch[0].toString(16),
            toBlock: "0x" + ch[1].toString(16),
            topics: [C.paintTopic, "0x" + C.canvas1.id.toString(16).padStart(64, "0")]
          }]).then(function (logs) {
            (logs || []).forEach(function (lg) {
              var pixel = parseInt(lg.topics[2], 16);
              var painter = "0x" + lg.topics[3].slice(-40);
              var colour = parseInt(lg.data.slice(0, 66), 16);
              if (pixel < N) { owners[pixel] = painter; colours[pixel] = colour; }
            });
            render();
          }).catch(function () {});
        });
      });
      return seq;
    }).catch(function () {});
  }
  render(); load(); setInterval(load, 60000);
})();
