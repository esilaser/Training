/* Prüft den Plan-Generator für viele Einstellungen:
   kein Teilbereich (Schulter seitlich/hinten, Rudern, Beinbeuger ...) ohne direkte Sätze,
   keine Übung öfter als 2x pro Woche. Aufruf: node tests/plan-check.js */
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage();
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
const D3={0:'g',2:'g',4:'g'},D4={0:'g',1:'g',3:'g',4:'g'},D5={0:'g',1:'g',2:'g',3:'g',4:'g'};
const S=[];
for(const days of [D3,D4,D5,{1:'g',3:'g',5:'g'}])for(const lvl of [1,2])for(const split of ['auto','gk','ou','ppl','bro'])for(const x of [-1,0,1])
  S.push({days,lvl,split,pad:{x,y:.1}});
S.push({days:{1:'g',3:'g',5:'g'},lvl:1,split:'auto',pad:{x:-1,y:.01},focus:['ruecken','brust','schultern','arme'],noG:['wa'],ban:['kniebeuge','glute_bridge','dip_maschine','bizeps_maschine','dip_assist','reverse_butterfly','wadenheben']});
const r=await p.evaluate(list=>{const out=[];for(const o of list){S.setup=Object.assign(S.setup,{focus:[],noG:[],ban:[],goal:'muskel',ss:false,mach:true,dur:'auto'},o);S.meso=null;S.history=[];S.swaps={};genPlan();
  const T=targets(),P=planVol(),errs=[],cnt={};
  for(const wd in S.plan.days)S.plan.days[wd].items.forEach(it=>{if(it.id!=='warm'&&EXM[it.id].g!=='ca')cnt[it.id]=(cnt[it.id]||0)+1});
  for(const id in cnt)if(cnt[id]>2)errs.push(id+' '+cnt[id]+'x');
  for(const g of GORD)if(T[g]>0)subGaps(P.src[g],g,T[g]).forEach(k=>errs.push('fehlt '+SUBN[g+k]+' (Ziel '+T[g]+')'));
  const v=Object.fromEntries(GORD.map(g=>[g,P.v[g]])),mins=Object.values(S.plan.days).map(d=>dayMin(d.items));
  out.push({o:JSON.stringify(o.days)+' lvl'+o.lvl+' '+o.split+' x'+o.pad.x+(o.focus?' CRISHA':''),errs,mins,types:S.plan.types.join('/')})}return out},S);
let bad=0;for(const x of r){if(x.errs.length)bad++;console.log((x.errs.length?'FEHLER ':'ok     ')+x.o+' ['+x.types+'] min '+x.mins.join(',')+(x.errs.length?'  -> '+x.errs.join('; '):''))}
console.log(`\n${r.length-bad} von ${r.length} Einstellungen ohne Lücke und ohne Dopplung`);await b.close();process.exit(bad?1:0)})();
