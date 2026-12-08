// All monetary values are annual CNY unless a per-tonne rate is specified.
const Network = (() => {
  const seed = 20261208;
  function generate() {
    let state = seed;
    function randomInt(lo, hi) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return lo + Math.floor((state / 4294967296) * (hi - lo + 1));
    }
    // City centers from Simplemaps, China Cities Database. Display is north-up.
    function point(name, lat, lon, province) {
      return {name, lat, lon, province, x: (lon - 117.1) * 130 + 30, y: (32.65 - lat) * 105};
    }
    const sites = [
      point('Hefei', 31.8639, 117.2808, 'Anhui'),
      point('Shanghai', 31.2325, 121.4692, 'Shanghai'),
      point('Nanjing', 32.0608, 118.7789, 'Jiangsu'),
      point('Hangzhou', 30.2500, 120.1675, 'Zhejiang')
    ].map((p,j)=>({...p,fixed:randomInt(430,490)*1000,handling:randomInt(13,21),legacy:j<2}));
    const populations = [2151368,1665000,3601079,3766534,6715559,961200,2125500,1588700];
    const totalPopulation = populations.reduce((sum,n)=>sum+n,0);
    const cities = [
      point('Wuhu', 31.3340, 118.3622, 'Anhui'),
      point('Yangzhou', 32.3912, 119.4363, 'Jiangsu'),
      point('Changzhou', 31.8122, 119.9692, 'Jiangsu'),
      point('Nantong', 31.9829, 120.8873, 'Jiangsu'),
      point('Suzhou', 31.3000, 120.6194, 'Jiangsu'),
      point('Shaoxing', 30.0000, 120.5833, 'Zhejiang'),
      point('Ningbo', 29.8750, 121.5492, 'Zhejiang'),
      point('Wenzhou', 27.9991, 120.6561, 'Zhejiang')
    ].map((p,i)=>{
      const population=populations[i];
      const sampleTonnes=15000*population/totalPopulation;
      const localFactor=randomInt(90,110)/100;
      return {...p,population,localFactor,demand:Math.round(sampleTonnes*localFactor)};
    });
    return {seed, plant: point('Wuxi', 31.5667, 120.2833, 'Jiangsu'), sites, cities};
  }
  function distance(a,b) {
    const rad = Math.PI / 180;
    const h = Math.sin((b.lat-a.lat)*rad/2)**2
      + Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lon-a.lon)*rad/2)**2;
    return Math.round(1.2 * 2 * 6371 * Math.asin(Math.sqrt(h)));
  }
  function makeCase(growth=0,switchCost=100000) {
    const data=generate();
    const rate=1.25;
    const demands=data.cities.map(c=>Math.round(c.demand*(1+growth/100)));
    const inbound=data.sites.map(s=>distance(data.plant,s));
    const outbound=data.cities.map(c=>data.sites.map(s=>distance(c,s)));
    const unit=outbound.map(row=>row.map((km,j)=>0.38*inbound[j]+data.sites[j].handling+rate*km));
    return {...data,demands,inbound,outbound,unit,rate,switchCost};
  }
  function evaluate(d,open,assignment) {
    const loads=d.sites.map(()=>0);
    let variableCost=0,inTonKm=0,outTonKm=0,long=0;
    assignment.forEach((j,i)=>{
      const q=d.demands[i];
      loads[j]+=q;
      variableCost+=q*d.unit[i][j];
      inTonKm+=q*d.inbound[j];
      outTonKm+=q*d.outbound[i][j];
      if(d.outbound[i][j]>300)long++;
    });
    const fixed=open.reduce((n,j)=>n+d.sites[j].fixed,0);
    const changes=d.sites.filter((site,j)=>Boolean(site.legacy)!==open.includes(j)).length;
    const transition=changes*(d.switchCost??0);
    const operating=fixed+variableCost;
    return {open,assignment,loads,fixed,changes,transition,operating,variable:variableCost,total:operating+transition,tonKm:inTonKm+outTonKm,long};
  }
  function cheapest(values,open) {
    return open.reduce((a,b)=>values[b]<values[a]?b:a);
  }
  function solve(d) {
    let best=null;
    for(let mask=1;mask<2**d.sites.length;mask++){
      const open=d.sites.map((_,j)=>j).filter(j=>mask & (1<<j));
      const a=d.unit.map(row=>cheapest(row,open));
      const result=evaluate(d,open,a);
      if(!best||result.total<best.total) best=result;
    }
    return best;
  }
  function baseline(d) {
    const open=d.sites.map((_,j)=>j).filter(j=>d.sites[j].legacy);
    return evaluate(d,open,d.outbound.map(row=>cheapest(row,open)));
  }
  function check() {
    const d={sites:[{fixed:40},{fixed:55}],demands:[10,10],inbound:[0,0],outbound:[[1,8],[6,2]],unit:[[1,8],[6,2]]};
    return solve(d);
  }
  return {generate,makeCase,baseline,solve,check};
})();
if(typeof module!=='undefined') module.exports=Network;
