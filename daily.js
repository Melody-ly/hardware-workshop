'use strict'
// [关联课、随机取值组、题干、单位、提示、代入式与结果]，每阶段六种题型。
const problems=[
 [1,[[1,2,3],[4,5,6]],'A 点电位为 @ V，B 点为 @ V。求 A 相对 B 的电压 UAB。','V','按下标顺序用 A 减 B，注意符号。',(a,b)=>[`${a} − ${b}`,a-b]],
 [2,[[3.3,4.5,5],[1.8,2,2.2],[5,8,10]],'电源 @ V，LED 正向压降 @ V。目标电流 @ mA，理论上应串联多大电阻？','Ω','先求电阻压降。将毫安除以 1000 得到安培。',(u,v,i)=>[`(${u} − ${v}) ÷ (${i} ÷ 1000)`,(u-v)*1000/i]],
 [3,[[3,5,6],[1,2,4],[2,3,5]],'@ V 经两只电阻分压，上臂 @ kΩ，下臂 @ kΩ。输出空载，中点相对地是多少伏？','V','用总电压乘以下臂占总阻值的比例。',(u,a,b)=>[`${u} × ${b} ÷ (${a} + ${b})`,u*b/(a+b)]],
 [4,[[1.8,3,3.3,5],[10,15,20,40]],'直流负载两端电压为 @ V，流过 @ mA。消耗多少功率？','mW','伏特乘毫安，正好得到毫瓦。',(u,i)=>[`${u} × ${i}`,u*i]],
 [1,[[15,20,28],[3,6,8,10]],'稳态下节点流入 @ mA，仅有两条支路流出。第一条为 @ mA，第二条流出多少？','mA','流入电流之和等于流出电流之和。',(a,b)=>[`${a} − ${b}`,a-b]],
 [3,[[2,4,6,8,10],[2,3,5,6]],'@ kΩ 与 @ kΩ 的电阻并联，等效电阻是多少？','kΩ','两个阻值相乘，再除以它们的和。结果比任一阻值都小。',(a,b)=>[`(${a} × ${b}) ÷ (${a} + ${b})`,a*b/(a+b)]],
 [6,[[1,2.2,4.7,10],[1,4.7,10,22]],'理想阶跃经 @ kΩ 电阻给 @ μF 电容充电。一个时间常数有多少毫秒？','ms','τ = RC。千欧和微法相乘得到毫秒。',(r,c)=>[`${r} × ${c}`,r*c]],
 [7,[[1,2,5],[1,2,3],[20,50,100]],'@ mH 理想电感两端施加恒定的 @ V，持续 @ μs。电流会增加多少毫安？','mA','电流增量为 U × Δt ÷ L。微秒除以毫亨，自带千分之一的换算。',(l,u,t)=>[`${u} × ${t} ÷ ${l}`,u*t/l]],
 [8,[[50,100,200],[.25,.4,.6,.7]],'保护二极管在 @ mA 稳态电流下的正向压降为 @ V。估算它的耗散功率。','mW','将二极管的压降与电流相乘。',(i,u)=>[`${u} × ${i}`,u*i]],
 [9,[[20,40,50,80],[10,20]],'三极管驱动 @ mA 负载。按强迫放大倍数 @ 估算，需要多大基极电流？','mA','集电极电流除以强迫放大倍数。',(i,n)=>[`${i} ÷ ${n}`,i/n]],
 [10,[[20,30,50,80],[.5,1,1.5,2]],'给定工况下，MOS 管导通电阻为 @ mΩ，持续流过 @ A。只考虑导通损耗，功率是多少？','mW','用电流的平方乘导通电阻。',(r,i)=>[`${i}² × ${r}`,i*i*r]],
 [11,[[220,330,470,910],[1,2,5]],'@ Ω 电阻标有 ±@% 容差。只计容差，实际阻值最低可能是多少？','Ω','用标称阻值乘以（1 − 容差比例）。',(r,m)=>[`${r} × (1 − ${m}%)`,r*(1-m/100)]],
 [12,[[10,20,47,50],[5,10,20]],'同相放大器反馈电阻为 @ kΩ，反相端到地为 @ kΩ。求理想闭环增益。','倍','同相放大器的增益比两电阻之比多 1。',(r,g)=>[`1 + ${r} ÷ ${g}`,1+r/g]],
 [13,[[1,2,4,8],[4,5,10,20]],'单主极点运放的增益带宽积为 @ MHz。同相闭环增益 @ 倍，小信号带宽约为多少？','kHz','将 MHz 换算为 kHz，再除以增益。',(g,n)=>[`${g} × 1000 ÷ ${n}`,1000*g/n]],
 [14,[[1,2,4,5,10],[1,2,5]],'一阶 RC 低通使用 @ kΩ 和 @ μF，忽略源内阻和负载。按 π = 3.14 计算截止频率。','Hz','把 RC 从毫秒换成秒，再算 1 ÷ (2πRC)。',(r,c)=>[`1000 ÷ (2 × 3.14 × ${r} × ${c})`,1000/(6.28*r*c)]],
 [15,[[2,5,10,20],[5,10,15]],'分压下臂 NTC 当前阻值 @ kΩ，上臂 @ kΩ，供电 3.3 V，后级输入阻抗很高。求输出电压。','V','按空载分压估算，分子用 NTC 当前阻值。',(c,r)=>[`3.3 × ${c} ÷ (${r} + ${c})`,3.3*c/(r+c)]],
 [16,[[8,10,12],[2.048,4.096,5]],'@ 位理想 ADC 的输入范围是 0～@ V。求一个最低有效位表示的电压。','mV','用毫伏表示的量程宽度除以编码个数。',(n,u)=>[`${u} × 1000 ÷ ${2**n}`,1000*u/(2**n)]],
 [17,[[1.01,1.02,.98],[.01,.02,.03],[1.04,1.53,2.01]],'标定得到 y = @x + @，其中 x、y 都用伏特表示。仪器读数为 @ V，校正后是多少？','V','从读数中扣掉偏移，再除以斜率。',(a,b,y)=>[`(${y} − ${b}) ÷ ${a}`,(y-b)/a]],
 [18,[[2,2.5,2.8,3.1],[2.1,2.3,2.4]],'发送器保证高电平至少 @ V，接收器要求高电平至少 @ V。求高电平裕量，保留符号。','V','用发送下限减去接收门限。负数表示无法保证识别。',(a,b)=>[`${a} − ${b}`,a-b]],
 [19,[[10,20,25],[24,32,40,45],[3,5]],'时钟 @ MHz，最大发送与传输延迟 @ ns，建立时间 @ ns，另留 3 ns。简化建立裕量是多少？','ns','周期减去延迟、建立时间和预留量。结果可能为负。',(f,d,s)=>[`1000 ÷ ${f} − ${d} − ${s} − 3`,1000/f-d-s-3]],
 [21,[[9600,19200,57600],[12,24,36,48]],'UART 使用 8N1，波特率 @。一条日志总计 @ 字节，连续发送需多少毫秒？','ms','每字节传 10 位。总位数除以波特率得到秒。',(b,n)=>[`${n} × 10 ÷ ${b} × 1000`,10000*n/b]],
 [22,[[50,100,125,200],[1.5,2.2,3.3,4.7]],'I²C 总线电容 @ pF，上拉电阻 @ kΩ。估计从 30% 升到 70% 所需时间。','ns','一阶系数取 0.8473，用 kΩ 和 pF 相乘得到 ns。',(c,r)=>[`0.8473 × ${r} × ${c}`,.8473*r*c]],
 [23,[[2,3,4,5],[1,2,4,8]],'一次 SPI 事务包含 8 位命令和 @ 个数据字节。时钟 @ MHz，无等待，忽略片选开销。需要多少微秒？','μs','数出总时钟周期数，再除以时钟频率。',(n,f)=>[`(1 + ${n}) × 8 ÷ ${f}`,(1+n)*8/f]],
 [18,[[.6,.7,.8],[.1,.2,.3,.4]],'接收端把不超过 @ V 的信号认作低电平，发送端保证低电平不高于 @ V。低电平裕量是多少？','V','用接收器低电平上限减去发送器低电平上限。',(a,b)=>[`${a} − ${b}`,a-b]],
 [24,[[40,60,80,120],[15,20,25,30]],'各支路同时工作的峰值合计 @ mA。额定输出电流比峰值留出 @% 余量时，最低要求是多少？','mA','将余量加到原来的峰值上。',(i,m)=>[`${i} × (1 + ${m}%)`,i*(1+m/100)]],
 [25,[[.1,.2,.25],[50,80,100,120],[25,40,50]],'LDO 将 5 V 降至 3.3 V，持续输出 @ A，等效热阻 @ ℃/W，环境 @ ℃。忽略自身电流，估算稳态结温。','℃','压差乘电流得到损耗。损耗乘热阻得到温升，再加环境温度。',(i,r,t)=>[`${t} + (5 − 3.3) × ${i} × ${r}`,t+1.7*i*r]],
 [26,[[4,5,6,8],[.5,.65,1.27]],'单排 @ 个焊盘相邻中心间距 @ mm。最外侧两个中心相距多少？','mm','相邻间隔的数量比焊盘数少 1。',(n,d)=>[`(${n} − 1) × ${d}`,(n-1)*d]],
 [27,[[.2,.3,.4],[20,40,60,80]],'均匀铜线宽 @ mm，电阻 @ mΩ。长度、厚度和温度不变，改为 0.8 mm 宽，电阻变为多少？','mΩ','同样材料、厚度和长度下，电阻与线宽成反比。',(a,r)=>[`${r} × ${a} ÷ 0.8`,r*a/.8]],
 [28,[[45,50,55,60],[15,20,25]],'点对点时钟线特性阻抗约 @ Ω，驱动器等效输出电阻 @ Ω。源端串联匹配电阻初值是多少？','Ω','串联电阻加上输出电阻，目标是接近特性阻抗。实际定值还要看波形。',(z,r)=>[`${z} − ${r}`,z-r]],
 [29,[[.15,.18,.2],[.09,.1,.12]],'板厂要求铜间距至少 @ mm。检查到一处只有 @ mm，至少还差多少微米？','μm','最小间距与现有间距相减，再把毫米换成微米。',(d,a)=>[`(${d} − ${a}) × 1000`,(d-a)*1000]],
 [30,[[3,4,5],[2,3],[2,3,4]],'对 @ 档输入电压、@ 档负载和 @ 个环境温度点做全组合验证，每组一次。共需多少次测试？','次','每增加一维工况，组合数都要乘以这一维的取值数。',(n,s,t)=>[`${n} × ${s} × ${t}`,n*s*t]],
 [31,[[65152,65280,65472,64,192,3392]],'TMP117 的 16 位读数先被当成无符号整数 @。按有符号补码重新解读，再换算成温度。','℃','若数值达到 32768，先减 65536。每摄氏度对应 128 个计数。',n=>[`${n>=32768?'('+n+' − 65536)':n} ÷ 128`,(n>=32768?n-65536:n)/128]],
 [32,[[1.7,1.8,2],[680,910,1000],[1,5]],'LED 电源最高 3.465 V，正向压降最低 @ V。电阻 @ Ω ±@%。忽略开关压降，求最大电流上界。','mA','用最高压差除以最低实际阻值，再换算成毫安。',(v,r,t)=>[`(3.465 − ${v}) × 1000 ÷ [${r} × (1 − ${t}%)]`,(3.465-v)*1000/(r*(1-t/100))]],
 [33,[[3.25,3.28,3.3,3.31],[3.1,3.14,3.18,3.2]],'稳压器输出 @ V，传感器供电脚 @ V，测量参考点和负载相同。这段路径产生多少毫伏的压降？','mV','从上游读数减去下游读数，再把伏换成毫伏。',(a,b)=>[`(${a} − ${b}) × 1000`,(a-b)*1000]],
 [34,[[15,22,30,38],[180,270,320,395]],'3.3 V 总线从低到高，波形在 @ ns 越过 0.99 V，在 @ ns 越过 2.31 V。求 30% 至 70% 的上升时间。','ns','两个门限分别为满幅的 30% 和 70%。求时间间隔即可。',(a,b)=>[`${b} − ${a}`,b-a]],
 [35,[[1000,2000,3600],[2,3,4,6],[1,2,3]],'计划采集 @ 条，实际缺失 @ 条，收到的不同序号里有 @ 条标记错误。没有重复样本。有效样本率是多少？','%','剔除缺失和错误，除以计划数量，再换算成百分比。',(n,m,f)=>[`(${n} − ${m} − ${f}) ÷ ${n} × 100`,(n-m-f)*100/n]]
]
function localDay(){
 const t=new Date()
 return [t.getFullYear(),num(t.getMonth()+1),num(t.getDate())].join('-')
}
function cleanDrills(data){
 const clean={}
 for(let i=0;i<=6;i++){
  const d=data?.[i]
  if(!own(d)||typeof d.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d.date))continue
  if(!Number.isInteger(d.round)||d.round<0||d.round>1000000)continue
  if(!Array.isArray(d.ids)||d.ids.length!==5||!d.ids.every(n=>Number.isInteger(n)&&n>=0&&n<problems.length))continue
  if(!Array.isArray(d.answers)||d.answers.length>5||!d.answers.every(a=>a===null||Number.isFinite(a)))continue
  if(!Number.isInteger(d.index)||d.index<0||d.index>d.answers.length||d.index<d.answers.length-1)continue
  const best=Number.isInteger(d.best)&&d.best>=0&&d.best<=5?d.best:0
  clean[i]={date:d.date,round:d.round,ids:d.ids,answers:d.answers,index:d.index,best}
 }
 return clean
}
function todayScore(){
 const d=st.drills[0]
 if(!d||d.date!==localDay())return '5 道计算题'
 return d.index===5?`今日最佳 ${d.best} / 5`:`已答 ${d.answers.length} / 5 题`
}
function rngFor(seed){
 // A reproducible sequence keeps the same exercise on refresh.
 return size=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return Math.floor(seed*size/4294967296)
 }
}
function drillSeed(d){return Number(d.date.replaceAll('-',''))+d.round*12497}
function newDrill(group,old){
 const date=localDay()
 const repeat=old&&old.date===date
 const d={date,round:repeat?old.round+1:0,ids:[],answers:[],index:0,best:repeat?old.best:0}
 const rnd=rngFor(drillSeed(d))
 const weak=new Set(st.mistakes.map(z=>Math.floor(z/3)))
 let pool=problems.map((_,i)=>i).filter(i=>group?Math.floor(i/6)===group-1:(st.done.includes(problems[i][0])||weak.has(problems[i][0])))
 if(!group&&pool.length<5)pool=[...new Set([...pool,0,1,2,3,4,5])]
 if(old?.index===5)old.ids.forEach((id,k)=>{
  if(pool.includes(id)&&!drillProblem(old,k).right&&d.ids.length<3)d.ids.push(id)
 })
 if(!group)pool.filter(i=>weak.has(problems[i][0])&&!d.ids.includes(i)).slice(0,2).forEach(i=>d.ids.push(i))
 pool=pool.filter(i=>!d.ids.includes(i))
 while(d.ids.length<5)d.ids.push(pool.splice(rnd(pool.length),1)[0])
 return d
}
function drillProblem(d,i){
 const id=d.ids[i], [lesson,options,question,unit,hint,solve]=problems[id]
 const pick=rngFor(drillSeed(d)+10771*id+817*i)
 const args=options.map(s=>s[pick(s.length)])
 let j=0
 const [expression,value]=solve(...args)
 const rounded=Math.sign(value)*Math.round((Math.abs(value)+1e-10)*100)/100
 const answer=d.answers[i],right=Number.isFinite(answer)&&(Math.abs(answer-value)<.0049999999||Math.abs(answer-rounded)<1e-9)
 return {lesson,question:question.replaceAll('@',()=>args[j++]),expression,value,rounded,hint,unit,answer,right}
}
function drillFeedback(q){
 if(q.answer===null)return '解题过程'
 if(q.right)return '计算正确！'
 const ratio=q.answer/q.value
 if(Math.abs(ratio+1)<.001)return '数值大小正确，再检查一下正负号。'
 if([.000001,.001,1000,1000000].some(n=>Math.abs(ratio/n-1)<.001))return '检查单位换算。比如 1 A = 1000 mA，1 mA = 1000 μA。'
 if(Math.abs(q.value-q.answer)<.01)return '结果很接近，检查最后一位的四舍五入。'
 return '再检查一下单位和计算顺序。'
}
function drill(group=0){
 let d=st.drills[group]
 if(!d||(!group&&d.date!==localDay())){
  d=st.drills[group]=newDrill(group)
  save()
 }
 const name=group?stages[group-1][0]+'专项练习':'每日一练'
 app.innerHTML=back(group?'stage/'+(group-1):'home',group?stages[group-1][0]:'学习地图')+`<section class="panel daily-box">
 <div class="daily-heading">${pix('day')}<div><h1>${name}</h1><p>${group?'练习本阶段计算，随时可以切换范围。':'优先复习学过的内容和错题。学过的题型不足时，补充第一阶段基础题。'}</p></div>
 <select id="drill-scope" aria-label="练习范围">${['每日一练',...stages.map(s=>s[0])].map((t,i)=>`<option value="${i}" ${i===group?'selected':''}>${i?'专项 · ':''}${t}</option>`).join('')}</select></div>
 <div id="drill-main"></div></section>`
 $('#drill-scope').onchange=e=>location.hash=e.target.value==='0'?'daily':'daily/'+e.target.value
 const panel=$('#drill-main')
 function render(){
  const i=d.index,qs=d.ids.map((_,k)=>drillProblem(d,k)),q=qs[i],score=qs.filter(a=>a.right).length
  const bar=`<div class="drill-step">${qs.map((a,k)=>`<span class="${k<d.answers.length?a.right?'win':'miss':k===i?'active':''}">${k<d.answers.length?icon(a.right?'Check':'X',16,3):num(k+1)}</span>`).join('')}</div>`
  if(i===5){
   panel.innerHTML=`<div class="drill-end"><div class="eyebrow">${d.date} · 第 ${d.round+1} 组</div><h2>答对 ${score} / 5 题</h2><p>${score===5?'全部正确！换一组参数试试。':'展开题目看解法。换一组题时会优先练习出错的题型。'}</p></div>${bar}
    ${qs.map((a,k)=>`<details class="drill-note"><summary>${icon(a.right?'CircleCheck':'CircleAlert',18)}${num(k+1)}　${lessons[a.lesson].title}<strong>${a.rounded} ${a.unit}</strong></summary>
    <p>${a.question}</p><p>${a.answer===null?'查看了解析':'你的答案为 '+a.answer+' '+a.unit}。${a.hint}</p><b>${a.expression} ≈ ${a.rounded} ${a.unit}</b><br>
    <a class="text-link" href="#lesson/${a.lesson}">回到本课 ${icon('ArrowRight',15)}</a></details>`).join('')}
    <div class="reading-end">${link('home','学习地图','plain','')}${button('new-drill','换一组题','main','RefreshCw')}</div>`
   panel.querySelector('[data-do="new-drill"]').onclick=()=>{d=st.drills[group]=newDrill(group,d);save();render();panel.scrollIntoView({block:'start'})}
   return
  }
  const responded=i<d.answers.length
  panel.innerHTML=`<div class="quiz-top"><b>${d.date} · 第 ${d.round+1} 组</b><span>${i+1} / 5</span></div>${bar}
    <h2>${q.question}</h2>
    <form id="drill-form" novalidate>
    <label class="drill-input"><input aria-label="填写计算结果" maxlength="22" inputmode="decimal" enterkeyhint="done" placeholder="输入数值" autocomplete="off" value="${responded?(q.answer??''):''}" ${responded?'disabled':''}><strong>${q.unit}</strong></label>
    ${responded?'':'<button type="button" id="negative" aria-label="切换正负号" class="btn soft">±</button><button class="btn main" type="submit">提交</button>'}</form>
    ${responded?`<div class="feedback ${q.right?'yes':'no'}" role="status"><b>${drillFeedback(q)}</b>
    <p>${q.hint}</p><strong>${q.expression} ≈ ${q.rounded} ${q.unit}</strong></div>
    <div class="reading-end"><a class="text-link" href="#lesson/${q.lesson}">复习 · ${lessons[q.lesson].title}</a>
    <button id="drill-next" class="btn main">${i===4?'查看结果':'下一题'}${icon('ArrowRight',19)}</button></div>`:
    `<p id="drill-help" aria-live="polite">不用输入单位，结果可四舍五入到小数点后两位。</p>
    <div class="reading-end"><button id="drill-hint" aria-expanded="false" class="btn alt sm">${icon('Lightbulb',18)}看提示</button><button class="text-link" id="drill-skip">不会，查看解析</button></div>
    <div class="callout" id="drill-clue" hidden>${q.hint}<br><a href="#lesson/${q.lesson}" class="text-link">学习 · ${lessons[q.lesson].title} ${icon('ArrowRight',16)}</a></div>`}`
  if(responded){
   $('#drill-next').onclick=()=>{d.index++;if(d.index===5)d.best=Math.max(d.best,score);save();render();if(d.index===5&&score===5)confetti();if(panel.getBoundingClientRect().top<0)panel.scrollIntoView()}
   return
  }
  const field=panel.querySelector('input')
  const submit=v=>{d.answers.push(v);save();render()}
  $('#negative').onclick=()=>{field.value=field.value.startsWith('-')?field.value.slice(1):'-'+field.value;field.focus()}
  $('#drill-skip').onclick=()=>submit(null)
  $('#drill-hint').onclick=e=>{const hint=$('#drill-clue');hint.hidden=!hint.hidden;e.currentTarget.setAttribute('aria-expanded',String(!hint.hidden))}
  $('#drill-form').onsubmit=e=>{
   e.preventDefault()
   const v=field.value.normalize('NFKC').trim().replace('−','-')
   if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(v)){
    $('#drill-help').textContent='请填写有效的数字，例如 2.5 或 −0.3，单位已在右侧标出。'
    field.focus()
    return
   }
   submit(Number(v))
  }
 }
 render()
}
