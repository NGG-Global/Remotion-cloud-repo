U=$(python3 -c "
import sys;sys.path.insert(0,'.');import img;print(img.url('Беломорско-Балтийский водный путь (1933) документальный фильм.webm'))")
for i in $(seq 1 15); do curl -sSfL -A 'DocumentaryResearch/1.0' -C - -o assets/film/belomor.webm.part "$U" && mv assets/film/belomor.webm.part assets/film/belomor.webm && echo ok && break; sleep 20; done
