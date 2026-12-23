import json
W=[];S=[]
bounds=[0,445,885,1e9]
for i in range(3):
    d=json.load(open(f'transcripts/p{i}.json'));o=i*440
    for w in d['words']:
        a=w['start']+o
        if bounds[i]<=a<bounds[i+1]: W.append(dict(w=w['word'].strip(),s=round(a,2),e=round(w['end']+o,2)))
    for s in d['segments']:
        a=s['start']+o
        if bounds[i]-3<=a<bounds[i+1]: S.append((round(a,1),round(s['end']+o,1),s['text'].strip()))
json.dump(W,open('transcripts/words.json','w'),ensure_ascii=False)
json.dump(S,open('transcripts/segments.json','w'),ensure_ascii=False)
for s in S: print(s[0],s[2])
