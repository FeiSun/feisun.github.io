require "json"

module Jekyll
  # {% google_scholar_citations_exact entry.google_scholar_id %}
  # Exact count from _utils/google_citation_info.json with thousands separators
  # (4,933 rather than the abbreviated 4.93K of google_scholar_citations_loc).
  # Renders nothing when the id is not in the file.
  class GoogleScholarCitationsExactTag < Liquid::Tag
    def initialize(tag_name, params, tokens)
      super
      @article_id = params.strip
    end

    def self.data
      @data ||= begin
        file = File.join(File.dirname(__dir__), "_utils", "google_citation_info.json")
        File.exist?(file) ? JSON.parse(File.read(file)) : {}
      end
    end

    def render(context)
      count = self.class.data[context[@article_id]]
      return "" unless count.is_a?(Integer)

      count.to_s.reverse.scan(/\d{1,3}/).join(",").reverse
    end
  end
end

Liquid::Template.register_tag("google_scholar_citations_exact", Jekyll::GoogleScholarCitationsExactTag)
