'use strict'
// Cross-links keep the same main course and XP scale as the first release.
function resumeLesson(i){
 if(i===-1)return 'project'
 const base=`lesson/${i}`
 if(st.done.includes(i))return base
 if(st.quizzes[i]?.length||st.steps[i]==='test')return `${base}/test`
 if(st.steps[i]==='try'&&hasLab(i))return `${base}/try`
 return base
}
function studyBar(){
 const lists=[
  ['daily','day','每日一练',todayScore()],
  ['clinic','detect','故障诊所',st.solved.length?`已结案 ${st.solved.length} / 6`:'6 个排故挑战'],
  ['tools','calc','工程计算器','7 款实用工具'],
  ['glossary','lex','随堂词典',Terms.length+' 个硬件术语']
 ]
 return `<section class="quick-links" aria-label="学习与实操工具">${lists.map(([path,img,name,desc])=>`<a href="#${path}">${pix(img)}<span><strong>${name}</strong><small>${desc}</small></span>${icon('ChevronRight',17,2.5)}</a>`).join('')}</section>`
}
function benchTabs(active){
 return `<div class="bench-tabs">${[['labs','FlaskConical','虚拟实验室'],['clinic','CircuitBoard','故障诊所'],['tools','Calculator','工程计算器']].map(([u,k,t])=>`<a href="#${u}" ${active===u?'aria-current="page"':''}>${icon(k,18)}${t}</a>`).join('')}</div>`
}
function libraryTabs(terms){
 return `<div class="bench-tabs"><a href="#parts" ${terms?'':'aria-current="page"'}>${icon('Boxes',18)}元件图鉴</a><a href="#glossary" ${terms?'aria-current="page"':''}>${icon('LibraryBig',18)}随堂词典</a></div>`
}
function workList(cases){
 const data=cases?Clinic.cases:Engineering.items, items=cases?['Lightbulb','SlidersHorizontal','Waves','Radio','Zap','Telescope']:['Lightbulb','Zap','SlidersHorizontal','Waves','Layers','Radio','Thermometer']
 const lead=cases?title('CircuitBoard','故障诊所',`在电路板上找测点，读出故障原因，修复后再测一次。已结案 ${st.solved.length} / ${data.length}。`):title('Calculator','工程计算器','修改参数，观察电路和读数的变化。可保留一组结果，与新方案对比。')
 app.innerHTML=lead+benchTabs(cases?'clinic':'tools')+`<div class="labcards">${data.map(({title,desc,lesson},i)=>{
 const progress=st.solved.includes(i)?'已结案 ✓':st.cases[i]?.seen?.length?'排查中':''
 return `<a class="panel labcard" href="#${cases?'case':'tool'}/${i}"><div class="lab-icon bg${Math.floor(lesson/6)}">${icon(items[i],39)}</div>
 <section><div class="eyebrow">${cases?'CASE':'TOOL'} ${num(i+1)}${cases&&progress?'　·　'+progress:''}</div><h3>${title}</h3><p>${desc}</p></section>${icon('ChevronRight',21)}</a>`
 }).join('')}</div>`
}
function workItem(cases,i){
 const item=(cases?Clinic.cases:Engineering.items)[i]
 app.innerHTML=back(cases?'clinic':'tools',cases?'故障诊所':'工程计算器')+`<article class="panel roomy">
 <div class="lab-head"><h1>${item.title}</h1><span class="status" id="work-state">${cases&&st.solved.includes(i)?'已结案 ✓':(cases?'CASE ':'TOOL ')+num(i+1)}</span></div>
 <div id="work-main"></div>
 <div class="reading-end"><a class="text-link" href="#lesson/${item.lesson}">配套课程 · ${lessons[item.lesson].title} ${icon('ArrowRight',17)}</a>${(cases?'':link('tool/'+((i+1)%Engineering.items.length),'下一款工具','alt sm'))}</div></article>`
 if(!cases)return Engineering.mount($('#work-main'),i)
 Clinic.mount($('#work-main'),i,{
  solved:st.solved.includes(i),draft:st.cases[i]||{},
  save:d=>{st.cases[i]=d;save()},
  pass:()=>{add(st.solved,i);save();$('#work-state').textContent='已结案 ✓';confetti();toast(`复测通过！已解决 ${st.solved.length} / ${Clinic.cases.length} 个故障。`)},
  goto:n=>{location.hash=n>=0&&n<Clinic.cases.length?'case/'+n:'clinic'}
 })
}
function stageGym(i){
 const q=st.drills[i+1],txt=q?.index===5?`上次 ${q.answers.filter((_,k)=>drillProblem(q,k).right).length} / 5 题正确`:q?.answers.length?`已答 ${q.answers.length} / 5 题`:'5 道变式计算题'
 return `<a href="#daily/${i+1}" class="panel pract practice-math">${pix('day')}<div><b>${stages[i][0]} · 专项练习</b><p>${txt}　·　可反复换题</p></div>${icon('ChevronRight')}</a>`
}
const toolLessons=[[0,2,8,9,32],[1,2,4,5,7,10,24],[3,15],[6,14,16],[2,11],[22,31],[24,25,33]]
function inLesson(i){
 const links=toolLessons.map((ls,k)=>ls.includes(i)?`<a href="#tool/${k}">${icon('Calculator',16)}${Engineering.items[k].title}</a>`:'')
 Clinic.cases.forEach((c,k)=>{if(c.lesson===i)links.push(`<a href="#case/${k}">${icon('CircuitBoard',16)}排故 · ${c.title}</a>`)})
 return links.join('')?`<div class="work-links">${links.join('')}</div>`:''
}
const norm=text=>String(text).normalize('NFKC').toLowerCase().replaceAll('μ','u').replaceAll('ω','ohm').replace(/[\s_\-·]/g,'')
const aliases=Terms.flatMap((t,k)=>[t.name,...t.alias].map(name=>({k,name}))).filter(a=>a.name.length>1).sort((a,b)=>b.name.length-a.name.length)
function inlineTerms(i){
 // Annotate at most two terms per paragraph, prioritizing the current lesson.
 const used=new Set()
 const parts=lessons[i].body.map(([heading,text],order)=>{
  const hits=[]
  const ranked=aliases.filter(a=>Terms[a.k].lesson===i).concat(aliases.filter(a=>Terms[a.k].lesson!==i&&Terms[a.k].name===a.name))
  for(const {name,k} of ranked){
   if(hits.length>=2)break
   if(used.has(k))continue
   const start=text.indexOf(name),end=start+name.length
   if(start<0||hits.some(h=>h.start<end&&h.end>start))continue
   if(/^[a-zA-Z]/.test(name)&&/[a-zA-Z0-9]/.test(text[start-1]||''))continue
   if(/[a-zA-Z]$/.test(name)&&/[a-zA-Z0-9]/.test(text[end]||''))continue
   // Avoid fragmenting a longer phrase such as a decoupling capacitor.
   if(aliases.some(a=>a.name.length>name.length&&a.name.includes(name)&&text.indexOf(a.name,start-a.name.indexOf(name))===start-a.name.indexOf(name)&&start>=a.name.indexOf(name)))continue
   hits.push({k,name,start,end});used.add(k)
  }
  let at=0,line=''
  for(const hit of hits.sort((a,b)=>a.start-b.start)){
    line+=esc(text.slice(at,hit.start))+`<button class="in-term" data-do="term:${hit.k}" title="查看「${Terms[hit.k].name}」的释义">${esc(hit.name)}</button>`
    at=hit.end
  }
  return `<h3><span>${num(order+1)}</span>${esc(heading)}</h3><p>${line+esc(text.slice(at))}</p>`
 })
 const glossary=Terms.map((t,k)=>t.lesson===i?`<button data-do="term:${k}">${t.name}</button>`:'').join('')
 return parts.join('')+`<div class="word-strip">${icon('BookOpen',16)}本课词条${glossary}</div>`
}
function showTerm(i,fromSearch=false){
 const t=Terms[i],isSame=Number(location.hash.split('/')[1])===t.lesson&&location.hash.startsWith('#lesson/')
 dialog(t.name,`<p class="synonyms">${esc(t.alias.join(' · '))}</p><p class="defn">${esc(t.desc)}</p><div class="callout"><strong>举个例子</strong><p>${esc(t.example)}</p></div><div class="reading-end">
 ${fromSearch?button('find-back','返回搜索','soft sm','ArrowLeft'):link('glossary','随堂词典','plain sm','BookOpen')}
 ${isSame?button('close','继续学习','main sm'):link('lesson/'+t.lesson,'相关课程','main sm')}</div>`)
}
let termGroup=-1,wordQuery=''
function glossary(){
 app.innerHTML=title('LibraryBig','随堂词典',`${Terms.length} 个常用术语，按课程阶段整理。点击词条查看例子和关联课程。`)+libraryTabs(true)+`<div class="filters"><div id="categories"></div>
 <label class="search">${icon('Search',18)}<input type="search" placeholder="中文、缩写或英文名" id="lookup" aria-label="搜索术语" value="${esc(wordQuery)}"></label></div><div class="word-grid"></div>`
 const list=()=>{
 const q=norm(wordQuery)
 $('#categories').innerHTML=['全部',...stages.map(s=>s[0])].map((t,i)=>`<button aria-pressed="${termGroup===i-1}" data-set="${i-1}">${t}</button>`).join('')
 $('.word-grid').innerHTML=Terms.map(({name,alias,lesson,desc,example},i)=>{
 if(termGroup!==-1&&Math.floor(lesson/6)!==termGroup)return ''
 if(q&&!norm([name,...alias,desc,example].join('|')).includes(q))return ''
 return `<button data-do="term:${i}" class="word panel"><span class="eyebrow">STAGE ${num(1+Math.floor(lesson/6))}</span><b>${name} ${icon('ChevronRight',19)}</b><small>${alias.join(' · ')}</small><span>${desc}</span></button>`
 }).join('')||`<div class="panel empty">本范围内没有匹配的词条。<button id="clr-terms" class="btn alt sm">查看全部</button></div>`
 if($('#clr-terms'))$('#clr-terms').onclick=()=>{termGroup=-1;wordQuery='';glossary()}
 }
 $('#categories').onclick=e=>{const t=e.target.closest('[data-set]');if(t){termGroup=Number(t.dataset.set);list()}}
 $('#lookup').oninput=e=>{wordQuery=e.target.value;list()}
 list()
}
function getIndex(){
 const rows=[]
 const add=(type,name,url,desc='',more='',extra='')=>rows.push({type,name,url,desc,head:norm(name),also:norm(extra),text:norm(desc+'|'+more)})
 for(let [i,l] of lessons.entries())add('课程',l.title,'lesson/'+i,l.intro,[...l.body.flat(),l.formula,l.example].join('|'))
 for(let [i,l] of Labs.entries())add('实验',l.title,'lab/'+i,l.desc)
 for(let [i,c] of Clinic.cases.entries())add('排故',c.title,'case/'+i,c.desc)
 for(let [i,c] of Engineering.items.entries())add('工具',c.title,'tool/'+i,c.desc)
 for(let [i,t] of Terms.entries())add('词典',t.name,'term:'+i,t.alias.join(' · '),t.desc,t.alias.join('|'))
 for(let [i,t] of Parts.entries())add('元件',t.name,'part:'+i,t.alias,t.desc+' '+t.detail,t.alias)
 for(let [i,t] of Practice.entries())add('实训',t.name,'practice/'+i,t.goal,t.parts)
 for(let [t,k,d] of [['毕业设计','project','温度记录板'],['每日一练','daily','5 道计算题'],['随堂词典','glossary','查询硬件术语'],['工程计算器','tools','选型与参数换算'],['故障诊所','clinic','排故游戏'],['错题本','review','复习错题'],['笔记与收藏','notes','回看收藏的课程']])add('功能',t,k,d)
 return rows
}
let lastSearch='',fullIndex=null,findScope='全部'
function findDialog(again=false){
 if(!again){lastSearch='';findScope='全部'}
 if(!fullIndex)fullIndex=getIndex()
 dialog('搜索工坊',`<div id="finder"><label class="find-bar">${icon('Search',21)}<input type="search" aria-label="站内搜索" placeholder="搜索课程、仪器、术语或工具" value="${esc(lastSearch)}" maxlength="64" autocomplete="off"></label>
 <div id="find-chips"></div><div id="find-list"></div></div>`)
 const input=$('.find-bar input'),box=$('#find-list'),chips=$('#find-chips')
 let current=-1
 const show=()=>{
  current=-1
  lastSearch=input.value
  const q=norm(lastSearch)
  let rows=fullIndex.filter(r=>!q||[r.head,r.also,r.text].some(t=>t.includes(q)))
  if(q){
   const weight=r=>r.head===q?10:r.also.split('|').includes(q)?9:r.head.startsWith(q)?8:r.head.includes(q)?7:r.also.includes(q)?6:norm(r.desc).includes(q)?4:0
   rows.sort((a,b)=>weight(b)-weight(a))
  }
  const scopes=['全部',...new Set(rows.map(r=>r.type))]
  if(!scopes.includes(findScope))findScope='全部'
  chips.innerHTML=scopes.map(t=>`<button data-scope="${t}" aria-pressed="${findScope===t}">${t}</button>`).join('')
  if(findScope!=='全部')rows=rows.filter(r=>r.type===findScope)
  const suggested=!q&&findScope==='全部'
  if(suggested)rows=['lesson/'+Math.max(0,next()),'daily','clinic','tools','glossary','review','project'].map(u=>rows.find(r=>r.url===u))
  box.innerHTML=`<small aria-live="polite">${suggested?'快速访问':rows.length+' 项结果'}</small>`+rows.map(({type,name,url,desc})=>{
   const action=url.includes(':'),tag=action?'button':'a'
   return `<${tag} class="find-result" ${action?`data-do="find-${url}"`:`href="#${url}"`}><em>${type}</em><span><b>${esc(name)}</b><small>${esc(desc)}</small></span>${icon('ChevronRight',17)}</${tag}>`
  }).join('')+(rows.length?'':'<p>试试更短的名称，如「分压」「RC」「I2C」。</p>')
  box.scrollTop=0
 }
 input.oninput=()=>{show()}
 input.onkeydown=e=>{
  if(e.isComposing||!['ArrowUp','ArrowDown','Enter'].includes(e.key))return
  const options=box.querySelectorAll('.find-result')
  if(!options.length)return
  e.preventDefault()
  if(e.key==='Enter')return options[Math.max(0,current)].click()
  options[current]?.classList.remove('selected')
  current=e.key==='ArrowDown'?(current+1)%options.length:current<1?options.length-1:current-1
  options[current].classList.add('selected');options[current].scrollIntoView({block:'nearest'})
 }
 chips.onclick=e=>{if(e.target.dataset.scope){findScope=e.target.dataset.scope;show();input.focus()}}
 show();input.focus()
}
