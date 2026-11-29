require "active_support/all"
require 'json'

module Helpers
  extend ActiveSupport::NumberHelper
end

module Jekyll
  class GoogleScholarTotalCitationsTag < Liquid::Tag
    TotalCitations = { }

    def initialize(tag_name, params, tokens)
      super
      @scholar_id = params.strip

      if @scholar_id.nil? || @scholar_id.empty?
        puts "Invalid scholar_id provided"
      end
    end

    def render(context)
      scholar_id = context[@scholar_id.strip]

      begin
        # If the total citation count has already been fetched, return it
        if GoogleScholarTotalCitationsTag::TotalCitations[scholar_id]
          return GoogleScholarTotalCitationsTag::TotalCitations[scholar_id]
        end

        # Read the JSON file
        json_file = File.join(File.dirname(File.dirname(__FILE__)), '_utils', 'google_citation_info.json')
        if File.exist?(json_file)
          citation_data = JSON.parse(File.read(json_file))
          total_citations = citation_data.values.sum
        else
          puts "Citation info file not found at #{json_file}"
          total_citations = 0
        end

        # Format the citation count - display as integer without abbreviation
        total_citations = total_citations.to_s

      rescue Exception => e
        # Handle any errors that may occur during reading
        total_citations = "N/A"
        puts "Error reading total citation count for #{scholar_id}: #{e.class} - #{e.message}"
      end

      GoogleScholarTotalCitationsTag::TotalCitations[scholar_id] = total_citations
      return "#{total_citations}"
    end
  end
end

Liquid::Template.register_tag('google_scholar_total_citations', Jekyll::GoogleScholarTotalCitationsTag) 