'use strict';
const $ = s=>document.querySelector(s)
const app=$('#app'), mast=$('#mast'), pop=$('#pop')
const chapters=[...window.early,...window.late], lessons=chapters.flat()
const stages=[
 ['电路初探','入门','点亮 LED，读懂电压、电流和电阻。'],
 ['元件探秘','基础','认识常用电子元件，学会选型与应用。'],
 ['模拟电路','进阶','用放大、滤波与采样处理真实信号。'],
 ['数字世界','进阶','从逻辑门到单片机，打通数字通信。'],
 ['PCB 设计','高级','画出原理图，完成布局、布线和投板检查。'],
 ['工程实战','挑战','走完温度记录板从需求到交付的全过程。']
]
const labLesson=[0,3,6,13,18,22,25,27,34]
const titles=['硬件新手','电路学徒','元件达人','模拟能手','数字先锋','绘板高手','硬件设计师','工程挑战者']
const paths=['home','labs','parts','awards']
const tabs=['学习地图','虚拟实验室','元件图鉴','成就中心']
const icons=['Map','FlaskConical','BookOpen','Trophy']
const key='workshop.progress.v1', fresh=()=>({name:'',done:[],labs:[],picks:[],mistakes:[],history:[],quizzes:{},notes:{},bookmarks:[],draft:{},practice:{},steps:{},cases:{},solved:[],drills:{},passed:false,view:'grid',last:-1})
const own=(v)=>v&&typeof v==='object'&&!Array.isArray(v)
function normalize(data){
 if(!own(data)||!['done','labs','history','picks','mistakes','bookmarks'].every(k=>Array.isArray(data[k])))throw Error()
 let out=fresh()
 const valid=(n,max=36)=>Number.isInteger(n)&&n>=0&&n<max
 for(let a of ['done','labs','picks','mistakes','bookmarks','history']){
  out[a]=[...new Set(data[a].filter(n=>valid(n,({labs:Labs.length,picks:window.Parts?.length||0,mistakes:108,history:108})[a]||36)))]
 }
 out.drills=cleanDrills(data.drills)
 if(Array.isArray(data.solved))out.solved=[...new Set(data.solved.filter(n=>valid(n,Clinic.cases.length)))]
 for(let i=0;i<Clinic.cases.length;i++){
  const c=data.cases?.[i]
  if(!own(c))continue
  out.cases[i]={seen:Array.isArray(c.seen)?[...new Set(c.seen.filter(n=>valid(n,4)))]:[],active:valid(c.active,4)?c.active:-1,phase:valid(c.phase,4)?c.phase:0,why:valid(c.why,3)?c.why:-1,how:valid(c.how,3)?c.how:-1,restart:!!c.restart}
 }
 out.name=String(data.name||'').slice(0,16)
 out.view=data.view==='list'?'list':'grid'
 out.last=valid(data.last)?data.last:-1
 for(let i=0;i<36;i++){
  if(['read','try','test'].includes(data.steps?.[i]))out.steps[i]=data.steps[i]
  if(typeof data.notes?.[i]==='string')out.notes[i]=data.notes[i].slice(0,4000)
  const a=data.quizzes?.[i]
  if(Array.isArray(a)&&a.length<=3&&a.every(x=>valid(x,4)))out.quizzes[i]=a
 }
 out.done=out.done.filter(i=>!labLesson.includes(i)||out.labs.includes(labLesson.indexOf(i)))
 out.passed=!!data.passed&&out.done.length===36
 if(own(data.draft))out.draft=data.draft
 if(own(data.practice))for(const [k,v] of Object.entries(data.practice))if(/^[0-5]_(mode|[0-2])$/.test(k)&&typeof v==='string')out.practice[k]=v.slice(0,2400)
 return out
}
let st=fresh(),menu=false,timer
try{let prev=localStorage.getItem(key);if(prev)st=normalize(JSON.parse(prev))}catch{}
const esc=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const icon=(name,w=20,sw=2)=>`<svg class="ico" width="${w}" height="${w}" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-linejoin="round">${svgs[name]}</svg>`
const pix=(name,cls='',alt='')=>`<img class="px ${cls}" src="${art[name]}" alt="${alt}">`
const count=(i)=>st.done.filter(x=>Math.floor(x/6)===i).length
const num=n=>String(n).padStart(2,'0')
const xp=()=>st.done.length*100+st.labs.length*50+Number(st.passed)*500
const level=()=>st.passed?8:Math.floor(st.done.length/6)+1
const badge=(i)=>`<span class="diff d${i}">${stages[i][1]}</span>`
const back=(href,text)=>`<a class="back" href="#${href}">${icon('ArrowLeft',18,2.4)}${text}</a>`
const link=(href,text,style="main",ico="ArrowRight")=>`<a href="#${href}" class="btn ${style}">${text}${ico?icon(ico,19,2.6):''}</a>`
const button=(action,text,style="main",ico="")=>`<button type="button" data-do="${action}" class="btn ${style}">${ico?icon(ico,18,2.5):''}${text}</button>`
const add=(a,v)=>{if(!a.includes(v))a.push(v)}
const toggle=(a,v)=>{let i=a.indexOf(v);if(i>=0)a.splice(i,1);else a.push(v)}
const hasLab=i=>labLesson.indexOf(i)>=0
const stopAt=n=>n===-1?'project':`lesson/${n}`
function next(s=-1){
 let first=lessons.findIndex((_,i)=>(s<0||Math.floor(i/6)===s)&&!st.done.includes(i))
 if(st.last>=0&&(s<0||s===Math.floor(st.last/6))&&!st.done.includes(st.last))return st.last
 return first
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(st))}catch{toast('浏览器未允许存储，请从头像菜单导出学习进度。')}
}
function toast(text){let m=$('#message');m.textContent=text;m.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>m.classList.remove('show'),3000)}
function confetti(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 let fx=$('#fx');fx.innerHTML=Array.from({length:38},(_,i)=>`<i style="left:${Math.random()*100}%;background:${['#ff6b30','#39b998','#ffd048','#9579dd'][i%4]};animation-delay:${Math.random()*.45}s"></i>`).join('')
 setTimeout(()=>fx.replaceChildren(),2750)
}
function head(){
 let page=location.hash.slice(1).split('/')[0]
 const pos=({labs:1,lab:1,clinic:1,case:1,tools:1,tool:1,parts:2,part:2,glossary:2,awards:3,review:3,notes:3})[page]||0
 mast.innerHTML=`<div class="shell headerbar">
 <a href="#home" class="brand">${pix('chip')}<span>硬件工坊</span></a>
 <nav>${tabs.map((t,i)=>`<a href="#${paths[i]}"${pos===i?' aria-current="page"':''}>${icon(icons[i],20,2.3)}${t}</a>`).join('')}</nav>
 <div class="userbox">
 <button class="search-open" data-do="find" aria-label="站内搜索" title="站内搜索（/）" aria-keyshortcuts="/">${icon("Search",21,2.3)}<kbd>/</kbd></button>
 <a href="#awards" class="xp" title="查看经验值与成就">${pix('bolt')}<span>${xp()} XP</span></a>
 <div class="divide"></div>
 <button class="avatar" data-do="user" aria-label="个人菜单" aria-expanded="${menu}"><span>${pix('profile')}</span>${icon('ChevronDown',16,2.5)}</button>
 <div class="drop" ${menu?'':'hidden'}>
 <strong>${esc(st.name)||titles[level()-1]}</strong><small>LV.${num(level())} · ${xp()} XP</small>
 ${[['account','编辑昵称','UserRound'],['notes','笔记与收藏','NotebookPen'],['review','错题本','BookMarked'],['backup','备份与恢复','Save'],['refs','参考资料','LibraryBig']].map(([a,t,k])=>`<button data-do="${a}">${icon(k,17)}${t}</button>`).join('')}
 </div></div></div>`
}
function traces(){
 return `<svg class="tracks" viewBox="0 0 1160 304" preserveAspectRatio="none" aria-hidden="true">
 <g fill="none" stroke="currentColor" stroke-width="2.5">
 <path d="M603 0v46l41 41h75M623 0v34l35 35h33M520 304v-35l38-38h77l69-69h50M554 305v-27l27-27h82l41-41h81M585 304v-11l24-24h28M1160 35h-50l-31 31h-44l-37 37H930M1160 55h-40l-27 27h-49l-28 28h-23M1160 142h-30l-50 50h-88M1160 226h-69l-36 36v42M1160 246h-56l-30 30v28M1160 267h-44l-19 19v18M1150 0v14h-51l-27 27h-33"/>
 ${[[719,87],[691,69],[754,162],[785,210],[637,269],[930,103],[993,110],[992,192],[1039,41]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#fff1c0"/>`).join('')}
 </g></svg>`
}
function home(){
 let n=next(),txt=st.passed?'查看成果':n===-1?'毕业设计':st.last<0&&st.done.length===0?'开始学习':'继续学习'
 app.innerHTML=`<section class="hero panel">
 ${traces()}<div class="artbox"><img fetchpriority="high" src="${art.hero}" alt="挥手的橙色机器人坐在印刷电路板上"></div>
 <div class="welcome">
 <div class="rank">${pix('star')}<b>LV.${num(level())}</b><i></i>${titles[level()-1]}</div>
 <h1>硬件工程师<span>养成计划</span></h1>
 <p>${st.passed?'已通过毕业考核，来挑战一次独立排故吧。':n<0?'课程全部通关，准备好设计你的温度记录板了吗？':st.last>=0||st.done.length?'第 '+num(Math.floor(n/6)+1)+' 阶段 · '+lessons[n].title+(st.quizzes[n]?.length?'　已答 '+st.quizzes[n].length+' / 3':''):'从点亮第一颗 LED，到独立设计一块电路板。'}</p>
 <div class="action"><a class="btn main start" href="#${st.passed?'awards':resumeLesson(n)}"><svg viewBox="0 0 18 20" class="play" aria-hidden="true"><path d="M2 1h3v2h3v2h3v2h3v2h3v2h-3v2h-3v2H8v2H5v2H2Z"/></svg>${txt}</a>
 <div class="progress"><div><b>总进度</b><span><strong>${st.done.length}</strong> / 36 关</span></div><div class="meter" role="progressbar" aria-label="关卡总进度" aria-valuenow="${st.done.length}" aria-valuemin="0" aria-valuemax="36"><i style="width:${st.done.length/36*100}%"></i></div></div>
 </div></div></section>
 ${studyBar()}
 <div class="sectionbar"><div class="title-group">${pix('flag')}<h2>学习阶段</h2></div>
 <div class="switch">${[['grid','LayoutGrid','卡片'],['list','List','列表']].map(([v,k,t])=>`<button data-do="view:${v}" aria-pressed="${st.view===v}">${icon(k,17,2.4)}${t}</button>`).join('')}</div></div>
 <div class="course-grid ${st.view}">${stages.map(([t,d,sub],i)=>`
 <a class="panel stage-card" href="#stage/${i}"><div class="land">${pix('s'+i)}<span class="stage-label">STAGE ${num(i+1)}</span></div>
 <div class="card-text"><div class="card-heading"><h3>${t}</h3>${badge(i)}</div>
 <p>${sub}</p>
 <div class="card-foot"><div class="segments">${chapters[i].map((_,j)=>`<i class="${st.done.includes(6*i+j)?'ok':''}"></i>`).join('')}</div><span>${count(i)} / 6 关</span></div></div>
 <span class="go">${icon(count(i)===6?'Check':'ArrowRight',20,2.6)}</span></a>`).join('')}</div>
 <a href="#project" class="panel project-link">${icon('GraduationCap',38,2.1)}<div><h3>毕业设计 · 温度记录板</h3><p>${st.passed?'线上考核已完成，可继续补充实物测试记录。':n<0?'已解锁线上考核，准备好提交你的设计了吗？':'完成 36 个关卡解锁线上考核，可随时预览项目。'}</p></div>${icon(n===-1?'ArrowRight':'Lock',24)}</a>`
}
function stage(i){
 let n=next(i)
 app.innerHTML=`${back('home','学习地图')}
 <div class="panel chapter"><div class="land">${pix('s'+i)}</div><div><div class="eyebrow">STAGE ${num(i+1)}　 /　 ${count(i)} / 6 关</div>
 <h1>${stages[i][0]} ${badge(i)}</h1><p>${stages[i][2]}</p></div></div>
 <div class="line-title"><h2>关卡目录</h2>${n!==-1?link(resumeLesson(n),count(i)||st.steps[n]?'继续学习':'开始学习','main sm'):link(i===5?'project':'stage/'+(i+1),i===5?'毕业设计':'下一阶段','main sm')}</div>
 <div class="panel lesson-list">${chapters[i].map((q,j)=>{
 let a=6*i+j,lit=st.done.includes(a)
 return `<a href="#lesson/${a}" class="${lit?'finished':n===a?'now':''}"><b class="number">${lit?icon('Check',21,3):num(j+1)}</b>
 <div><h3>${q.title}${hasLab(a)?`<span class="labtag">${icon('FlaskConical',14)}含实验</span>`:''}</h3><p>${q.intro}</p></div>
 ${st.bookmarks.includes(a)?icon('BookmarkCheck',20):''}${icon('ChevronRight')}</a>`}).join('')}</div>
 <div class="stage-extras">${stageGym(i)}${practiceLink(i)}</div><div class="pager">${i?link('stage/'+(i-1),'上一阶段','plain',''):''}${link(i===5?'project':'stage/'+(i+1),i===5?'预览毕业设计':'下一阶段','plain')}</div>`
}
function labPass(j){
 const old=st.labs.includes(j)
 if(!old){st.labs.push(j);save();head();toast('实验成功！获得 50 XP');confetti()}
 let action=$('#after-lab')
 if(action){action.innerHTML=link('lesson/'+labLesson[j]+'/test','进入通关挑战');action.hidden=false}
 let status=$('#lab-status')
 if(status)status.innerHTML=icon('CircleCheck',17)+'已完成'
 let item=$('#test-step')
 if(item)item.classList.remove('fade')
}
function mountLab(j){Labs[j].mount($('#bench'),()=>labPass(j))}
function lesson(i,page){
 const l=lessons[i],j=Math.floor(i/6),k=labLesson.indexOf(i),passed=st.labs.includes(k)
 st.last=i
 if(!['test','try'].includes(page)||page==='try'&&k===-1)page='read'
 if(page==='test'&&k>=0&&!passed){page='try';toast('先完成本关实验，再进入挑战。')}
 st.steps[i]=page;save()
 const mark=st.bookmarks.includes(i),steps=[['read','知识讲解','BookOpen'],...(k>=0?[['try','动手实验','FlaskConical']]:[]),['test','通关挑战','Flag']]
 app.innerHTML=`<div class="lesson-top">${back('stage/'+j,stages[j][0])}
 <div>${button('write:'+i,'笔记','soft sm','NotebookPen')}${button('bookmark:'+i,mark?'已收藏':'收藏','soft sm',mark?'BookmarkCheck':'Bookmark')}</div></div>
 <article class="panel lesson-box"><div class="lesson-heading">
 <div class="eyebrow">STAGE ${num(j+1)}　/　第 ${i%6+1} 关${st.done.includes(i)?'　·　已通过':''}</div>
 <h1>${l.title}</h1><p>${l.intro}</p></div>
 <div class="steps">${steps.map(([v,t,s])=>`<a href="#lesson/${i}/${v}" ${v==='test'?'id="test-step"':''} class="${v==='test'&&k>=0&&!passed?'fade':''}"${v===page?' aria-current="step"':''}>${icon(s,18)}${t}</a>`).join('')}</div>
 <div class="page-body" id="step-body"></div></article>`
 const body=$('#step-body')
 if(page==='read'){
 const fig=window.Figures?.[i]
 body.innerHTML=`<section class="reading">${fig?`<figure class="fig"><div>${fig[0]}</div><figcaption><span>${fig[1]}</span><button data-do="zoom:${i}">${icon("Search",15)}放大</button></figcaption></figure>`:''}
 ${inlineTerms(i)}
 <div class="law">${icon('Lightbulb',24,2.2)}<strong>${l.formula}</strong></div>
 <div class="example"><h3>${icon('Calculator',21)}举个例子</h3><p>${l.example}</p></div>
 ${inLesson(i)}
 <details><summary>继续探索 · 本阶段参考资料</summary>${references(i<18?earlyRefs:lateRefs)}</details>
 <div class="reading-end"><span>${st.done.includes(i)?'已通过本关，可重复练习':k>=0?'完成实验与 3 道挑战题，即可过关':'答对 3 道挑战题，即可过关'}</span>${link('lesson/'+i+(k>=0?'/try':'/test'),k>=0?'动手做实验':'进入通关挑战')}</div></section>`
 }else if(page==='try'){
 body.innerHTML=`<div class="lab-head"><h3>${Labs[k].title}</h3><span class="status" id="lab-status">${passed?icon('CircleCheck',17)+'已完成':'+50 XP'}</span></div><div id="bench"></div><div class="finish-lab" id="after-lab" ${passed?'':'hidden'}>${link('lesson/'+i+'/test','进入通关挑战')}</div>`
 mountLab(k)
 }else quiz(i)
}
let qState=null
function quiz(i,force=false){
 if(st.done.includes(i)&&!force&&!st.quizzes[i])return result(i,false)
 let done=st.quizzes[i]||[]
 qState={i,j:done.length,review:false}
 if(done.length===3)grade(i)
 else showQuestion()
}
function showQuestion(choice){
 const {i,j,review}=qState,[t,opts,ok,ex]=lessons[i].quiz[j],hit=choice===ok,answered=choice!==undefined
 let body=$('#step-body')
 body.innerHTML=`<div class="question"><div class="quiz-top"><b>${review?lessons[i].title:'挑战 '+(j+1)+' / 3'}</b><span>${review?`剩余 ${st.mistakes.length} 题`:'全部答对即可通关'}</span></div>
 <h2>${t}</h2>
 <div class="answers">${opts.map((x,z)=>`<button class="${answered&&ok===z?'right':choice===z?'wrong':''}" data-do="answer:${z}" ${answered?'disabled':''}><b>${'ABCD'[z]}</b><span>${x}</span>${answered&&ok===z?icon('CircleCheck',20):choice===z?icon('X',20):''}</button>`).join('')}</div>
 ${answered?`<div class="feedback ${hit?'yes':'no'}" role="status"><b>${hit?'回答正确！':'回答有误，已收入错题本。'}</b><p>${ex}</p></div>`:''}
 <div class="reading-end">${link('lesson/'+i+'/read','复习讲解','plain','')}${answered?button('continue',review?(st.mistakes.length?'继续复习':'查看复习结果'):j<2?'下一题':'查看结果','main','ArrowRight'):''}</div></div>`
}
function answer(z){
 let {i,j,review}=qState,n=i*3+j,hit=lessons[i].quiz[j][2]===z
 if(!hit){add(st.mistakes,n);add(st.history,n)}
 else if(review)st.mistakes=st.mistakes.filter(a=>a!==n)
 if(!review){st.quizzes[i]=[...(st.quizzes[i]||[]),z]}
 save();showQuestion(z)
}
function onNext(){
 if($("#step-body")?.getBoundingClientRect().top<0)$("#step-body").scrollIntoView()
 let {i,j,review}=qState
 if(review){
 if(st.mistakes[0]===i*3+j)st.mistakes.push(st.mistakes.shift())
 save();return reviewPage(true)
 }
 quiz(i,true)
}
function grade(i){
 let score=st.quizzes[i].filter((v,n)=>lessons[i].quiz[n][2]===v).length
 if(score!==3){
 $('#step-body').innerHTML=`<div class="outcome">${pix('flag')}<h2>答对了 ${score} / 3 题</h2><p>还差 ${3-score} 题。错题已自动保存，可以重读讲解后再挑战。</p>
 <div>${link('lesson/'+i+'/read','回到讲解','alt','')}${button('retry:'+i,'重新挑战','main','RotateCcw')}</div></div>`
 return
 }
 const first=!st.done.includes(i)
 add(st.done,i);delete st.quizzes[i];save();head();if(first)confetti()
 result(i,first)
}
function result(i,first){
 let j=Math.floor(i/6),n=lessons.findIndex((_,a)=>a>i&&!st.done.includes(a))
 if(n<0)n=next()
 $('#step-body').innerHTML=`<div class="outcome">${pix('star')}<h2>${first?'恭喜通关！':'已通过本关'}${first?'<span> +100 XP</span>':''}</h2><p>3 / 3 题正确 · ${stages[j][0]} 已完成 ${count(j)} / 6 关</p>
 <div>${button('retry:'+i,'再练一次','alt','RotateCcw')}${link(stopAt(n),n<0?'毕业设计':`下一关 · ${lessons[n].title}`)}</div>
 ${i%6===5?`<div class="stage-extras">${stageGym(j)}${practiceLink(j)}</div>`:""}
 ${st.mistakes.length?`<a href="#review" class="text-link">错题本中还有 ${st.mistakes.length} 题待复习</a>`:''}</div>`
}
function title(ico,h,sub){return `<div class="intro"><h1>${icon(ico,31,2.4)}${h}</h1><p>${sub}</p></div>`}
function labs(){
 const artIds=['Lightbulb','SlidersHorizontal','Waves','ChartNoAxesCombined','Microchip','Radio','Thermometer','CircuitBoard','Telescope']
 app.innerHTML=title('FlaskConical','虚拟实验室',`调参数、看波形、验证猜想。已完成 ${st.labs.length} / 9 个实验，每个实验首次通过可获得 50 XP。`)+
 `${benchTabs("labs")}<div class="labcards">${Labs.map(({title,desc},i)=>`<a class="panel labcard" href="#lab/${i}">
 <div class="lab-icon bg${Math.floor(labLesson[i]/6)}">${icon(artIds[i],41)}</div>
 <section><div class="eyebrow">LAB ${num(i+1)}${st.labs.includes(i)?'　·　已完成 ✓':''}</div><h3>${title}</h3><p>${desc}</p></section>${icon('ChevronRight',21)}</a>`).join('')}</div>`
}
function lab(i){
 const n=labLesson[i]
 app.innerHTML=back('labs','虚拟实验室')+`<article class="panel roomy"><div class="lab-head"><h1>${Labs[i].title}</h1><span id="lab-status" class="status">${st.labs.includes(i)?icon('CircleCheck',18)+'已完成':'+50 XP'}</span></div><p class="sub">${Labs[i].desc}</p>
 <div id="bench"></div>
 <div class="reading-end"><a href="#lesson/${n}" class="text-link">配套讲解 · ${lessons[n].title}</a><div id="after-lab" ${st.labs.includes(i)?'':'hidden'}>${link('lesson/'+n+'/test','进入通关挑战')}</div></div></article>`
 mountLab(i)
}
function reviewPage(start=false){
 if(start&&st.mistakes.length){
 let n=st.mistakes[0];qState={i:Math.floor(n/3),j:n%3,review:true}
 app.innerHTML=back('awards','成就中心')+'<div class="panel roomy" id="step-body"></div>'
 showQuestion()
 }else{
 app.innerHTML=back('awards','成就中心')+title('BookMarked','错题本','回顾答错的知识点。答对一次，题目就会移出待复习列表。')+
 `<section class="panel roomy"><div class="lab-head"><h3>${st.mistakes.length?'待复习 '+st.mistakes.length+' 题':'没有待复习的题目'}</h3>${st.mistakes.length?button('review-now','开始复习','main sm'):link('home','回到地图','alt sm')}</div>
 ${st.history.length?`<div class="review-list">${[...st.history].sort((a,b)=>Number(st.mistakes.includes(b))-Number(st.mistakes.includes(a))).map(n=>`<a href="#lesson/${Math.floor(n/3)}"><span class="status">${st.mistakes.includes(n)?'待复习':'已订正'}</span>${lessons[Math.floor(n/3)].quiz[n%3][0]}${icon('ChevronRight',18)}</a>`).join('')}</div>`:'<p>挑战中答错的题会自动出现在这里。</p>'}</section>`
 }
}
function notes(){
 let ids=lessons.map((_,i)=>i).filter(i=>st.bookmarks.includes(i)||st.notes[i])
 app.innerHTML=back('awards','成就中心')+title('NotebookPen','笔记与收藏','在学习页面收藏课程，或给自己写下实验发现和疑问。')+`<div class="panel roomy">
 ${ids.length?ids.map(i=>`<section class="note"><a href="#lesson/${i}">${icon(st.bookmarks.includes(i)?'BookmarkCheck':'FileText')}${lessons[i].title}${icon('ChevronRight',18)}</a><p>${esc(st.notes[i]||'')}</p>${button('write:'+i,st.notes[i]?'编辑笔记':'添加笔记','soft sm','NotebookPen')}</section>`).join(''):`<p>暂时没有笔记或收藏。</p>${link('home','去学习','main sm')}`}</div>`
}
const categories=['全部',...new Set(Parts.map(p=>p.category)),'已收藏']
let cat='全部',term=''
function parts(){
 app.innerHTML=title('BookOpen','元件图鉴','从外形认识元件，查看工作原理、选型要点和常见误区。')+
 `${libraryTabs(false)}<div class="filters"><div id="categories"></div><label class="search">${icon('Search',18)}<input type="search" id="search" aria-label="搜索元件" placeholder="搜索元件或英文名" value="${esc(term)}"></label></div><div id="parts-grid"></div>`
 $('#search').oninput=e=>{term=e.target.value;partList()}
 partList()
}
function partList(){
 $('#categories').innerHTML=categories.map((t,i)=>`<button data-do="cat:${i}" aria-pressed="${t===cat}">${t}</button>`).join('')
 let q=term.trim().toLowerCase()
 $('#parts-grid').innerHTML=Parts.map(({name,alias,category,desc,svg},i)=>{
 if(!(cat==='全部'||category===cat||cat==='已收藏'&&st.picks.includes(i))||!(name+' '+alias+' '+desc).toLowerCase().includes(q))return ''
 return `<button class="panel part" data-do="part:${i}"><div class="part-pic bg${categories.indexOf(category)-1}">${svg}${st.picks.includes(i)?icon('BookmarkCheck'):''}</div><h3>${name}</h3><p>${alias}</p><div>${desc}</div></button>`
 }).join('')||`<div class="panel empty">${cat==='已收藏'&&!q?'还没有收藏元件。打开任一元件就可以收藏。':'未找到匹配的元件，请试试其他关键词。'}${button('reset-filters','查看全部','alt sm')}</div>`
}
function partModal(i,fromSearch=false){
 const {name,alias,category,svg,detail,tip,lesson:n}=Parts[i],saved=st.picks.includes(i)
 dialog(name,`<div class="part-large bg${categories.indexOf(category)-1}">${svg}<b>${alias}</b></div>
 ${fromSearch?button("find-back","返回搜索","soft sm","ArrowLeft"):""}<p>${detail}</p><div class="callout"><strong>实用提醒</strong><p>${tip}</p></div>
 <div class="reading-end">${button((fromSearch?'pick-from:':'pick:')+i,saved?'已收藏':'收藏','alt sm',saved?'BookmarkCheck':'Bookmark')}${link('lesson/'+n,'学习相关课程','main sm')}</div>`)
}
function awards(){
 let badges=[
 ['第一束光','通过第 1 关','Lightbulb',st.done.includes(0)],
 ['动手派','完成任意实验','FlaskConical',st.labs.length>0],
 ['温故知新','订正一道错题或通过全图','BookMarked',st.history.length>st.mistakes.length||st.done.length===36],
 ['实验高手','完成全部 9 个实验','Waves',st.labs.length===Labs.length],
 ...stages.map(([t],i)=>[t,'完成第 '+(i+1)+' 阶段的 6 关',['Zap','Boxes','ChartNoAxesCombined','Cpu','CircuitBoard','Rocket'][i],count(i)===6]),
 ['全图探索','通过全部 36 关','Map',st.done.length===36],
 ['设计通关','通过毕业设计线上考核','Trophy',st.passed]
 ]
 app.innerHTML=title('Trophy','成就中心','每通过一关获得 100 XP，每完成一个实验额外获得 50 XP，毕业设计奖励 500 XP。')+
 `<section class="panel stats"><div class="identity">${pix('profile')}<div><h2>${esc(st.name)||titles[level()-1]}</h2><p>LV.${num(level())}　${st.name?titles[level()-1]:"硬件工坊学员"}</p></div></div>
 ${[['经验值',xp()+' XP'],['已通过',st.done.length+' / 36'],['实验',st.labs.length+' / 9'],['徽章',badges.filter(a=>a[3]).length+' / '+badges.length]].map(([k,v])=>`<div><b>${v}</b><small>${k}</small></div>`).join('')}</section>
 <div class="entries">${[['review','BookMarked','错题复习',st.mistakes.length+' 道待复习'],['notes','NotebookPen','笔记与收藏',st.bookmarks.length+' 个收藏关卡'],['project','GraduationCap','毕业设计',st.passed?'已通过线上考核':st.done.length===36?'已解锁':'查看项目要求']].map(([u,k,t,msg])=>`<a href="#${u}" class="panel entry">${icon(k,28)}<div><h3>${t}</h3><p>${msg}</p></div>${icon('ChevronRight')}</a>`).join('')}</div>
 ${studyBar()}<div class="line-title"><h2>阶段实训</h2>${button("portfolio","导出记录","soft sm","Download")}</div><div class="practices">${Practice.map((_,i)=>practiceLink(i)).join("")}</div>
 <div class="line-title"><h2>徽章墙</h2>${button('backup','备份进度','soft sm','Save')}</div>
 <div class="badges">${badges.map(([name,msg,k,got],i)=>`<div class="panel medal ${got?'earned':''}"><div class="bg${i%6}">${icon(k,30)}</div><h3>${name}</h3><p>${msg}</p><span>${icon(got?'CircleCheck':'Lock',15)}${got?'已获得':'未获得'}</span></div>`).join('')}</div>`
}
function project(){
 let unlocked=st.done.length===36&&st.labs.length===Labs.length
 app.innerHTML=back('home','学习地图')+`<div class="panel roomy"><h1>毕业设计 · 温度记录板</h1>
 <div class="callout" id="gate">${st.passed?'线上考核已通过。你可以继续补充实物证据、导出项目报告。':unlocked?'全部前置关卡已通过，可以提交线上考核。':`已通过 ${st.done.length} / 36 关，完成 ${st.labs.length} / 9 个实验。全部完成后可提交线上考核，现在就能练习并保存草稿。 <a href="#${stopAt(next())}" class="text-link">继续学习 ${icon('ArrowRight',16)}</a>`}</div>
 <section id="project"></section></div>`
 mountProject($('#project'),{unlocked,draft:st.draft,passed:st.passed,save:d=>{st.draft=d;save()},pass:()=>{
 if(!unlocked||st.passed)return
 st.passed=true;save();head();confetti();$('#gate').innerHTML=`已完成全部在线挑战！获得 500 XP。 ${link('awards','查看成果','alt sm')}`
 dialog('硬件工坊 · 全部通关',`<div class="outcome">${pix('star')}<h2>${esc(st.name)||'恭喜你'}，挑战成功！</h2><p>36 个关卡、9 个虚拟实验和毕业设计线上考核均已完成。请继续用真实样机验证设计，保存测量数据、版本记录和评审意见。</p>${link('awards','查看我的成就')}</div>`)
 }})
}
function references(arr){return `<div class="references">${arr.map(([t,u])=>`<a href="${esc(u)}" rel="noopener noreferrer" target="_blank">${esc(t)}${icon('ExternalLink',15)}</a>`).join('')}</div>`}
function dialog(t,content){
 pop.innerHTML=`<div class="modal-head"><h2 id="dialog-title">${t}</h2><button aria-label="关闭" data-do="close">${icon('X',22,2.5)}</button></div>${content}`
 if(!pop.open)pop.showModal()
 pop.scrollTop=0
}
function download(){
 let url=URL.createObjectURL(new Blob([JSON.stringify({format:key,data:st},null,2)],{type:'application/json'}))
 let a=document.createElement('a');a.href=url;a.download='硬件工坊-学习进度.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
let pending=null
function backup(){
 pending=null
 dialog('备份与恢复',`<p>进度和笔记仅保存在当前浏览器。更换浏览器、清理数据或移动网页前，请先下载备份。</p>
 <div class="reading-end">${button('download','下载学习进度','main sm','Download')}${button('select','导入进度文件','alt sm','Upload')}</div>
 <input id="file" type="file" accept=".json,application/json" hidden>
 <div id="restore" role="status"></div>`)
 $('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
 if(f.size>2000000)throw Error()
 const file=JSON.parse(await f.text());if(file.format!==key)throw Error()
 pending=normalize(file.data)
 $('#restore').innerHTML=`<div class="callout"><p>备份含 ${pending.done.length} 个已通关关卡、${pending.labs.length} 个实验和 ${pending.solved.length} 个已排查故障。恢复将覆盖当前进度、排故与练习记录、笔记和项目草稿。</p>${button('confirm-import','确认恢复','alt sm')}</div>`
 }catch{pending=null;$('#restore').innerHTML='<p>文件无法识别，请选择从硬件工坊下载的 JSON 备份。</p>'}
 }
}
function route(){
 if(pop.open)pop.close()
 let [path,v,sub]=location.hash.slice(1).split('/'),i=Number(v)
 if(!Number.isInteger(i)||i<0||i>=({stage:6,practice:6,lesson:36,lab:Labs.length,tool:Engineering.items.length,case:Clinic.cases.length,daily:7})[path])i=0
 menu=false;head()
 app.classList.toggle('narrow',['stage','lesson','lab','practice','project','notes','review','tool','case','daily'].includes(path))
 switch(path){
 case 'clinic':workList(true);break
 case 'tools':workList(false);break
 case 'tool':workItem(false,i);break
 case 'case':workItem(true,i);break
 case 'daily':drill(i);break
 case 'glossary':glossary();break
 case 'stage':stage(i);break
 case 'lesson':lesson(i,sub);break
 case 'labs':labs();break
 case 'lab':lab(i);break
 case 'parts':parts();break
 case 'awards':awards();break
 case 'review':reviewPage();break
 case 'notes':notes();break
 case 'practice':practice(i);break
 case 'project':project();break
 default:home()
 }
 document.title='硬件工坊 · '+(app.querySelector('h1')?.textContent||'学习地图')
 app.focus({preventScroll:true});window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 let target=e.target.closest('[data-do]'),[op,val]=(target?.dataset.do||'').split(':'),i=Number(val)
 if(menu&&op!=='user'){menu=false;$('.drop').hidden=true;$('.avatar').setAttribute('aria-expanded','false')}
 if(!target){
 let a=e.target.closest('a')
 if(a&&a.hash&&a.hash===location.hash){e.preventDefault();route()}
 return
 }
 switch(op){
 case 'find':findDialog();break
 case 'find-back':findDialog(true);break
 case 'term':showTerm(i);break
 case 'find-term':showTerm(i,true);break
 case 'find-part':partModal(i,true);break
 case 'pick-from':toggle(st.picks,i);save();partModal(i,true);if($('#parts-grid'))partList();break
 case 'user':menu=!menu;$('.drop').hidden=!menu;$('.avatar').setAttribute('aria-expanded',String(menu));break
 case 'view':st.view=val;save();home();break
 case 'bookmark':toggle(st.bookmarks,i);save();let mark=st.bookmarks.includes(i);target.innerHTML=icon(mark?'BookmarkCheck':'Bookmark',18)+(mark?'已收藏':'收藏');toast(mark?'关卡已收藏':'已取消收藏');break
 case 'write':
 dialog('学习笔记',`<label for="memo">${lessons[i].title}</label><textarea id="memo" rows="7" maxlength="4000" placeholder="记下要点、算式或实验观察……">${esc(st.notes[i]||'')}</textarea>${button('store-note:'+i,'保存笔记','main sm','Save')}`)
 $('#memo').focus();break
 case 'store-note':st.notes[i]=$('#memo').value.trim();save();pop.close();toast('笔记已保存');if(location.hash==='#notes')notes();break
 case 'answer':answer(i);break
 case 'continue':onNext();break
 case 'retry':st.quizzes[i]=[];save();quiz(i,true);break
 case 'review-now':reviewPage(true);break
 case 'cat':cat=categories[i];partList();break
 case 'reset-filters':cat='全部';term='';parts();break
 case 'zoom':dialog(lessons[i].title,'<div class="bigFig">'+Figures[i][0]+'</div><p>'+Figures[i][1]+'</p>');break
 case 'part':partModal(i);break
 case 'pick':toggle(st.picks,i);save();partModal(i);partList();break
 case 'account':
 dialog('编辑昵称',`<label for="nick">昵称仅保存在本机</label><input id="nick" placeholder="输入你的昵称" value="${esc(st.name)}" maxlength="16">${button('rename','保存','main sm')}`)
 $('#nick').focus();break
 case 'rename':st.name=$('#nick').value.trim();save();pop.close();head();if(location.hash==='#awards')awards();toast('昵称已更新');break
 case 'review':case 'notes':location.hash=op;break
 case 'backup':backup();break
 case 'portfolio':portfolio();break
 case 'select':$('#file').click();break
 case 'download':download();break
 case 'confirm-import':if(pending){st=pending;pending=null;save();route();toast('进度已恢复')}break
 case 'refs':dialog('课程参考资料',`<p>课程可离线学习，打开下方原始资料需要联网。</p><h3>电路、元件与模拟电路</h3>${references(earlyRefs)}<h3>数字电路、PCB 与工程实践</h3>${references(lateRefs)}`);break
 case 'about':dialog('学习与通关规则',`<p>课程面向零基础学习者，目标是掌握初级板级硬件设计的核心知识。建议按顺序学习，也可以随时跳转。</p><h3>怎样过关</h3><p>阅读图解，完成本关配套实验，再答对 3 道题。错题会保存在成就中心，可独立复习。经验值只在首次通过时发放。每日计算题与故障诊所可自由练习，单独记录成绩，不影响原有经验值和毕业要求。每个阶段另有一份选做的实训手册，可在成就中心导出实训记录。</p><h3>怎样毕业</h3><p>通过 36 关、9 个实验和温度记录板线上设计考核。实际岗位能力还需要实物搭建、制板、仪器测量、故障排查与工程评审。可在毕业设计中保存实物记录与报告。</p><div class="callout">实验采用简化模型。实物练习只使用隔离、限流的低压直流教学电源。改线前断电，远离市电。首次操作请在有经验的人指导下完成。</div>`);break
 case 'close':pop.close();break
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!e.isComposing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!pop.open&&!e.target.matches('input,textarea,select,[contenteditable]')){
  e.preventDefault()
  if(menu){menu=false;head()}
  findDialog()
 }
 if(e.key==='Escape'&&menu){menu=false;head();$('.avatar').focus()}
 if(e.key==='Enter'&&e.target.id==='nick')$('[data-do="rename"]').click()
})
pop.addEventListener('click',e=>{if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}})
$('#foot').innerHTML=`<div class="shell"><span>硬件工坊　·　学习进度保存在本机</span><div class="footlinks"><button data-do="about">通关规则</button><button data-do="refs">参考资料</button><button data-do="backup">备份进度</button></div></div>`
window.addEventListener('hashchange',route)
route()
function practiceLink(i){
 let pr=Practice[i],n=pr.tasks.filter((t,j)=>st.practice[i+'_'+j]?.trim()).length
 return `<a href="#practice/${i}" class="panel pract">${icon('ClipboardCheck',28)}<div><b>阶段 ${num(i+1)} · ${pr.name}</b><p>实训手册　·　已记录 ${n} / 3 项</p></div>${icon('ChevronRight',20)}</a>`
}
function practice(i){
 const pr=Practice[i],r=st.practice,field=i+'_mode'
 const mode=['未标记','书面推演','仿真实验','实物实测','混合记录']
 app.innerHTML=back('stage/'+i,stages[i][0])+`<section class="panel roomy"><div class="eyebrow">PRACTICE ${num(i+1)}　·　阶段实训</div>
 <h1>${pr.name}</h1><p class="sub">${pr.goal}</p>
 <div class="callout"><b>准备材料</b><p>${pr.parts}</p>
 <a href="#lab/${pr.link}" class="text-link">配套实验 · ${Labs[pr.link].title} ${icon('ArrowRight',16)}</a>
 ${i===4?'<p><a class="text-link" target="_blank" rel="noopener noreferrer" href="https://docs.kicad.org/9.0/zh/getting_started_in_kicad/getting_started_in_kicad.html">KiCad 入门 · 中文操作指南 ↗</a></p>':''}
 </div>
 <p class="sub">按实际条件选做，记录会自动保存在本机。开展实物练习前，请在有经验者指导下进行检查，只用隔离、限流的低压直流电源，改线前断电。</p>
 <label class="practice-mode">记录类型<select data-entry="${field}">${mode.map(m=>`<option${r[field]===m?' selected':''}>${m}</option>`).join('')}</select></label>
 ${pr.tasks.map(([t,d,h],j)=>`<div class="prac-step"><h3>${num(j+1)}　${t}</h3><p>${d}</p><label for="prc${j}">${h}</label><textarea rows="3" id="prc${j}" maxlength="2400" data-entry="${i+'_'+j}" placeholder="写下推算、实际读数、文件名或复核结论……">${esc(r[i+'_'+j]||'')}</textarea></div>`).join('')}
 <details class="example"><summary>展开自查要点</summary><p>${pr.check}</p></details>
 <div class="reading-end">${button('portfolio','导出实训记录','alt sm','Download')}${link(i===5?'project':'stage/'+(i+1),i===5?'毕业设计':'下一阶段','main sm')}</div>
 </section>`
 app.querySelectorAll('[data-entry]').forEach(el=>el.oninput=()=>{st.practice[el.dataset.entry]=el.value;save()})
}
function portfolio(){
 let text=['硬件工坊 · 阶段实训记录',st.name||'本机学员','记录来自学员自填。书面推演、仿真实验和实物记录请分别核验。','']
 Practice.forEach((pr,i)=>{
 text.push('阶段 '+num(i+1)+'　'+pr.name,'记录类型　'+(st.practice[i+'_mode']||'未标记'),pr.goal,'')
 pr.tasks.forEach(([t,d,h],j)=>text.push(num(j+1)+'　'+t,d,h,st.practice[i+'_'+j]||'尚未记录',''))
 text.push('复核要点　'+pr.check,'','~'.repeat(40),'')
 })
 let a=document.createElement('a'),url=URL.createObjectURL(new Blob(['\ufeff',text.join('\r\n')],{type:'text/plain;charset=utf-8'}))
 a.href=url;a.download='硬件工坊-阶段实训记录.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
