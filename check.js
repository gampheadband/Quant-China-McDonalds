const assert=require('node:assert/strict');
const m=require('./model.js');
assert.deepEqual(m.generate(),m.generate());
assert.deepEqual(m.check().open,[0]);
assert.equal(m.check().total,110);
// Independently price all 4^8 assignments. Retain the best variable cost
// for each occupied-site mask; allow idle existing sites to avoid closure fees.
function assignmentCosts(d){
  const costs=new Array(16).fill(Infinity);
  for(let code=0;code<4**8;code++){
    let z=code,mask=0,cost=0;
    for(let i=0;i<8;i++){
      const j=z%4;z=Math.floor(z/4);mask|=1<<j;
      cost+=d.demands[i]*d.unit[i][j];
    }
    costs[mask]=Math.min(costs[mask],cost);
  }
  return costs;
}
let count=0;
for(const growth of [-25,0,25,50,100]){
  const costs=assignmentCosts(m.makeCase(growth));
  for(const fee of [100000,250000,500000]){
    const d=m.makeCase(growth,fee);
    let best=Infinity;
    for(let occupied=1;occupied<16;occupied++){
      let bill=costs[occupied];
      for(let j=0;j<4;j++){
        const site=d.sites[j];
        if(occupied & (1<<j)) bill+=site.fixed+(site.legacy?0:fee);
        else if(site.legacy) bill+=Math.min(site.fixed,fee);
      }
      best=Math.min(best,bill);
    }
    const b=m.baseline(d),s=m.solve(d);
    assert.ok(Math.abs(s.total-best)<1e-6);
    assert.equal(b.transition,0);assert.deepEqual(b.open,[0,1]);
    assert.ok(s.total<=b.total+1e-6);
    count++;
  }
}
console.log('Independent assignment checks passed for '+count+' scenarios and the hand case.');

const growthCase=m.makeCase(100,100000);
const last=m.solve(growthCase);
assert.deepEqual(last.open,[1,2,3]);
assert.equal(last.transition,300000);
assert.equal(growthCase.sites[3].fixed,448000);
