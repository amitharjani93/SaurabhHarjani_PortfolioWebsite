import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluatePersonas, jobs, personal, enterprise } from './personas.mjs';

function fixture() {
  const journeys = jobs.flatMap(({job,audience,area})=>['Phone','Desktop'].map(device=>({
    device,job,audience,path:area,supported:true,reached:true,fit:60,
    contact:{height:844,phoneTop:30,emailTop:90},
  })));
  const signals = {
    areas:new Map(jobs.map(({area})=>[area,{text:'',label:'',menu:true}])),
    profile:'',privacy:true,phoneCopy:true,desktopCopy:true,draft:true,
  };
  return {journeys,signals};
}

test('a family matter stays personal, but a sole trader’s invoice is a business matter',()=>{
  const {journeys,signals}=fixture();
  const groups=evaluatePersonas(journeys,signals);
  assert.deepEqual(groups.map(g=>[g.audience,g.tasks.length]),[[personal,4],[enterprise,7]]);
  assert.ok(groups[0].tasks.some(t=>t.actor==='Helping a parent'));
  assert.ok(groups[1].tasks.some(t=>t.job==='Recover an unpaid invoice'));
  assert.deepEqual(groups.map(g=>g.score),[7,5]);
});

test('personal recognition and business handoff have distinct thresholds and checks',()=>{
  const {journeys,signals}=fixture();
  journeys.forEach(j=>{j.fit=90;});
  signals.areas.set(0,{text:'Sale deed, mortgage and limits before payment.',label:'Title',menu:true});
  signals.draft=false;
  const [p,b]=evaluatePersonas(journeys,signals);
  assert.equal(p.tasks[0].score,9);
  assert.equal(b.tasks.find(t=>t.job==='Recover an unpaid invoice').score,4);
  journeys.forEach(j=>{j.fit=91;});
  signals.privacy=false;
  const [laterP,laterB]=evaluatePersonas(journeys,signals);
  assert.equal(laterP.tasks[0].score,8);
  assert.equal(laterB.tasks[0].score,3);
});

test('a missing device measurement blocks scoring',()=>{
  const {journeys,signals}=fixture();
  assert.throws(()=>evaluatePersonas(journeys.slice(1),signals),/Missing or inconsistent/);
});

test('a courtesy phrase is not evidence of lease experience',()=>{
  const {journeys,signals}=fixture();
  const lease=()=>evaluatePersonas(journeys,signals)[1].tasks.find(t=>t.job==='Review a commercial lease');
  signals.profile='Please check before entering any details.';
  assert.equal(lease().checks['Relevant experience on Profile'],false);
  signals.profile='Reviewing commercial leases for shops.';
  assert.equal(lease().checks['Relevant experience on Profile'],true);
});
