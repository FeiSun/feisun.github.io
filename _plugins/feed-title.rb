# `title: blank` in _config.yml makes the theme print the full name instead.
# jekyll-feed takes the word as it is, so its title gets the name here.
Jekyll::Hooks.register :pages, :post_render do |page|
  config = page.site.config
  next unless page.url == '/feed.xml' && config['title'] == 'blank'

  name = config.values_at('first_name', 'middle_name', 'last_name').compact.join(' ')
  page.output = page.output.sub('>blank</title>', ">#{name}</title>")
end
