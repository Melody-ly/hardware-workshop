import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const load=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const context={}
context.window=context
const html=load('index.html')
for(const [,file] of html.matchAll(/<script\b[^>]* src="([^"?]+)(?:\?[^"]*)?"/g)){
  if(file==='app.js')break
  runInNewContext(load(file),context,{filename:file})
}
const {art,early,late,Terms,Parts,Labs,Practice,Figures,Engineering,Clinic}=context.window
const lessons=[...early,...late].flat()
assert.equal(lessons.length,36)
assert.equal(Figures.length,lessons.length)
assert.equal(Practice.length,6)
assert.equal(Labs.length,9)
for(const file of Object.values(art))assert.ok(load(file).length>0)
for(const l of lessons){
  assert.equal(l.quiz.length,3)
  for(const [q,choices,correct,reason] of l.quiz){
    assert.equal(choices.length,4)
    assert.ok(q&&reason&&choices[correct])
    assert.equal(new Set(choices).size,4)
  }
}
for(const items of [Terms,Parts,Clinic.cases,Engineering.items]){
  for(const item of items)assert.ok(lessons[item.lesson])
}
assert.equal(new Set(Terms.map(t=>t.lesson)).size,lessons.length)
for(const practice of Practice)assert.ok(Labs[practice.link])
const templates=runInNewContext('problems',context)
assert.equal(templates.length,36)
let checked=0
for(const [id,[lesson,groups,question,unit,hint,solve]] of templates.entries()){
  assert.equal(Math.floor(lesson/6),Math.floor(id/6))
  assert.ok(unit&&hint)
  assert.equal(groups.length,question.split('@').length-1)
  const inputs=groups.reduce((sets,g)=>sets.flatMap(set=>g.map(v=>[...set,v])),[[]])
  for(const args of inputs){
    const [formula,n]=solve(...args)
    assert.ok(formula&&Number.isFinite(n))
    checked++
  }
}
for(const [id,args,want] of [[0,[2,5],-3],[1,[5,2,10],300],[15,[5,15],.825],[19,[25,32,5],0],[21,[100,1.5],127.095],[31,[65472],-.5]]){
  assert.ok(Math.abs(templates[id][5](...args)[1]-want)<1e-8)
}
console.log(`检查通过。${lessons.length} 课，${Terms.length} 个术语，${Clinic.cases.length} 个排故案例，${Engineering.items.length} 款工具，${checked} 组计算参数。`)
