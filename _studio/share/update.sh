#!/bin/sh
# Takes the pictures that a link to this site shows in X, Slack and the like, from cards.html, and
# puts them into assets/img/share/. The site must be running: bundle exec jekyll serve
# Another address than http://localhost:4000 can be given: update.sh http://localhost:4001
set -e
cd "$(dirname "$0")"
to=../../assets/img/share
mkdir -p $to
shot=$(mktemp -d)/card.png
for card in home pubs projects; do
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --hide-scrollbars --blink-settings=preferredColorScheme=1 \
    --window-size=1200,630 --virtual-time-budget=9000 --screenshot="$shot" "file://$PWD/cards.html?${1:-http://localhost:4000}#$card" 2>/dev/null
  sips -s format jpeg -s formatOptions 88 "$shot" --out $to/$card.jpg >/dev/null
done
rm -r "$(dirname "$shot")"
ls -l $to
