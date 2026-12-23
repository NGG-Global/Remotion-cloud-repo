#!/bin/bash
# keep retrying throttled stills slowly, one connection
for r in 1 2 3 4 5 6; do cat img[0-9]*.txt > cache/imgall.txt; python3 img.py cache/imgall.txt > cache/imgall.log; grep -q FAIL cache/imgall.log || break; sleep 25; done; echo done >> cache/imgall.log
