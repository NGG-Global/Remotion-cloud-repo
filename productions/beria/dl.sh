#!/bin/bash
# usage: dl.sh  (reads "name|identifier|file" lines on stdin, 5 parallel)
export D=/home/user/Remotion-cloud-repo/productions/beria/assets/film
one(){ IFS='|' read n i f <<<"$1"; u=$(python3 -c "import urllib.parse,sys;print('https://archive.org/download/'+sys.argv[1]+'/'+urllib.parse.quote(sys.argv[2]))" "$i" "$f"); curl -sSfL --retry 5 --retry-all-errors -C - -o "$D/$n.part" "$u" && mv "$D/$n.part" "$D/$n" && echo "ok $n" || echo "FAIL $n"; }
export -f one; tr '\n' '\0' | xargs -0 -P${P:-6} -I{} bash -c 'one "$1"' _ {}
