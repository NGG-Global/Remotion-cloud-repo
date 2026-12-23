import fs from "fs"; import * as d3 from "d3-geo"; import * as T from "topojson-client";
const w50=JSON.parse(fs.readFileSync("node_modules/world-atlas/countries-50m.json"));
const w10=JSON.parse(fs.readFileSync("node_modules/world-atlas/countries-10m.json"));
const l10=JSON.parse(fs.readFileSync("node_modules/world-atlas/land-10m.json"));const L10=(()=>{const f=T.feature(l10,l10.objects.land);const gs=(f.features||[f]).flatMap(x=>x.geometry.type==="Polygon"?[x.geometry.coordinates]:x.geometry.coordinates);const ok=[];for(const c of gs){const one=[c[0]];if(d3.geoArea({type:"Polygon",coordinates:one})<6)ok.push(c.filter((r,i)=>!i||d3.geoArea({type:"Polygon",coordinates:[r]})>6));}console.log(gs.length,ok.length);return{type:"MultiPolygon",coordinates:ok}})();
const SU=["Russia","Ukraine","Belarus","Moldova","Estonia","Latvia","Lithuania","Georgia","Armenia","Azerbaijan","Kazakhstan","Uzbekistan","Turkmenistan","Kyrgyzstan","Tajikistan"];
const W=1280,H=720;
const pick=(w,n)=>w.objects.countries.geometries.filter(g=>n.includes(g.properties.name));
const path=(p,g)=>(d3.geoPath(p).digits(1)(g)||"");
const out={};
const pts=(p,o)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,p(v).map(x=>+x.toFixed(1))]));
{ // USSR wide
 const su=T.merge(w50,pick(w50,SU));
 const p=d3.geoConicEqualArea().parallels([45,70]).rotate([-97,0]).center([0,57]).clipExtent([[-200,-200],[W+200,H+200]]);
 p.fitExtent([[60,70],[W-60,H-60]],su);
 const camps={solovki:[35.7,65.0],belomor:[34.8,62.9],vorkuta:[64,67.5],inta:[60.1,66],ukhta:[53.7,63.6],kotlas:[46.6,61.3],perm:[56.2,58],norilsk:[88.2,69.3],karaganda:[73.1,49.8],kengir:[67.7,47.8],spassk:[73.4,49.5],mariinsk:[87.7,56.2],tomsk:[85,56.5],kansk:[95.7,56.2],taishet:[98,55.9],bratsk:[101.6,56.2],magadan:[150.8,59.6],kolyma1:[152.4,62.5],kolyma2:[148.2,62.8],susuman:[148.1,62.8],svobodny:[128.1,51.4],komsomolsk:[137,50.5],vanino:[140.2,49.1],mordovia:[43.2,54.2],dmitrov:[37.5,56.3],vyatka:[52.3,59.8],ivdel:[60.4,60.7],salekhard:[66.6,66.5],igarka:[86.5,67.5],ekibastuz:[75.3,51.7],chita:[113.5,52],yakutsk:[129.7,62],pechora:[57.2,65.1],nizhny:[56.8,57],omsk:[73.4,55],akmol:[71.0,51.1],butugychag:[149.2,61.3],pevek:[170.3,69.7],nakhodka:[132.9,42.8],kizel:[57.6,59.05]};
 const cities={moscow:[37.6,55.75],grozny:[45.7,43.3],crimea:[34.1,45.0],kaz1:[70.9,53.2],kaz2:[76.9,43.3],kaz3:[63.6,53.2],frunze:[74.6,42.9],tashkent:[69.3,41.3],samarkand:[67,39.7],ural:[56.8,58.5],mari:[48,56.6],baku:[49.9,40.4],georgia:[43.5,42.2],semipal:[78.4,50.1],nazran:[44.8,43.2]};
 out.ussr={land:path(p,T.merge(w50,w50.objects.countries.geometries)),su:path(p,su),borders:path(p,T.mesh(w50,{type:"GeometryCollection",geometries:pick(w50,SU)},(a,b)=>a!==b)),camps:Object.values(pts(p,camps)),cities:pts(p,cities)};
}
const near=(w,c,s)=>{const p=d3.geoMercator().center(c).scale(s).translate([W/2,H/2]).clipExtent([[-60,-60],[W+60,H+60]]);
 return [p,path(p,L10)]};
{ const [p,l]=near(w10,[44.6,42.3],3600);
 out.caucasus={land:l,borders:path(p,T.mesh(w10,w10.objects.countries,(a,b)=>a!==b)),cities:pts(p,{merkheuli:[41.13,42.99],sukhumi:[41.02,43.0],baku:[49.87,40.41],tiflis:[44.8,41.72]})}; }
{ const p=d3.geoConicEqualArea().parallels([52,68]).rotate([178,0]).center([0,60.5]).scale(1330).translate([W/2,H/2]).clipExtent([[-60,-60],[W+60,H+60]]);
 const g=d3.geoGraticule().step([5,5])();
 out.bering={land:path(p,L10),grat:path(p,g)}; }
{ const [p,l]=near(w10,[23.5,52.3],3000);
 out.poland={land:l,cities:pts(p,{katyn:[31.8,54.77],kalinin:[35.9,56.86],kharkov:[36.2,50],warsaw:[21,52.23]})}; }
fs.writeFileSync("/home/user/Remotion-cloud-repo/src/beria/geo.json",JSON.stringify(out));
for(const k in out) console.log(k,JSON.stringify(out[k]).length);
