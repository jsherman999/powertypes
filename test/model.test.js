import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ids, defaults, simulate, recovery, plants} from '../docs/model.js'
import {fields,controlKeys} from '../docs/explorer.js'

function near(a,b) {
  assert.ok(Math.abs(a-b)<1e-7*Math.max(1,b), `${a} is different from ${b}`)
}

test('every default fits the editor and has physically consistent results',()=>{
  for(const id of ids){
    const s=defaults(id)
    for(const [key,[,,min,max]] of Object.entries(fields(id))) {
      assert.ok(s[key]>=min && s[key]<=max, id+' '+key)
    }
    for(const key of controlKeys(id)){
      const [,,min,,step]=fields(id)[key]
      near((s[key]-min)%step,0)
    }
    const r=simulate(id,s)
    assert.ok(r.delivered<=r.sent && r.sent<=r.generated)
    assert.ok(r.operating>0 && r.lcoe>r.operating)
    near(r.lcoe*r.sent,r.annualFull)
    near(r.fullGrid*r.delivered,Object.values(r.parts).reduce((a,b)=>a+b))
    near(r.annualRun,r.operating*r.sent)
    near(r.average,r.sent/8760)
    assert.equal(plants[id].steps.length,4)
  }
})
test('nuclear output, overnight cost and recurring costs',()=>{
  const r=simulate('nuclear',defaults('nuclear'))
  near(r.average,920)
  near(r.construction,7861000000)
  near(r.annualRun,156200000+(2.52+6.4+1)*8059200)
  near(r.intensity,12)
})
test('zero real rate recovers simple build and retirement per lifetime MWh',()=>{
  near(recovery(0,40),1/40)
  const s={...defaults('gas'),rate:0,years:0,retirement:20}
  const r=simulate('gas',s)
  near(r.lcoe-r.operating,1.2*r.construction/(s.life*r.sent))
  near(r.parts.fuel,r.generated*6.226*3.36)
})
test('spending timing, losses and transmission fee',()=>{
  const s={...defaults('coal'),rate:10,years:2,losses:10,grid:7}
  const r=simulate('coal',s)
  near(r.opening,r.overnight*(1.1**.5+1.1**1.5)/2)
  near(r.fullGrid,r.lcoe/.9+7)
  near(r.runGrid,r.operating/.9+7)
  const base=simulate('coal',{...s,capex:500})
  assert.equal(r.operating,base.operating)
  assert.ok(r.lcoe>base.lcoe)
})
test('storage replacement, losses, emission estimate and zero storage',()=>{
  for (const id of ['solar','wind']) {
    const s={...defaults(id),rate:0}
    const r=simulate(id,s)
    near(r.storagePV,r.storageBuild*2)
    near(r.sent,r.generated-r.batteryMWh*300*.15)
    assert.ok(r.intensity>plants[id].carbon)
    const off=simulate(id,{...s,hours:0})
    near(off.sent,off.generated)
    near(off.storagePV,0)
    near(off.intensity,plants[id].carbon)
    assert.ok(off.lcoe<r.lcoe)
    const low=simulate(id,{...s,cf:1,hours:12,batteryPower:100})
    near(low.sent,low.generated*.85)
  }
})
test('Ember source categories reconcile to totals within rounding error',()=>{
  const data=JSON.parse(readFileSync(new URL('../docs/generation.json',import.meta.url)))
  assert.equal(data.sources.length,9)
  for(const mode of ['monthly','yearly']){
    const {series}=data[mode]
    assert.ok(series.World.length>20)
    for(const records of Object.values(series)) {
      let prev=''
      for(const [date,total,...mix] of records) {
        assert.ok(date>prev && total>0)
        assert.equal(mix.length,data.sources.length)
        assert.ok(mix.every(v=>v==null || v>=0))
        assert.ok(Math.abs(total-mix.reduce((a,b)=>a+b,0))<0.01)
        prev=date
      }
    }
  }
})
import {fraction} from '../docs/demo.js'
test('interactive example power curves',()=>{
  for(const id of ids) near(fraction(id,0),0)
  near(fraction('nuclear',90),.9)
  near(fraction('solar',750),.75)
  near(fraction('wind',3),0)
  near(fraction('wind',12),1)
  near(fraction('wind',21),1)
  near(fraction('wind',25),0)
})
