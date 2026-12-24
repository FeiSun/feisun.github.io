// Font Awesome's clipboard and clipboard-check, inline like the icons in _includes/icon.liquid
var copyIcon =
  '<svg class="svg-icon" aria-hidden="true" viewBox="0 0 384 512"><path d="M192 0Q160 1 136 18V18V18Q112 36 102 64H64V64Q37 65 19 83Q1 101 0 128V448V448Q1 475 19 493Q37 511 64 512H320V512Q347 511 365 493Q383 475 384 448V128V128Q383 101 365 83Q347 65 320 64H283V64Q272 36 248 18Q224 1 192 0ZM192 64Q206 64 215 73V73V73Q224 82 224 96Q224 110 215 119Q206 128 192 128Q178 128 169 119Q160 110 160 96Q160 82 169 73Q178 64 192 64ZM112 192H272H112H272Q287 193 288 208Q287 223 272 224H112V224Q97 223 96 208Q97 193 112 192Z"/></svg>';
var copiedIcon =
  '<svg class="svg-icon" aria-hidden="true" viewBox="0 0 384 512"><path d="M192 0Q160 1 136 18V18V18Q112 36 102 64H64V64Q37 65 19 83Q1 101 0 128V448V448Q1 475 19 493Q37 511 64 512H320V512Q347 511 365 493Q383 475 384 448V128V128Q383 101 365 83Q347 65 320 64H283V64Q272 36 248 18Q224 1 192 0ZM192 64Q206 64 215 73V73V73Q224 82 224 96Q224 110 215 119Q206 128 192 128Q178 128 169 119Q160 110 160 96Q160 82 169 73Q178 64 192 64ZM305 273L177 401L305 273L177 401Q160 415 143 401L79 337V337Q65 320 79 303Q96 289 113 303L160 350V350L271 239V239Q288 225 305 239Q319 256 305 273Z"/></svg>';

// create element for copy button in code blocks
document.querySelectorAll("pre").forEach(addCopyButton);
function addCopyButton(codeBlock) {
  if (
    (codeBlock.querySelector("pre:not(.lineno)") || codeBlock.querySelector("code")) &&
    codeBlock.querySelector("code:not(.language-chartjs)") &&
    codeBlock.querySelector("code:not(.language-diff2html)") &&
    codeBlock.querySelector("code:not(.language-echarts)") &&
    codeBlock.querySelector("code:not(.language-geojson)") &&
    codeBlock.querySelector("code:not(.language-mermaid)") &&
    codeBlock.querySelector("code:not(.language-vega_lite)")
  ) {
    // create copy button
    var copyButton = document.createElement("button");
    copyButton.className = "copy";
    copyButton.type = "button";
    copyButton.ariaLabel = "Copy code to clipboard";
    copyButton.innerText = "Copy";
    copyButton.innerHTML = copyIcon;

    var reset;
    function rest() {
      clearTimeout(reset);
      copyButton.ariaLabel = "Copy code to clipboard";
      copyButton.innerHTML = copyIcon;
    }

    // get code from code block and copy to clipboard
    copyButton.addEventListener("click", async function () {
      // check if code block has line numbers
      // i.e. `kramdown.syntax_highlighter_opts.block.line_numbers` set to true in _config.yml
      // or using `jekyll highlight` liquid tag with `linenos` option
      if (codeBlock.querySelector("pre:not(.lineno)")) {
        // get code from code block ignoring line numbers
        var code = codeBlock.querySelector("pre:not(.lineno)").innerText.trim();
      } else {
        // if (codeBlock.querySelector('code')) {
        // get code from code block when line numbers are not displayed
        // a BibTeX record is set in columns (bib-slip.js) and keeps its source beside it
        var source = codeBlock.querySelector("code");
        var code = source.dataset.copy || source.innerText.trim();
      }
      try {
        await window.navigator.clipboard.writeText(code);
      } catch {
        // refused: the text is selected instead, ready for the keyboard
        getSelection().selectAllChildren(codeBlock.querySelector("pre:not(.lineno)") || codeBlock.querySelector("code"));
        rest(); // nothing is left of an earlier copy that worked
        copyButton.dispatchEvent(new CustomEvent("notcopied", { bubbles: true }));
        copyButton.ariaLabel = "Not copied. The text is selected: copy it with the keyboard";
        return;
      }
      copyButton.dispatchEvent(new CustomEvent("copied", { bubbles: true }));
      clearTimeout(reset);
      copyButton.ariaLabel = "Copied";
      copyButton.innerHTML = copiedIcon;
      reset = setTimeout(rest, 3000);
    });

    // create wrapper div
    var wrapper = document.createElement("div");
    wrapper.className = "code-display-wrapper";

    // add copy button and code block to wrapper div
    const parent = codeBlock.parentElement;
    parent.insertBefore(wrapper, codeBlock);
    wrapper.append(codeBlock);
    wrapper.append(copyButton);
  }
}
