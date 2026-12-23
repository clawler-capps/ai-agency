// Numbers each headline word by the line it wrapped onto (--line), so whole
// lines climb in order at any screen width.
//
// Kept as a source string: it runs inline during HTML parsing on a full page
// load, and from <Opening> after a client-side navigation.
export const NUMBER_LINES = `document.querySelectorAll("[data-lines]").forEach(function (h) {
  var top = null, line = -1;
  h.querySelectorAll(".word").forEach(function (w) {
    if (w.style.getPropertyValue("--line")) return;
    if (top === null || Math.abs(w.offsetTop - top) > 4) { top = w.offsetTop; line++; }
    w.style.setProperty("--line", String(line));
  });
});`;
