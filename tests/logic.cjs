const fs=require('fs'),assert=require('assert'),path=require('path');
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').match(/<script>([\s\S]+)<\/script>/)[1];
const injected=source.replace('initialize();requestAnimationFrame(frame);','initialize();window.testAPI={zones:()=>zones,phase:()=>phase,health:()=>health,score:()=>score,selected:()=>selected,charges:()=>charges,elapsed:()=>elapsed,quietFor:()=>quietFor,stats:()=>({...stats}),effects:()=>effects,penalize,containmentBonus,tick,attack,infect,select,stain:()=>[...stain],optics:()=>({clock:opticsClock,region:opticsRegion,change:opticsChange}),setLevel,level:()=>level(),setHealth:v=>health=v,updateUI,draw};requestAnimationFrame(frame);');
const canvas=new Proxy({}, {get(o,k){if(k==='createRadialGradient')return ()=>({addColorStop(){}});if(k in o)return o[k];return ()=>{}},set(o,k,v){o[k]=v;return true}});
class Element{constructor(){this.style={};this.classes=new Set();this.classList={toggle:(k,on)=>{on?this.classes.add(k):this.classes.delete(k)}};this.handlers={};this.count={};this.hidden=false;this.disabled=false;this.children=[]}getContext(){return canvas}addEventListener(k,f){this.handlers[k]=f}appendChild(c){this.children.push(c)}querySelector(){return this.count}setAttribute(){}getBoundingClientRect(){return {left:0,top:0,width:900,height:560}}}
function build(seed,storage,reduce=false){let state=seed>>>0;const math=Object.create(Math);math.random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
const nodes=new Map();const document={getElementById(k){if(!nodes.has(k)){const e=new Element();if(k==='field')e.parentElement=new Element();nodes.set(k,e)}return nodes.get(k)},createElement(){return new Element()},under:null,elementFromPoint(){return this.under===null?this.getElementById("field"):this.under},activeElement:{tagName:"BUTTON"}};
const window={matchMedia:()=>({matches:reduce}),localStorage:storage&&{getItem:k=>storage[k]??null,setItem:(k,v)=>{storage[k]=String(v)}},handlers:{},addEventListener(k,f){this.handlers[k]=f}};
new Function('document','window','Math','requestAnimationFrame',injected)(document,window,math,()=>{});
return {api:window.testAPI,$:document.getElementById.bind(document),window,math,document}}
{
 const {api:t,$,window}=build(12);assert.equal(t.phase(),'ready');t.draw(1);$('action').onclick();
 const sites=t.zones().flatMap(z=>z.cells).filter(c=>c.state==='latent');assert.equal(sites.length,36);
 const first=sites.filter(c=>c.activationAt<48).length,last=sites.filter(c=>c.activationAt>=87).length;assert(last>first);assert(sites.every(c=>c.activationAt>=9&&c.activationAt<=113));
 assert.equal(t.stats().originalTotal,39);
 const z=t.zones()[1],c=z.cells.find(x=>x.state==='latent');t.attack(c);assert.equal(c.state,'latent');
 $('soup').onclick();let prevented=false;window.handlers.keydown({code:'Space',key:' ',preventDefault(){prevented=true},repeat:false});assert(prevented);assert.equal(t.phase(),'paused');assert.equal(t.charges().soup,1);
 window.handlers.keydown({code:'Space',key:' ',preventDefault(){},repeat:false});assert.equal(t.phase(),'running');
 for(const z of t.zones()){z.viruses=[];for(const c of z.cells)if(c.state==='infected')c.state='healthy'}
 t.tick(.5);assert.equal(t.phase(),'running');assert.equal(t.quietFor(),0);
 c.activationAt=t.elapsed();t.tick(.01);assert.equal(c.state,'infected');assert.equal(z.viruses.length,1);z.viruses=[];c.age=13.9;t.tick(.15);assert.equal(c.state,'dead');assert(z.viruses.length===3);assert.equal(t.score(),0);t.attack(z.viruses[0]);assert.equal(t.score(),5);assert(t.effects().some(e=>e.kind==='points'&&e.amount===5));t.penalize(500);assert.equal(t.score(),0);
 z.viruses=[];let good=z.cells.find(x=>x.state==='healthy');t.infect(good);for(let i=0;i<3;i++)t.attack(good);assert.equal(good.state,'healthy');
 $('rest').onclick();assert.equal(c.state,'healthy');$('water').onclick();assert.equal(t.charges().water,1);
 for(const z of t.zones()){z.viruses=[];for(const c of z.cells)c.state='healthy'}
 t.tick(7.9);assert.equal(t.phase(),'running');t.tick(.11);assert.equal(t.phase(),'won');$('action').onclick();t.setHealth(.001);t.tick(1);assert.equal(t.phase(),'lost');$('reset').onclick();assert.equal(t.phase(),'ready');t.draw(2);console.log('Unit checks PASS: 36 latent sites, activation, 3-particle rupture, score floor, immediate reward, 3-hit cure, power-ups, Space after button focus, 8s final scan, win/loss/reset, render calls.');
}

