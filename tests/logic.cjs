const fs=require('fs'),assert=require('assert'),path=require('path');
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').match(/<script>([\s\S]+)<\/script>/)[1];
const injected=source.replace('initialize();requestAnimationFrame(frame);','initialize();window.testAPI={zones:()=>zones,phase:()=>phase,health:()=>health,score:()=>score,selected:()=>selected,charges:()=>charges,elapsed:()=>elapsed,quietFor:()=>quietFor,tick,attack,infect,select,setHealth:v=>health=v,updateUI,draw};requestAnimationFrame(frame);');
const canvas=new Proxy({}, {get(o,k){if(k==='createRadialGradient')return ()=>({addColorStop(){}});if(k in o)return o[k];return ()=>{}},set(o,k,v){o[k]=v;return true}});
class Element{constructor(){this.style={};this.classList={toggle(){}};this.handlers={};this.count={};this.hidden=false;this.disabled=false;this.children=[]}getContext(){return canvas}addEventListener(k,f){this.handlers[k]=f}appendChild(c){this.children.push(c)}querySelector(){return this.count}setAttribute(){}getBoundingClientRect(){return {left:0,top:0,width:900,height:560}}}
function build(seed){let state=seed>>>0;const math=Object.create(Math);math.random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
const nodes=new Map();const document={getElementById(k){if(!nodes.has(k))nodes.set(k,new Element());return nodes.get(k)},createElement(){return new Element()},activeElement:{tagName:"BUTTON"}};
const window={handlers:{},addEventListener(k,f){this.handlers[k]=f}};
new Function('document','window','Math','requestAnimationFrame',injected)(document,window,math,()=>{});
return {api:window.testAPI,$:document.getElementById.bind(document),window,math}}
{
 const {api:t,$,window}=build(12);assert.equal(t.phase(),'ready');t.draw(1);$('action').onclick();
 assert.equal(t.zones().flatMap(z=>z.cells).filter(c=>c.state==='latent').length,36);
 const z=t.zones()[1],c=z.cells.find(x=>x.state==='latent');t.attack(c);assert.equal(c.state,'latent');
 $('soup').onclick();let prevented=false;window.handlers.keydown({code:'Space',key:' ',preventDefault(){prevented=true},repeat:false});assert(prevented);assert.equal(t.phase(),'paused');assert.equal(t.charges().soup,1);
 window.handlers.keydown({code:'Space',key:' ',preventDefault(){},repeat:false});assert.equal(t.phase(),'running');
 for(const z of t.zones()){z.viruses=[];for(const c of z.cells)if(c.state==='infected')c.state='healthy'}
 t.tick(.5);assert.equal(t.phase(),'running');assert.equal(t.quietFor(),0);
 c.activationAt=t.elapsed();t.tick(.01);assert.equal(c.state,'infected');c.age=13.9;const before=t.score();t.tick(.15);assert.equal(c.state,'dead');assert(z.viruses.length===3);assert(t.score()<before);
 z.viruses=[];let good=z.cells.find(x=>x.state==='healthy');t.infect(good);for(let i=0;i<3;i++)t.attack(good);assert.equal(good.state,'healthy');
 $('rest').onclick();assert.equal(c.state,'healthy');$('water').onclick();assert.equal(t.charges().water,1);
 for(const z of t.zones()){z.viruses=[];for(const c of z.cells)c.state='healthy'}
 t.tick(7.9);assert.equal(t.phase(),'running');t.tick(.11);assert.equal(t.phase(),'won');$('action').onclick();t.setHealth(.001);t.tick(1);assert.equal(t.phase(),'lost');$('reset').onclick();assert.equal(t.phase(),'ready');t.draw(2);console.log('Unit checks PASS: 36 latent sites, activation, 3-particle rupture, scoring penalty, 3-hit cure, power-ups, Space after button focus, 8s final scan, win/loss/reset, render calls.');
}
function run(seed,cps,delay,aim,remedies){
 const {api:t,$,math}=build(seed);$('action').onclick();let next=delay,step=.1;
 while(t.phase()==='running'&&t.elapsed()<300){
   t.tick(step);
   if(t.phase()!=='running')break;
   if(remedies&&t.elapsed()>=delay){
    let danger=t.zones().reduce((n,z)=>n+z.viruses.length+z.cells.filter(c=>c.state==='infected').length,0);
    if(t.charges().soup&&t.health()<78)$('soup').onclick();
    if(t.charges().rest&&t.health()<72)$('rest').onclick();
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
 return {phase:t.phase(),time:t.elapsed(),health:t.health(),score:Math.max(0,t.score())};
}
const scenarios=[[0,0,1,false],[1,0,1,true],[1.2,0,1,true],[1.4,0,1,true],[1.5,0,.85,true],[1.6,0,.85,true],[2,0,1,true],[2,0,.85,true],[3,20,1,true],[2,20,1,true],[2,30,.85,true],[3,30,.85,true]];
for(const [cps,delay,aim,remedies] of scenarios){
 const r=Array.from({length:80},(_,i)=>run(42+i*29,cps,delay,aim,remedies));const won=r.filter(a=>a.phase==='won'),lost=r.filter(a=>a.phase==='lost'),med=a=>a.length?a.sort((a,b)=>a-b)[Math.floor(a.length/2)].toFixed(1):'-';console.log(JSON.stringify({cps,delay,aim,remedies,wins:won.length,losses:lost.length,unfinished:r.length-won.length-lost.length,medianWinSec:med(won.map(x=>x.time)),medianLoseSec:med(lost.map(x=>x.time)),medianWinHealth:med(won.map(x=>x.health)),maxLossScore:lost.length?Math.max(...lost.map(x=>x.score)):null,minWinScore:won.length?Math.min(...won.map(x=>x.score)):null}));
}
