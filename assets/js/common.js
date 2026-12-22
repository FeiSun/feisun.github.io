// The BibTeX of every paper is in a file of its own, so the list stays light. It is fetched once
// the page has loaded; an entry moves into its paper the first time it is asked for.
let bibFile;
function fetchBib() {
  bibFile ??= fetch("/publications/bibtex.html").then((r) => (r.ok ? r.text() : Promise.reject(r.status)));
  bibFile.catch(() => (bibFile = null)); // the next press tries again
  return bibFile;
}
async function bringBib(entry) {
  const all = new DOMParser().parseFromString(await fetchBib(), "text/html");
  if (entry.find(".bibtex.hidden").length) return; // pressed twice while it was on its way
  const block = all.querySelector(`[data-key="${entry.parent().attr("id")}"]`);
  entry.append(block);
  addCopyButton(block.querySelector("pre"));
  block.offsetHeight; // laid out closed first, so that it opens with the same movement
}
if (document.querySelector(".links .bibtex")) window.addEventListener("load", fetchBib);

$(document).ready(function () {
  // add toggle functionality to abstract, award and bibtex buttons
  // keep aria-expanded on the Abs/Bib buttons in step with their panels
  function syncExpanded(entry) {
    entry.find(".links button.abstract").attr("aria-expanded", entry.find(".abstract.hidden").hasClass("open"));
    entry.find(".links button.bibtex").attr("aria-expanded", entry.find(".bibtex.hidden").hasClass("open"));
  }
  $(".links .abstract").click(function () {
    $(this).parent().parent().find(".abstract.hidden").toggleClass("open");
    $(this).parent().parent().find(".award.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".bibtex.hidden.open").toggleClass("open");
    syncExpanded($(this).parent().parent());
  });
  $("a.award").click(function () {
    $(this).parent().parent().find(".abstract.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".award.hidden").toggleClass("open");
    $(this).parent().parent().find(".bibtex.hidden.open").toggleClass("open");
  });
  $(".links .bibtex").click(async function () {
    if (!$(this).parent().parent().find(".bibtex.hidden").length) await bringBib($(this).parent().parent());
    $(this).parent().parent().find(".abstract.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".award.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".bibtex.hidden").toggleClass("open");
    syncExpanded($(this).parent().parent());
  });
  $("a").removeClass("waves-effect waves-light");

  // bootstrap-toc
  if ($("#toc-sidebar").length) {
    // remove related publications years from the TOC
    $(".publications h2").each(function () {
      $(this).attr("data-toc-skip", "");
    });
    var navSelector = "#toc-sidebar";
    var $myNav = $(navSelector);
    Toc.init($myNav);
    $("body").scrollspy({
      target: navSelector,
    });
  }

  // add css to jupyter notebooks
  const cssLink = document.createElement("link");
  cssLink.href = "../css/jupyter.css";
  cssLink.rel = "stylesheet";
  cssLink.type = "text/css";

  let jupyterTheme = determineComputedTheme();

  $(".jupyter-notebook-iframe-container iframe").each(function () {
    $(this).contents().find("head").append(cssLink);

    if (jupyterTheme == "dark") {
      $(this).bind("load", function () {
        $(this).contents().find("body").attr({
          "data-jp-theme-light": "false",
          "data-jp-theme-name": "JupyterLab Dark",
        });
      });
    }
  });

  // trigger popovers
  $('[data-toggle="popover"]').popover({
    trigger: "hover",
  });
});
