// Numbers each headline word by the line it wrapped onto (--line), so whole
// lines climb in order at any screen width.
//
// Kept as a source string: it runs inline during HTML parsing on a full page
// load, and from <Opening> after a client-side navigation.
export const NUMBER_LINES = `document.querySelectorAll("[data-lines]").forEach(function (h) {
  var top = null, line = -1;
  var words = Array.prototype.filter.call(h.querySelectorAll(".word"), function (w) {
    return !w.style.getPropertyValue("--line");
  });
  var tops = words.map(function (w) { return w.offsetTop; });
  words.forEach(function (w, i) {
    if (top === null || Math.abs(tops[i] - top) > 4) { top = tops[i]; line++; }
    w.style.setProperty("--line", String(line));
  });
});`;
