#!/usr/bin/env python3
"""ledger.py: writes assets/ledger.json from the cut list actually used (source, rights basis, checksum, placement)."""
import sys,json,hashlib,os,urllib.parse
from concurrent.futures import ThreadPoolExecutor
sys.argv=['x','ledger'];import cut
IA={'mayday50':('gov.archives.arc.44172','May Day celebration, Moscow, 1950 (NARA ARC 44172)','CC0 tag on archive.org; US National Archives copy'),
'katyn':('gov.archives.arc.1936842','Film on the Katyn massacre, US National Archives (NARA ARC 1936842)','CC0 tag on archive.org; US National Archives copy. Original production rights NOT independently confirmed'),
'funeral':('soviet-anthem-funeral-of-joseph-stalin-1953-high-quality','Funeral of Joseph Stalin, March 1953','CC0 asserted by the archive.org uploader; NOT independently confirmed'),
'yalta':('1945-02-15_Big_Three_Confer','Universal Newsreel, 15 Feb 1945, Big Three Confer','Public domain (Universal Newsreel)'),
'crimea1':('NPC-11129',"The President's Trip to the Crimea and the Middle East, part 1, 1945",'Public domain (US Government, Navy)'),
'potsdam':('NPC-10902','Potsdam Conference, 1945 (US Navy)','Public domain (US Government, Navy)'),
'lenin':('KinotecaLeninFuneral','Lenin funeral film, 1924 (NARA)','Public Domain Mark on archive.org'),
'tito':('1956-06-07_Red_Carpet_for_Tito','Universal Newsreel, 7 June 1956, Red Carpet for Tito','Public domain (Universal Newsreel)'),
'atomic':('AtomicExplosionTheStoryOfFiveAtomicBombs','Atomic Explosion, the story of five atomic bombs','Public Domain Mark on archive.org; US Government film'),
'nazistrike':('TheNazisStrike','Why We Fight: The Nazis Strike, 1943','Public domain (US Government)'),
'russia1':('BattleOfRussiaI','Why We Fight: The Battle of Russia, part 1, 1943','Public domain (US Government)'),
'russia2':('BattleOfRussiaII','Why We Fight: The Battle of Russia, part 2, 1943','Public domain (US Government)'),
'moviecamera':('ChelovekskinoapparatomManWithAMovieCamera','Man with a Movie Camera, D. Vertov, 1929','Public domain statement on archive.org'),
'romanovs':('FallOfRomanovs','The Fall of the Romanov Dynasty, E. Shub, 1927','Public Domain Mark on archive.org'),
'sixth':('DzigaVertovASixthPartOfTheWorld1926','A Sixth Part of the World, D. Vertov, 1926','Public Domain Mark on archive.org')}
C={'beria1':('Lavrenti-Beria.jpg','PD-Russia-1996 (Commons); photographer unknown, 1939'),'beria2':('Lavrentiy Beria leader of NKVD.jpg','PD-Russia-1996 (Commons); photographer unknown, 1939'),
'beria5':('Lavrenty Beria.jpg','PD-Russia-1996 (Commons); crop of the Library of Congress family photo'),'family':('Lavrenti Beria Stalins family.jpg','PD-Russia-1996 (Commons); Library of Congress exhibit; photographer unknown, 1931'),
'orders':('Вручение орденов ЦИК СССР.jpg','PD-Russia-1996 (Commons); photographer unknown, 8 Aug 1935'),'bier':('Dead Stalin bier.jpg','Public Domain Mark on Commons; page cites TopFoto as source and carries no US tag. CONFIRM before publication'),
'casket':("Stalin's casket on howitzer carriage draught by horses.jpg",'Public domain (US Government); Maj. Martin Manhoff, 9 Mar 1953'),'procession':("Stalin's funeral procession entering Manezhnaya Square from Okhotny Ryad.jpg",'Public domain (US Government); Maj. Martin Manhoff, 9 Mar 1953'),
'gazdiev':('Семья Газдиевых у тела умершей дочери (Казахстан).jpg','Public Domain Mark on Commons; photographer unknown, 1944; no US tag. CONFIRM before publication'),
'katmemo1':('Katyn - decision of massacre p1.jpg','PD-RU-exempt (official document), RGASPI, 5 Mar 1940'),'katmemo4':('Katyn - decision of massacre p4.jpg','PD-RU-exempt (official document), RGASPI, 5 Mar 1940'),
'letter346':('Execute 346 Berias letter to Politburo.jpg','PD-RU-exempt (official document), Jan 1940'),'res346':('Execute 346 Stalins resolution.jpg','PD-RU-exempt (official document), Jan 1940'),
'purge41':('Red Army purge 1941.jpg','PD-RU-exempt (official document), 29 Jan 1942'),'lub83':('KGB-Lubyanka-1983.jpg','Released to the public domain by the author (Commons user Not home), 1983')}
def sha(p):
    h=hashlib.sha256()
    with open(p,'rb') as f:
        while b:=f.read(1<<22): h.update(b)
    return h.hexdigest()
S=cut.load();U={}
for s in S: U.setdefault((s['k'],s['n']),[]).append([round(s['f0']/24,2),round(s['f1']/24,2)])
def row(x):
    (k,n),t=x
    if k=='f':
        p=next(f'assets/film/{n}{e}' for e in('.mp4','.mpeg','.mpg','.mov') if os.path.exists(f'assets/film/{n}{e}'));i,ti,l=IA[n];u='https://archive.org/details/'+i
    elif k=='s': p=cut.still(n);ti,l=C[n];u='https://commons.wikimedia.org/wiki/File:'+urllib.parse.quote(ti.replace(' ','_'))
    else: p=f'scenes/anim/{n}.mp4';ti='Original animation '+n;u='src/beria/ (this repository)';l='Original work made for this film'
    return dict(kind={'f':'footage','s':'still','a':'animation'}[k],id=n,title=ti,source=u,rights=l,retrieved=None if k=='a' else '2026-12-23',file=p,bytes=os.path.getsize(p),sha256=sha(p),used_at_seconds=t)
with ThreadPoolExecutor(3) as ex: R=list(ex.map(row,sorted(U.items())))
json.dump(R,open('assets/ledger.json','w'),ensure_ascii=False,indent=1);print(len(R),'assets')
