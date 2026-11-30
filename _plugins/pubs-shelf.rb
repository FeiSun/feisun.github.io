# Liquid filter for the "shelf" Pubs style (_includes/pub_shelf.liquid). Takes the rendered list and returns
# the volumes of _data/pub_topics.yml with their counts, the preprints for the draft, and the list with
# every paper's topics on it. A paper missing from pub_topics.yml stays in the list, in no volume.
require 'cgi'
require 'nokogiri'

module Jekyll
  module PubShelf
    def pub_shelf(content)
      data = @context.registers[:site].data['pub_topics']
      volumes = data['volumes'].map { |v| v.merge('name' => Array(v['lines']).join(' ')) }
      members = (data['papers'] || {}).transform_values { |ids| Array(ids) }
      doc = Nokogiri::HTML5.fragment(content)
      pubs = doc.css('.publications .pub')

      warn_about(pubs.map { |p| p['id'] }, members, volumes.map { |v| v['id'] })
      pubs.each { |pub| label(pub, volumes.select { |v| members.fetch(pub['id'], []).include?(v['id']) }) }
      counts = pubs.flat_map { |p| p.parent['data-topics'].split }.tally

      preprints = pubs.select { |p| p.parent.parent.previous_element&.text.to_s.strip == 'Preprint' }
      preprints.each { |p| p.parent['data-topics'] = "#{p.parent['data-topics']} preprint".strip }
      {
        'content' => doc.to_html, 'preprints' => preprints.size, 'sheets' => sheets(preprints),
        'volumes' => volumes.map { |v| v.merge('count' => counts.fetch(v['id'], 0)) }
      }
    end

    private

    def label(pub, volumes)
      pub.parent['data-topics'] = volumes.map { |v| v['id'] }.join(' ')
      return if volumes.empty?

      marks = volumes.map { |v| "<i style=\"--mark:#{v['mark'] || v['cloth']};--mark-dark:#{v['mark_dark'] || v['cloth']}\"></i>" }
      pub.prepend_child("<span class=\"ps-marks\" aria-hidden=\"true\">#{marks.join}</span>")
      pub.at_css('.pub-body').add_child("<p class=\"ps-topics\">Topics: #{CGI.escapeHTML(volumes.map { |v| v['name'] }.join(', '))}</p>")
    end

    # at most three sheets, the newest arXiv number last and so on top
    def sheets(preprints)
      all = preprints.map { |p| { 'title' => p.at_css('.title').text.strip, 'arxiv' => p.at_css('.periodical')&.text.to_s[/arXiv:[\d.]+/] } }
      all.sort_by.with_index { |s, i| [s['arxiv'] || 'z', i] }.last(3)
    end

    def warn_about(keys, members, ids)
      { 'in no topic' => keys - members.keys, 'not on the page' => members.keys - keys, 'unknown topic' => members.values.flatten.uniq - ids }
        .each { |what, list| Jekyll.logger.warn('Pubs shelf:', "#{what}: #{list.join(', ')}") unless list.empty? }
    end
  end
end

Liquid::Template.register_filter(Jekyll::PubShelf)
