# Run from the site root with bundle exec ruby _studio/marginalia/folio_test.rb
require "jekyll"
require "minitest/autorun"
require "nokogiri"

class FolioTest < Minitest::Test
  def render(issue = nil)
    file = File.expand_path("../../misc/marginalia/folio.html", __dir__)
    template = Liquid::Template.parse(File.read(file).split("---\n", 3).last)
    site = Jekyll::Site.new(Jekyll.configuration("safe" => true, "skip_config_files" => true, "disable_disk_cache" => true))
    assigns = { "site" => { "data" => { "marginalia_2026" => issue }, "pages" => [] } }
    Nokogiri::HTML5(template.render!(assigns, registers: { site: site }, filters: [Jekyll::Filters]))
  end

  def test_typewriter_without_an_issue
    page = render
    assert page.at_css("#draft")
    assert page.at_css("#navbar")
    assert_empty page.css("#records, #chapters, .chapter")
    assert_empty page.css("form, script[src^='http']")
    policy = page.at_css("meta[http-equiv='Content-Security-Policy']")["content"]
    assert_includes policy, "connect-src 'none'"
    assert_includes policy, "form-action 'none'"
  end

  def test_chapters_follow_the_cover_in_both_languages
    page = render("view" => {}, "data" => {})
    cover = File.expand_path("../../misc/marginalia/index.html", __dir__)
    chapters = YAML.safe_load(File.read(cover).split("---\n", 3)[1]).fetch("chapters")
    ids = chapters.map(&:first)
    assert_equal ids, page.css("main > section").map { |section| section["id"] }
    assert_equal ids, page.css("#chapters a").map { |link| link["href"].delete_prefix("#") }
    assert_equal ids[1...-1], page.css("section[data-next][data-next-en]").map { |section| section["id"] }
    assert_equal "#paper", page.at_css("#openBook")["href"]
    assert_equal %w[#hundred #months], page.css(".storyActions a").map { |link| link["href"] }
  end

  def test_copy_cannot_create_markup_or_close_the_data_block
    text = %q{"></script><b id="injected">literal text</b> & <}
    page = render("view" => { "proof" => [text, text] }, "data" => { "text" => text })
    assert_empty page.css("#injected")
    assert_equal text, page.at_css("#proof .lede").text
    assert_equal text, page.at_css("#proof .lede")["data-en"]
    assert_equal text, JSON.parse(page.at_css("#records").content)["text"]
  end
end
