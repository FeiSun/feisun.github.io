# Skip re-minifying prebuilt data/JS bundles under misc/citations_vis/
if defined?(Jekyll::Terser::JSFile)
  module SkipTerserForPrebuiltSubsites
    def write(dest)
      if path.include?("/misc/citations_vis/")
        dest_path = destination(dest)
        return false if File.exist?(dest_path) && !modified?

        FileUtils.mkdir_p(File.dirname(dest_path))
        FileUtils.cp(path, dest_path)
        return true
      end
      super
    end
  end

  Jekyll::Terser::JSFile.prepend(SkipTerserForPrebuiltSubsites)
end