{
 function isolated(seed){const {api:t,$}=build(seed);$('action').onclick();t.select(1);const z=t.zones()[1],c=z.cells.find(c=>c.state==='infected');for(const zone of t.zones())zone.viruses=[];return {t,c,z}}
 const quick=isolated(12),slow=isolated(12),rupture=isolated(12);
 for(let i=0;i<3;i++)quick.t.attack(quick.c);
 slow.c.age=11;for(let i=0;i<3;i++)slow.t.attack(slow.c);
 assert(quick.t.score()>slow.t.score());assert.equal(quick.t.stats().originalSaved,1);
 const oldBonus=rupture.t.containmentBonus();rupture.c.age=13.99;rupture.t.tick(.02);
 assert.equal(rupture.t.score(),0);assert.equal(rupture.t.stats().ruptures,1);
 for(const v of [...rupture.z.viruses])rupture.t.attack(v);
 assert(rupture.t.score()<quick.t.score());assert(rupture.t.containmentBonus()<oldBonus);
 quick.t.infect(quick.c);for(let i=0;i<3;i++)quick.t.attack(quick.c);assert.equal(quick.t.stats().originalSaved,1);
 assert(quick.t.effects().some(e=>e.kind==='points'));quick.t.draw(5);
 console.log('Scoring checks PASS: early bonus, no debt, rupture farming is inferior, original-site reward only once, visible score effects.');
}
{
 const {api:t,$}=build(12);$('action').onclick();const zones=t.zones(),still={vx:0,vy:0,r:9,angle:0,life:0,grace:99,original:false};
 for(const z of zones){z.viruses=[];for(const c of z.cells)if(c.state==='infected')c.state='healthy'}
 assert(zones[0].cells.length<zones[1].cells.length&&zones[3].cells.length>zones[1].cells.length);
 t.select(1);zones[1].viruses=[{...still,x:450,y:280,kind:'splitter'}];t.attack({x:450,y:280});
 assert.equal(zones[1].viruses.length,2);assert(zones[1].viruses.every(v=>v.kind==='standard'));
 for(const v of [...zones[1].viruses])t.attack(v);assert.equal(zones[1].viruses.length,0);
 zones[1].viruses=[{...still,x:450,y:280,life:2.5,kind:'cloaked'}];t.draw(1);t.attack({x:450,y:280});assert.equal(zones[1].viruses.length,0);
 zones[2].viruses=[{...still,x:600,y:280,kind:'standard'}];for(let i=0;i<120;i++)t.tick(.01);assert(zones[2].viruses[0].x>601);zones[2].viruses=[];
 const cost=i=>{const c=zones[i].cells.find(c=>c.state==='healthy');t.setHealth(100);t.infect(c);c.age=13.999;t.tick(.002);zones[i].viruses=[];return 100-t.health()};
 assert(cost(0)>1.9*cost(4));assert(cost(2)>1.9*cost(4));
 for(let i=0;i<6;i++){t.select(i);t.draw(1)}
 console.log('Region and strain checks PASS: cell counts, splitter, cloaked, heart pulse, rupture costs.');
}
{
 const {api:t,$}=build(12);$('action').onclick();const zones=t.zones();
 for(const z of zones){z.viruses=[];for(const c of z.cells)if(c.state==='infected')c.state='healthy';for(const c of z.cells)if(c.state==='latent')c.activationAt=1e9}
 const v=(x,y,kind)=>({x,y,vx:0,vy:0,r:9,angle:0,life:0,grace:99,original:false,kind});
 zones[1].viruses=[v(200,200,'standard'),v(600,300,'splitter'),v(450,400,'cloaked')];zones[2].viruses=[v(450,100,'standard')];
 const sick=zones[1].cells.find(c=>c.state==='healthy');t.infect(sick);
 t.select(1);$('antibody').onclick();assert.equal(t.charges().antibody,1);assert(zones[1].antibodies.length>0);assert.equal(zones[2].antibodies.length,0);
 for(let i=0;i<120;i++){t.tick(.05);t.draw(i)}
 assert.equal(zones[1].viruses.length,0);assert.equal(zones[2].viruses.length,1);assert.equal(sick.state,'infected');assert.equal(sick.hits,0);assert.equal(t.score(),0);assert.equal(t.stats().destroyed,0);
 for(let i=0;i<100;i++)t.tick(.05);assert.equal(zones[1].antibodies.length,0);
 $('antibody').onclick();$('antibody').onclick();assert.equal(t.charges().antibody,0);$('reset').onclick();assert.equal(t.charges().antibody,2);assert(t.zones().every(z=>!z.antibodies.length));
 console.log('Antibody checks PASS: one region only, all strains, cells untouched, no points, expiry, charges, reset.');
}
{
 const {api:t,$,window}=build(12);const saved={};window.localStorage={getItem:k=>saved[k]??null,setItem:(k,v)=>{saved[k]=String(v)}};
 $('action').onclick();assert.equal($('report').hidden,true);const z=t.zones()[1];t.select(1);z.viruses=[];
 const c=z.cells.find(c=>c.state==='infected');for(let i=0;i<3;i++)t.attack(c);t.attack({x:-500,y:-500});
 assert.equal(z.saved,1);assert.equal(t.stats().shots,4);assert.equal(t.stats().hits,3);
 const d=z.cells.find(c=>c.state==='infected');d.age=13.999;t.tick(.01);assert.equal(z.ruptures,1);
 $('soup').onclick();const before=t.score();t.setHealth(.001);t.tick(1);assert.equal(t.phase(),'lost');
 const report=$('report');assert.equal(report.hidden,false);assert(report.innerHTML.includes('LUNGS · WORST HIT</td><td>1</td><td>1</td>'));assert(report.innerHTML.includes('Accuracy 75%'));assert(report.innerHTML.includes('Soup 1 · Water 0'));
 assert.equal(t.score(),before+Math.min(300,5));assert.equal(saved['virus-attack-best-acute'],String(t.score()));
 $('mute').onclick();assert.equal(saved['virus-attack-muted'],'1');assert.equal($('muteState').textContent,' OFF');assert.equal(saved['virus-attack-music-off'],undefined);$('mute').onclick();assert.equal(saved['virus-attack-muted'],'0');$('music').onclick();assert.equal(saved['virus-attack-music-off'],'1');assert.equal($('musicState').textContent,' OFF');assert.equal($('muteState').textContent,' ON');$('music').onclick();assert.equal(saved['virus-attack-music-off'],'0');
 $('action').onclick();assert.equal(report.hidden,true);assert.equal(t.stats().shots,0);assert(t.zones().every(z=>!z.saved&&!z.ruptures));
 console.log('Report and sound checks PASS: region figures, accuracy, power-ups, best score, score unchanged, separate music and sound settings remembered, silent without Web Audio.');
}
{
 const saved={'virus-attack-best':'5410'};let {api:t,$}=build(12,saved);
 assert.equal(t.level().name,'Acute');assert.equal(saved['virus-attack-best-acute'],'5410');assert.equal($('levels').hidden,false);
 const wake=key=>{t.setLevel(key);$('action').onclick();const z=t.zones()[4],c=z.cells.find(c=>c.state==='latent');
  const l=t.level();assert.equal($('levelScore').textContent,' · '+l.name.toUpperCase());assert(t.zones().flatMap(z=>z.cells).filter(c=>c.state==='latent').every(c=>c.activationAt<=l.latentMax));
  c.activationAt=0;t.tick(.001);assert.equal(z.viruses.length,l.shed);z.viruses=[];
  c.age=l.rupture-.1;t.tick(.05);assert.equal(c.state,'infected');t.tick(.1);assert.equal(c.state,'dead');
  t.setLevel('mild');assert.equal(t.level(),l);
  t.setHealth(.0001);t.tick(1);assert.equal(t.phase(),'lost');assert.equal($('levels').hidden,true);assert($('report').innerHTML.includes('Level '+l.name));assert($('report').innerHTML.includes('Best on '+l.name));$('reset').onclick()};
 for(const key of ['mild','critical','acute'])wake(key);
 assert.equal(saved['virus-attack-best-acute'],'5410');assert('virus-attack-best-critical' in saved);
 const frame=$('field').parentElement.classes;assert(frame.has('choosing'));$('action').onclick();assert(!frame.has('choosing'));
 t.setHealth(.0001);t.tick(1);assert(frame.has('reporting')&&!frame.has('choosing'));$('action').onclick();assert(!frame.has('reporting')&&!frame.has('choosing'));$('reset').onclick();assert(frame.has('choosing'));
 t.setLevel('critical');({api:t,$}=build(3,saved));assert.equal(t.level().name,'Critical');
 console.log('Level checks PASS: releases, rupture time, incubation window, locked during play, separate bests, earlier best kept, level remembered.');
}
{
 const {api:t,$,math}=build(12);$('action').onclick();const zones=t.zones();for(const z of zones){z.viruses=[];for(const c of z.cells)if(c.state!=='healthy')c.state='healthy'}
 const v={x:450,y:280,vx:0,vy:0,r:9,angle:0,life:0,grace:99,original:false,kind:'standard'};zones[4].viruses=Array.from({length:15},()=>({...v}));
 let clock=1;const show=s=>{for(let i=0;i<s*20;i++){clock+=.05;t.draw(clock)}};
 const state=JSON.stringify([zones,t.score(),t.health(),t.elapsed()]);const real=math.random;math.random=()=>{throw Error('map used the gameplay random numbers')};
 show(3);math.random=real;assert.equal(JSON.stringify([zones,t.score(),t.health(),t.elapsed()]),state);
 assert(t.stain()[4]>.6);assert.equal(t.stain()[0],0);const peak=t.stain()[4];
 $('pause').onclick();zones[4].viruses=[];show(2);assert.equal(t.stain()[4],peak);$('action').onclick();
 show(1);assert(t.stain()[4]>.3);show(3.5);assert.equal(t.stain()[4],0);
 console.log('Living body checks PASS: map changes nothing in the game, stain follows the outbreak, holds on pause, fades on recovery.');
}
{
 const {api:t,$,window}=build(12);const press=(key,more={})=>window.handlers.keydown({key,code:'',repeat:false,preventDefault(){},...more});
 $('field').getBoundingClientRect=()=>({left:100,top:50,width:900,height:560});
 const put=()=>{t.zones()[2].viruses=[{x:300,y:200,vx:0,vy:0,r:9,angle:0,life:0,grace:99,original:false,kind:'standard'}]};
 const left=()=>t.zones()[2].viruses.length;
 window.handlers.pointermove({clientX:400,clientY:250});put();press('z');assert.equal(left(),1);assert.equal(t.stats().shots,0);
 $('action').onclick();put();press('3');assert.equal(t.selected(),2);press('z');assert.equal(left(),0);assert.equal(t.stats().shots,1);
 put();press('z',{repeat:true});press('z',{ctrlKey:true});assert.equal(left(),1);assert.equal(t.stats().shots,1);press('Z');assert.equal(left(),0);
 put();window.handlers.pointermove({clientX:20,clientY:250});press('z');assert.equal(left(),1);assert.equal(t.stats().shots,2);
 for(const [key,power] of [['q','soup'],['w','water'],['e','rest'],['r','antibody']]){press(key,{ctrlKey:true});press(key,{repeat:true});assert.equal(t.charges()[power],2);press(key);assert.equal(t.charges()[power],1)}
 $('pause').onclick();press('q');assert.equal(t.charges().soup,1);window.handlers.pointermove({clientX:400,clientY:250});press('z');assert.equal(t.stats().shots,2);
 console.log('Key checks PASS: Z fires at the pointer once per press, also right after changing region; power-up keys; browser shortcuts, holds and pause ignored.');
}
{
 const {api:t,$,math}=build(29);$('action').onclick();
 t.draw(1);t.draw(1.1);const before=t.optics().clock;
 t.select(2);const z=t.zones()[2];z.viruses=[];const c=z.cells[0];t.infect(c,true);
 const center={x:c.x,y:c.y};
 const snapshot=JSON.stringify([t.zones(),t.score(),t.elapsed(),t.health()]);
 const real=math.random;math.random=()=>{throw Error('optics used gameplay random numbers')};
 t.draw(1.2);assert.equal(t.optics().region,2);assert.equal(t.optics().change,t.optics().clock);assert(t.optics().clock>before);
 assert.equal(JSON.stringify([t.zones(),t.score(),t.elapsed(),t.health()]),snapshot);
 t.attack(center);t.attack(center);t.attack(center);assert.equal(c.state,'healthy');assert(t.effects().some(e=>e.kind==='cure'));
 math.random=real;const stopped=t.optics().clock;$('pause').onclick();t.draw(2);assert.equal(t.optics().clock,stopped);
 const reduced=build(29,undefined,true);reduced.$('action').onclick();reduced.api.draw(1);reduced.api.select(2);reduced.api.draw(2);assert.equal(reduced.api.optics().clock,0);
 console.log('Darkfield checks PASS: optical transition does not move targets or use gameplay RNG; cure pulse, pause and reduced motion.');
}
{
 const saved={},{api:t,$,window,document}=build(12,saved);let now=1e6;const real=performance.now;performance.now=()=>now;
 const z=()=>window.handlers.keydown({key:'z',code:'KeyZ',repeat:false,preventDefault(){}});
 const button=f=>{const b={disabled:false,clicks:0,click(){this.clicks++;f?.()}};b.closest=()=>b;return b};
 $('field').getBoundingClientRect=()=>({left:0,top:0,width:900,height:560});$('body').getBoundingClientRect=()=>({left:0,top:0,width:248,height:430});
 window.handlers.pointermove({clientX:150,clientY:308});
 const begin=$('action');begin.closest=()=>begin;begin.click=()=>begin.onclick();document.under=begin;z();assert.equal(t.phase(),'running');
 document.under=$('body');z();assert.equal(t.selected(),5);assert.equal(t.stats().shots,0);
 const any=button();document.under=any;z();assert.equal(any.clicks,1);any.disabled=true;z();assert.equal(any.clicks,1);
 document.under=begin;t.setHealth(.0001);t.tick(1);assert.equal(t.phase(),'lost');z();assert.equal(t.phase(),'lost');now+=1000;z();assert.equal(t.phase(),'running');
 $('reset').onclick();
 const lone=x=>{t.select(0);const q=t.zones()[0];q.viruses=[{x:300,y:200,vx:0,vy:0,r:9,angle:0,life:0,grace:99,original:false,kind:'standard'}];for(const c of q.cells)c.state='healthy';t.attack({x:300+x,y:200});return q.viruses.length};
 $('action').onclick();assert.equal(lone(21),0);assert.equal(lone(22),1);$('assist').onclick();assert.equal(saved['virus-attack-assist'],undefined);
 $('reset').onclick();$('assist').onclick();assert.equal(saved['virus-attack-assist'],'1');$('action').onclick();assert.equal(lone(33),0);assert.equal(lone(34),1);
 const q=t.zones()[0],c=q.cells[0];q.viruses=[{x:c.x+c.r+30,y:c.y,vx:0,vy:0,r:9,angle:0,life:0,grace:99,original:false,kind:'standard'}];t.infect(c);t.attack({x:c.x+c.r-1,y:c.y});assert.equal(c.hits,1);assert.equal(q.viruses.length,1);
 t.attack({x:c.x,y:c.y-c.r-14});assert.equal(c.hits,2);
 t.setHealth(.0001);t.tick(1);assert($('report').innerHTML.includes('Aim assist on'));performance.now=real;
 console.log('v1.0 checks PASS: Z presses buttons and the body map, cannot skip the report, aim assist off by default, locked during play, accurate shots first, remembered and reported.');
}
{
 const saved={},{api:t,$}=build(12,saved);const V=(x,y,kind='standard')=>({x,y,vx:0,vy:0,r:9,angle:0,life:0,grace:99,original:false,kind});
 const clean=()=>{for(const z of t.zones()){z.viruses=[];for(const c of z.cells)c.state=c.state==='latent'?'latent':'healthy'}};const run=n=>{for(let i=0;i<n;i++)t.tick(.02)};
 const sick=(z,i)=>{const c=z.cells.filter(c=>c.state==='healthy')[i];t.infect(c);return c};
 $('action').onclick();clean();const z0=t.zones()[4];t.select(4);let c=sick(z0,0);t.attack(c);run(30);assert.equal(c.hits,1);
 $('burst').onclick();assert.equal(saved['virus-attack-burst'],undefined);$('reset').onclick();$('burst').onclick();assert.equal(saved['virus-attack-burst'],'1');$('action').onclick();clean();
 t.select(4);const z=t.zones()[4];c=sick(z,0);const d=sick(z,1);const s=t.score();t.attack(c);assert.equal(c.hits,1);t.select(0);
 $('pause').onclick();run(0);assert.equal(c.hits,1);$('action').onclick();run(6);assert.equal(c.hits,2);run(6);assert.equal(c.state,'healthy');assert.equal(z.saved,1);assert.equal(d.hits,0);assert.equal(t.stats().shots,1);assert.equal(t.stats().hits,1);assert(t.score()>s);
 clean();t.select(3);const y=t.zones()[3];y.viruses=[V(300,200,'splitter'),V(420,200)];t.attack({x:300,y:200});assert.equal(y.viruses.length,3);run(16);assert.equal(y.viruses.length,1);assert.equal(y.viruses[0].x,420);assert.equal(t.stats().shots,2);assert.equal(t.stats().hits,2);
 t.attack({x:-90,y:-90});run(16);assert.equal(y.viruses.length,1);assert.equal(t.stats().shots,3);
 t.setHealth(.0001);t.tick(1);assert($('report').innerHTML.includes('Accuracy 67%'));assert($('report').innerHTML.includes('Burst fire on'));
 console.log('Burst checks PASS: off by default, locked during play, one click cures a cell even after changing region, splitter halves, nothing else hit, holds on pause, accuracy, report.');
}
function run(seed,cps,delay,aim,remedies){
 const {api:t,$,math}=build(seed);$('action').onclick();let next=delay,step=.1,idle=0;
 while(t.phase()==='running'&&t.elapsed()<300){
   t.tick(step);
   if(t.phase()!=='running')break;
   if(t.zones().every(z=>!z.viruses.length&&!z.cells.some(c=>c.state==='infected')))idle+=step;
   if(remedies&&t.elapsed()>=delay){
    let danger=t.zones().reduce((n,z)=>n+z.viruses.length+z.cells.filter(c=>c.state==='infected').length,0);
    if(t.charges().soup&&t.health()<78)$('soup').onclick();
    if(t.charges().rest&&t.health()<72)$('rest').onclick();
    if(t.charges().antibody&&t.zones()[t.selected()].viruses.length>=5&&!t.zones()[t.selected()].antibodies.length)$('antibody').onclick();
    if(t.charges().water&&danger>18&&Number($('waterSub').textContent.includes('Slowed'))===0)$('water').onclick();
   }
   if(cps&&t.elapsed()>=next){next+=1/cps;
    const zones=t.zones();
    const candidates=zones.map((z,i)=>{
      const infected=z.cells.filter(c=>c.state==='infected').sort((a,b)=>(b.age+b.hits*4)-(a.age+a.hits*4));
      const priority=infected.reduce((a,c)=>Math.max(a,3+c.age*.45+c.hits*2),0)+(z.viruses.length?2:0)+Math.min(6,(infected.length+z.viruses.length)*.3)+(i===t.selected()&& (infected.length||z.viruses.length)?2:0);
      return {i,infected,z,priority};
    }).sort((a,b)=>b.priority-a.priority);
    const target=candidates[0];if(!target.priority)continue;
    if(t.selected()!==target.i){t.select(target.i);continue;}
    if(math.random()>aim)continue;
    const v=target.z.viruses[0], cell=target.infected[0];
    if(v&&(!cell||cell.age<9)&&target.z.viruses.length>0)t.attack(v);
    else if(cell)t.attack(cell);
   }
 }
 return {phase:t.phase(),time:t.elapsed(),health:t.health(),score:Math.max(0,t.score()),idlePct:100*idle/t.elapsed()};
}
const scenarios=[[0,0,1,false],[1,0,1,true],[1.2,0,1,true],[1.4,0,1,true],[1.5,0,.85,true],[1.6,0,.85,true],[2,0,1,true],[2,0,.85,true],[3,20,1,true],[2,20,1,true],[2,30,.85,true],[3,30,.85,true]];
for(const [cps,delay,aim,remedies] of scenarios){
 const r=Array.from({length:80},(_,i)=>run(42+i*29,cps,delay,aim,remedies));const won=r.filter(a=>a.phase==='won'),lost=r.filter(a=>a.phase==='lost'),med=a=>a.length?a.sort((a,b)=>a-b)[Math.floor(a.length/2)].toFixed(1):'-';console.log(JSON.stringify({cps,delay,aim,remedies,wins:won.length,losses:lost.length,unfinished:r.length-won.length-lost.length,medianWinSec:med(won.map(x=>x.time)),medianLoseSec:med(lost.map(x=>x.time)),medianWinHealth:med(won.map(x=>x.health)),medianIdlePct:med(won.map(x=>x.idlePct)),medianWinScore:med(won.map(x=>x.score)),maxWinScore:won.length?Math.max(...won.map(x=>x.score)):null,maxLossScore:lost.length?Math.max(...lost.map(x=>x.score)):null,medianLossScore:med(lost.map(x=>x.score)),minWinScore:won.length?Math.min(...won.map(x=>x.score)):null}));
}
