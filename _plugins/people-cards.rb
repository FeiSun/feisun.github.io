# Builds site.data['people_cards'] for the "cards" People style (_includes/people_cards.liquid):
# every student and alumnus with the papers they wrote, from papers.bib and people.bib.
# A paper belongs to a person when an author's full name matches exactly.
require 'bibtex'

module Jekyll
  class PeopleCards < Generator
    safe true
    priority :high

    GROUPS = [%w[phd PhD], %w[master Master], %w[undergraduate Undergraduate]].freeze
    ROLES = { 'phd' => 'PhD student', 'master' => 'Master student', 'undergraduate' => 'Undergraduate' }.freeze

    def generate(site)
      @source = site.source
      students = site.collections['people'].docs.map { |d| student(d.data) }
      alumni = (site.data['alumni'] || {}).transform_values { |list| (list || []).map { |a| alumnus(a) } }
      everyone = students + alumni.values.flatten
      everyone.map { |p| p['slug'] }.tally.each { |s, n| Jekyll.logger.warn('People cards:', "#{n} people share the name #{s}") if n > 1 }
      by_name = {}
      everyone.each { |p| p['names'].each { |n| by_name[n] = p } }

      papers = load_papers(site)
      everyone.each do |p|
        mine = papers.select { |x| x['people'].any? { |n| by_name[n].equal?(p) } }
        mine = mine.map { |x| x.merge('co' => x['people'].filter_map { |n| by_name[n] }.reject { |q| q.equal?(p) }.map { |q| q.slice('name', 'slug', 'img') }) }
        lead = mine.find { |x| p['names'].include?(x['people'].first) } || mine.first
        p['lead'] = lead
        p['rest'] = mine - [lead]
        p['co'] = mine.flat_map { |x| x['co'].map { |q| q['slug'] } }.uniq.join(' ')
      end

      now = GROUPS.map { |key, label| { 'label' => label, 'people' => students.select { |s| s['category'] == key } } }
      past = alumni.map { |label, list| { 'label' => label, 'people' => list } }
      site.data['people_cards'] = [
        { 'title' => 'Students', 'groups' => now.reject { |g| g['people'].empty? } },
        { 'title' => 'Alumni', 'groups' => past.reject { |g| g['people'].empty? } }
      ].reject { |s| s['groups'].empty? }
    end

    private

    # 360px copies live in people/cards/<slug>.jpg; without one, the original photo, then the default avatar
    def image(slug, photo = nil)
      ["cards/#{slug}.jpg", photo].compact.find { |f| File.exist?(File.join(@source, 'assets/img/people', f)) } || 'cards/default.svg'
    end

    def student(data)
      slug = Utils.slugify(data['name'])
      info = data['info'].to_s
      with = info[%r{w/\s*(.+)$}, 1]
      since = info[/\((\d{4})-\)/, 1]
      role = ROLES[data['category']]
      {
        'name' => data['name'], 'names' => [data['name']], 'slug' => slug, 'category' => data['category'],
        'img' => image(slug, data['photo']), 'note' => with ? "with #{with}" : (since ? "since #{since}" : nil),
        'line' => with ? "#{role} · co-advised with #{with}" : (since ? "#{role}, since #{since}" : role),
        'homepage' => data['homepage'], 'scholar' => data['google_scholar'], 'github' => data['github'], 'award' => data['award']
      }
    end

    def alumnus(data)
      name = data['name'].to_s.sub(/\s*\(.*\)\s*$/, '')
      slug = Utils.slugify(name)
      card = data['card'] || {}
      scholar = data['url'].to_s.include?('scholar.google') ? data['url'] : nil
      {
        'name' => name, 'names' => [name, card['also']].compact, 'slug' => slug, 'img' => image(slug),
        'note' => card['short'], 'line' => card['was'] || data['note'], 'role' => card['role'], 'place' => card['place'],
        'logo' => card['logo'], 'wide' => card['wide'], 'homepage' => scholar ? nil : data['url'], 'scholar' => scholar
      }
    end

    def load_papers(site)
      order = 0
      %w[papers.bib people.bib].flat_map do |file|
        path = File.join(site.source, '_bibliography', file)
        next [] unless File.exist?(path)

        text = File.read(path, encoding: 'utf-8').sub(/\A---\s*\n.*?---\s*\n/m, '')
        parse(text, file).entries.values.map { |e| paper(e, file, order += 1) }
      end.compact.sort_by { |p| [-p['year'], p['order']] }
    end

    def parse(text, file)
      BibTeX.parse(text, filter: nil)
    rescue BibTeX::ParseError => e
      Jekyll.logger.warn('People cards:', "#{file} skipped, #{e.message}")
      BibTeX::Bibliography.new
    end

    def paper(entry, file, order)
      return unless entry[:title] && entry[:author] && entry[:year]

      year = entry[:year].to_s[/\d{4}/].to_i
      return if year.zero?

      abbr, note = [clean(entry[:abbr]), 'arXiv'].find { |x| !x.empty? }.match(/\A(.+?)\s*(\(.+\))?\z/).captures
      {
        'title' => clean(entry[:title]), 'year' => year, 'order' => order,
        'venue' => [abbr, year, note].compact.join(' '),
        'people' => entry[:author].to_s.split(/\s+and\s+/).map { |a| clean(a).split(/,\s*/, 2).reverse.join(' ') },
        'url' => file == 'papers.bib' ? "/publications/##{entry.key}" : entry[:html].to_s
      }
    end

    def clean(value)
      value.to_s.delete('{}').gsub('\\&', '&').gsub(/[*†‡§¶‖^]/, '').split.join(' ')
    end
  end
end
