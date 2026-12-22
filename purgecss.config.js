module.exports = {
  content: ["_site/**/*.html", "_site/**/*.js"],
  css: ["_site/assets/css/*.css"],
  output: "_site/assets/css/",
  safelist: [/^waves-/], // added by MDB's script when a menu item is pressed, so no file names them
  skippedContentGlobs: ["_site/assets/**/*.html", "_site/misc/citations_vis/**"],
};
