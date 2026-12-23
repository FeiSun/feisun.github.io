// The BibTeX of every paper is in a file of its own, so the list stays light. It is fetched once
// the page has loaded; an entry moves into its paper the first time it is asked for.
let bibFile;
function fetchBib() {
  bibFile ??= fetch("/publications/bibtex.html").then((r) => (r.ok ? r.text() : Promise.reject(r.status)));
  bibFile.catch(() => (bibFile = null)); // the next press tries again
  return bibFile;
}
async function bringBib(entry) {
  const file = await fetchBib().catch(() => "");
  if (entry.find(".bibtex.hidden").length) return false; // pressed twice while it was on its way
  const found = new DOMParser().parseFromString(file, "text/html").querySelector(`[data-key="${entry.parent().attr("id")}"]`);
  entry.append(found || '<div class="bibtex hidden missing"><p>The BibTeX did not load. Press Bib to try again.</p></div>');
  if (found) addCopyButton(found.querySelector("pre"));
  entry.find(".bibtex.hidden")[0].offsetHeight; // laid out closed first, so that it opens with the same movement
  return true;
}
if (document.querySelector(".links .bibtex")) window.addEventListener("load", fetchBib);

$(document).ready(function () {
  // the phone menu lies over the page: Escape, a press outside it, or the focus leaving it folds it away
  const nav = document.getElementById("navbar");
  const toggler = nav.querySelector(".navbar-toggler");
  const closeMenu = () => {
    if (!toggler.offsetParent || toggler.getAttribute("aria-expanded") !== "true") return false;
    const menu = $("#navbarNav");
    // Bootstrap takes no order while the menu is still unfolding
    if (menu.hasClass("collapsing")) menu.one("shown.bs.collapse", () => menu.collapse("hide"));
    else menu.collapse("hide");
    return true;
  };
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && closeMenu()) toggler.focus();
  });
  document.addEventListener("click", (event) => nav.contains(event.target) || closeMenu());
  nav.addEventListener("focusout", ({ relatedTarget }) => relatedTarget && !nav.contains(relatedTarget) && closeMenu());

  // "2 more authors" types the names out, and back; without motion they are there at once
  $(".more-authors").on("click keydown", function (event) {
    if (event.type === "keydown" && event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    this.dataset.fewer ??= this.textContent;
    const open = this.getAttribute("aria-expanded") !== "true";
    const text = open ? this.dataset.names : this.dataset.fewer;
    this.setAttribute("aria-expanded", open);
    this.title = "";
    clearInterval(this.typing);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return void (this.innerHTML = text);
    let length = 0;
    this.typing = setInterval(() => {
      this.innerHTML = text.substring(0, ++length);
      if (length >= text.length) clearInterval(this.typing);
    }, this.dataset.delay);
  });

  // add toggle functionality to abstract, award and bibtex buttons
  // keep aria-expanded on the Abs/Bib buttons in step with their panels
  function syncExpanded(entry) {
    entry.find(".links button.abstract").attr("aria-expanded", entry.find(".abstract.hidden").hasClass("open"));
    entry.find(".links button.bibtex").attr("aria-expanded", entry.find(".bibtex.hidden").hasClass("open"));
  }
  $(".links .abstract").click(function () {
    $(this).siblings(".bibtex").removeAttr("aria-busy"); // a Bib still on its way is not wanted any more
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
    const entry = $(this).parent().parent();
    if (this.hasAttribute("aria-busy")) return this.removeAttribute("aria-busy"); // pressed again while it was on its way: not wanted
    entry.find(".bibtex.missing").remove();
    if (!entry.find(".bibtex.hidden").length) {
      this.setAttribute("aria-busy", "true");
      const came = await bringBib(entry);
      const wanted = this.hasAttribute("aria-busy");
      if (!came || !wanted) return;
      this.removeAttribute("aria-busy");
    }
    $(this).parent().parent().find(".abstract.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".award.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".bibtex.hidden").toggleClass("open");
    syncExpanded($(this).parent().parent());
  });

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
