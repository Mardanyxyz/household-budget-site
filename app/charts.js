/* DompetKeluarga — hand-drawn SVG charts. No libraries, no network. */
(function () {
  "use strict";

  function polar(cx, cy, r, angleDeg) {
    var a = (angleDeg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }

  function donutSlice(cx, cy, rOuter, rInner, startAngle, endAngle, color) {
    var large = (endAngle - startAngle) > 180 ? 1 : 0;
    var p1 = polar(cx, cy, rOuter, startAngle);
    var p2 = polar(cx, cy, rOuter, endAngle);
    var p3 = polar(cx, cy, rInner, endAngle);
    var p4 = polar(cx, cy, rInner, startAngle);
    return "<path d=\"M " + p1[0].toFixed(1) + " " + p1[1].toFixed(1) +
      " A " + rOuter + " " + rOuter + " 0 " + large + " 1 " + p2[0].toFixed(1) + " " + p2[1].toFixed(1) +
      " L " + p3[0].toFixed(1) + " " + p3[1].toFixed(1) +
      " A " + rInner + " " + rInner + " 0 " + large + " 0 " + p4[0].toFixed(1) + " " + p4[1].toFixed(1) +
      " Z\" fill=\"" + color + "\" stroke=\"#fff\" stroke-width=\"2\"/>";
  }

  // slices: [{label, value, color}] — returns an SVG donut with a centre label.
  function donutChart(slices, centreTop, centreBottom, size) {
    size = size || 220;
    var cx = size / 2, cy = size / 2, rO = size / 2 - 4, rI = size / 2 - 46;
    var total = slices.reduce(function (s, x) { return s + x.value; }, 0);
    if (total <= 0) return "<p class=\"empty\">Belum ada pengeluaran bulan ini.</p>";
    var angle = 0, parts = [];
    slices.forEach(function (x) {
      var sweep = x.value / total * 360;
      if (sweep <= 0) return;
      if (sweep >= 359.9) {
        parts.push("<circle cx=\"" + cx + "\" cy=\"" + cy + "\" r=\"" + ((rO + rI) / 2) + "\" fill=\"none\" stroke=\"" + x.color + "\" stroke-width=\"" + (rO - rI) + "\"/>");
      } else {
        parts.push(donutSlice(cx, cy, rO, rI, angle, angle + sweep, x.color));
      }
      angle += sweep;
    });
    return "<svg viewBox=\"0 0 " + size + " " + size + "\" width=\"" + size + "\" height=\"" + size +
      "\" role=\"img\" aria-label=\"Diagram lingkaran pengeluaran per kategori\">" + parts.join("") +
      "<text x=\"" + cx + "\" y=\"" + (cy - 4) + "\" text-anchor=\"middle\" font-size=\"13\" fill=\"#5b6b68\">" + centreTop + "</text>" +
      "<text x=\"" + cx + "\" y=\"" + (cy + 18) + "\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"700\" fill=\"#1c2b29\">" + centreBottom + "</text></svg>";
  }

  // bars: [{label, value}] — vertical bar chart with value labels on top.
  function barChart(bars, formatValue, height) {
    height = height || 220;
    var w = 560, padL = 8, padB = 28, padT = 30, plotH = height - padT - padB;
    var max = Math.max.apply(null, bars.map(function (b) { return b.value; }).concat([1]));
    var bw = (w - padL * 2) / bars.length;
    var parts = [];
    bars.forEach(function (b, i) {
      var h = Math.max(2, b.value / max * plotH);
      var x = padL + i * bw + bw * 0.16;
      var y = padT + (plotH - h);
      var col = b.color || "#0f766e";
      parts.push("<rect x=\"" + x.toFixed(1) + "\" y=\"" + y.toFixed(1) + "\" width=\"" + (bw * 0.68).toFixed(1) +
        "\" height=\"" + h.toFixed(1) + "\" rx=\"4\" fill=\"" + col + "\"/>");
      parts.push("<text x=\"" + (x + bw * 0.34).toFixed(1) + "\" y=\"" + (y - 7).toFixed(1) +
        "\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"#1c2b29\">" + formatValue(b.value) + "</text>");
      parts.push("<text x=\"" + (x + bw * 0.34).toFixed(1) + "\" y=\"" + (height - 8) + "\" text-anchor=\"middle\" font-size=\"12\" fill=\"#5b6b68\">" + b.label + "</text>");
    });
    return "<svg viewBox=\"0 0 " + w + " " + height + "\" width=\"100%\" role=\"img\" aria-label=\"Diagram batang\">" + parts.join("") + "</svg>";
  }

  window.DK_CHARTS = { donutChart: donutChart, barChart: barChart };
})();
