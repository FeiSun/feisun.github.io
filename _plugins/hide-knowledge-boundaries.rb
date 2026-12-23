# The edge of knowing (/projects/knowledge-boundaries/) is not public yet (owner, 2026-12-22). Without
# its data the card on Projects and the way from it to the page stay out as well.
# See it with `env SHOW_HIDDEN=1 bundle exec jekyll serve`. To publish it, delete this file and the
# condition around its card in _pages/projects.md: a push that changes only a plugin does not start the
# deployment.
Jekyll::Hooks.register :site, :post_read do |site|
  next if ENV["SHOW_HIDDEN"]

  site.data.delete("knowledge_boundaries")
  (site.pages + site.static_files).each do |file|
    next unless file.relative_path.include?("knowledge-boundaries")

    site.pages.delete(file)
    site.static_files.delete(file)
  end
end
