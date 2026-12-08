const el=id=>document.getElementById(id);
const number=x=>Math.round(x).toLocaleString('en-US');
const money=x=>'¥'+(x/1e6).toFixed(2)+'m';
const policyNames=['Before','Model'];
const choices={growth:[-25,0,25,50,100],fee:[100000,250000,500000]};
const demandLabels=['25% less','Same as today','25% more','50% more','Twice as much'];
const setting=id=>choices[id][Number(el(id).value)];
const views=[
  {growth:0,fee:100000},
  {growth:0,fee:500000},
  {growth:100,fee:100000}
];
function currentView(){
  return views.findIndex(view=>Object.entries(view).every(([id,value])=>setting(id)===value));
}
function changeView(step){
  const current=currentView();
  const start=current<0 && step<0 ? 0 : current;
  const next=(start+step+views.length)%views.length;
  for(const [id,value] of Object.entries(views[next])) el(id).value=String(choices[id].indexOf(value));
  el('policy').value='1';
  render();
}
function render(){
  for(const id of ['growth','fee']) {
    const label=id==='growth'?demandLabels[el(id).value]:'¥'+number(setting(id));
    el(id+'Label').textContent=label;
    el(id).setAttribute('aria-valuetext',label);
  }
  const d=Network.makeCase(setting('growth'),setting('fee'));
  const plans=[Network.baseline(d),Network.solve(d)];
  const [base]=plans;
  const index=Number(el('policy').value),v=plans[index],name=policyNames[index];
  const view=currentView();
  el('position').textContent=view<0?'Custom':(view+1)+' / '+views.length;
  el('loads').textContent='Tonnes supplied this year: '+v.open.map(j=>d.sites[j].name+' '+number(v.loads[j])).join(' · ');
  const saving=base.total-v.total;
  const stats=[[name+' · year one',money(v.total)],['Savings vs before',money(saving)],['Cost reduction',(100*saving/base.total).toFixed(1)+'%'],['Open centers',v.open.length+' of 4']];
  el('stats').innerHTML=stats.map(([k,val])=>'<div class="stat"><span>'+k+'</span><b>'+val+'</b></div>').join('');
  const metrics=[['Open DCs',p=>p.open.length],['Annual site costs',p=>money(p.fixed)],['Freight + handling',p=>money(p.variable)],['Annual operating cost',p=>money(p.operating)],['One-time changes',p=>money(p.transition)],['First-year total',p=>money(p.total)],['Million tonne-km',p=>(p.tonKm/1e6).toFixed(2)],['Cities over 300 km',p=>p.long]];
  el('metrics').innerHTML=metrics.map(([title,get])=>'<tr><th>'+title+'</th>'+plans.map(p=>'<td>'+get(p)+'</td>').join('')+'</tr>').join('');
  const actions=d.sites.map((site,j)=>{
    const active=v.open.includes(j);
    if(site.legacy && active) return 'Keep '+site.name;
    if(site.legacy) return 'Close '+site.name;
    if(active) return 'Open '+site.name;
    return '';
  }).filter(Boolean);
  el('planLabel').textContent=index?'Model recommendation':'Before · existing network';
  el('decision').textContent=actions.join(' · ')+'. Supply '+number(d.demands.reduce((a,c)=>a+c,0))+' tonnes this year.';
  el('citylist').innerHTML=d.cities.map((c,i)=>'<tr>'+[c.name,number(d.demands[i]),number(c.population),d.sites[v.assignment[i]].name,d.outbound[i][v.assignment[i]]].map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('');
  const col=['#376d9e','#ae5e25','#247153','#8861a0'];
  const line=(a,z,color,dash)=>'<line x1="'+a.x+'" y1="'+a.y+'" x2="'+z.x+'" y2="'+z.y+'" stroke="'+color+'" stroke-width="3" '+(dash?'stroke-dasharray="7 6"':'')+'/>';
  const label=(p,dy)=>{
    const left=['Changzhou','Hefei','Wuhu','Hangzhou','Shaoxing'].includes(p.name);
    return '<text text-anchor="'+(left?'end':'start')+'" x="'+(p.x+(left?-11:11))+'" y="'+(p.y+dy)+'">'+p.name+'</text>';
  };
  el('map').innerHTML='<image href="east-china.svg" x="-24" y="-26" width="805" height="550"/>'+v.open.map(j=>line(d.plant,d.sites[j],col[j],true)).join('')+d.cities.map((c,i)=>line(c,d.sites[v.assignment[i]],col[v.assignment[i]],false)).join('')+d.sites.map((p,j)=>'<rect x="'+(p.x-8)+'" y="'+(p.y-8)+'" width="16" height="16" stroke="'+col[j]+'" stroke-width="3" fill="'+(v.open.includes(j)?col[j]:'white')+'"/>'+label(p,0)).join('')+d.cities.map(p=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="5.5" fill="#233f32"/>'+label(p,3)).join('')+'<path d="M'+d.plant.x+' '+(d.plant.y-10)+'l10 18h-20z" fill="#d59a2e"/>'+label(d.plant,4);
 }
for(const id of ['growth','fee']) el(id).oninput=()=>{el('policy').value='1'; render();};
el('policy').onchange=render;
el('prev').onclick=()=>changeView(-1);
el('next').onclick=()=>changeView(1);
const test=Network.check();
const matchesHandCheck=test.total===110 && test.open.join()==='0';
el('check').textContent='The app chose '+test.open.map(j=>['A','B'][j]).join(', ')+' at ¥'+test.total+'. '+(matchesHandCheck?'That matches our answer on paper.':'This differs from our answer on paper.');
document.querySelector('a[href="#method"]').addEventListener('click',()=>{el('method').open=true;});
render();
