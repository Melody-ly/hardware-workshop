;(() => {
 const title='PCB 去耦布线'
 const desc='摆放电容，连接焊盘，缩短芯片供电回路。'
 function mount(el,onPass){
 let site=-1,from=-1,lines=[],plane=false,passed=false
 const points=[80,192,304], ys=[86,178], labels=['C1 电源','C1 地','U1 VDD','U1 GND']
 el.innerHTML=`<div class="pcb-lab">
 <p><b>目标</b>　给 U1 接一颗 100 nF 陶瓷去耦电容。让两条顶层走线的总长不超过 8 mm，并保持底层地平面连续。</p>
 <div class="pcb-controls"><strong>① 选择 C1 位置</strong><div class="pcb-buttons">${points.map((x,i)=>`<button data-site="${i}">位置 ${'ABC'[i]}</button>`).join('')}</div></div>
 <div class="pcb-controls"><strong>② 依次点两块金色焊盘连线</strong><button class="pcb-undo" data-do-pcb="undo">撤销连线</button></div>
 <div class="pcb-face"></div>
 <div class="pcb-meter" aria-live="polite"></div>
 <div class="pcb-controls"><strong>③ 底层参考地</strong><div class="pcb-buttons"><button data-plane="cut">保留开槽</button><button data-plane="gnd">连续铺铜</button></div></div>
 <div class="pcb-hint" role="status"></div>
 <div class="pcb-controls"><button class="btn alt sm" data-do-pcb="reset">重置</button>
 <button class="btn main" data-do-pcb="check">检查布板</button></div>
 <details><summary>查看提示与模型说明</summary><p>C1 的 3V3 端连 U1 的 VDD，GND 端连 GND。点击 A、B、C 可以随时平移电容，比较走线长度。贴近芯片的去耦电容能缩短高频电流路径，减小环路寄生电感。</p><p>只考查局部连线，芯片供电和接地过孔已预设。绿色为板面，虚线斜纹表示底层地开槽。每格 1 mm，8 mm 是本题练习目标，实物布局以手册和验证为准。<a href="https://www.analog.com/en/resources/analog-dialogue/articles/what-are-the-basic-guidelines-for-layout-design-of-mixed-signal-pcbs.html" target="_blank" rel="noopener noreferrer">ADI 布局指南 ↗</a></p></details></div>`
 const face=el.querySelector('.pcb-face'),msg=el.querySelector('.pcb-hint')
 const padPos=j=>[j<2?points[site]:384,ys[j%2]]
 const len=()=>lines.reduce((v,[a,b])=>v+Math.hypot(...padPos(a).map((u,j)=>u-padPos(b)[j]))/24,0)
 const pos=(x,y)=>`left:${x/5.6}%;top:${y/2.64}%`
 function render(note=''){
 let x=points[site]
 const solder=(j)=>`<button aria-label="${labels[j]}" aria-pressed="${j===from}" class="pcb-pad ${lines.some(a=>a.includes(j))?'wired':''}" style="${pos(...padPos(j))}" data-pad="${j}"></button>`
 const tracks=lines.map(([a,b])=>`<path d="M${padPos(a).join(' ')} L${padPos(b).join(' ')}" stroke="${a?'#70e9ff':'#ff996b'}" stroke-width="10" stroke-linecap="round"/>`).join('')
 const text=(u,v,s,c='#faffdf',font=18)=>`<text x="${u}" y="${v}" text-anchor="middle" font-size="${font}" fill="${c}" font-weight="800">${s}</text>`
 const width=site<0?'—':`${len().toFixed(1)} mm`
 face.innerHTML=`<svg viewBox="0 0 560 264" aria-hidden="true"><defs>
 <pattern id="pcb-dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="8" cy="14" r="1.5" fill="#b9f3af" opacity=".5"/></pattern>
 <pattern id="pcb-gap" width="9" height="9" patternTransform="rotate(35)" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#27464b"/><path d="M4 0v9" stroke-width="3" stroke="#95bc9c"/></pattern>
 </defs><rect width="560" height="264" fill="url(#pcb-dots)"/>
 ${plane?'':'<rect x="335" y="2" width="20" height="219" fill="url(#pcb-gap)" stroke="#c8ddae" stroke-dasharray="5 5"/>'}
 ${[20,540].map(x=>[20,244].map(y=>`<circle cx="${x}" cy="${y}" r="8" stroke="#ffd16a" fill="#143328" stroke-width="4"/>`).join('')).join('')}
 <rect x="392" y="44" width="140" height="177" rx="7" fill="none" stroke="#edffcb" stroke-width="2"/>
 ${Array.from({length:5},(_,j)=>`<rect x="382" y="${79+j*23}" width="151" height="14" rx="2" fill="#cfdbd5"/>`).join('')}
 <rect x="405" y="52" width="112" height="160" rx="7" fill="#242328" stroke="#19181a" stroke-width="4"/>
 <circle cx="416" cy="64" r="5" fill="#888"/><path d="M414 205H510V59" fill="none" stroke="#3f4147" stroke-width="4"/>
 ${text(457,93,'VDD','#ffbd9d',20)}${text(460,140,'U1','#d5d5d5',24)}${text(457,185,'GND','#80efff',20)}
 ${site<0?'':`<rect x="${x-23}" y="72" width="46" height="120" fill="#e9a451" rx="7" stroke="#43311d" stroke-width="4"/>
 <rect x="${x-16}" y="98" width="9" height="68" fill="#ffca78"/>`}${tracks}
 ${site<0?'':text(x,49,'3V3','#ffe0aa')+text(x,227,'GND','#ccfaff')+text(x,139,'C1','#322413')}
 ${text(459,249,'MCU · 3.3 V','#fff9cf',16)}</svg>
 ${points.map((v,i)=>i!==site?`<button style="${pos(v,132)}" class="pcb-site" data-site="${i}" aria-label="放在位置 ${'ABC'[i]}">${'ABC'[i]}</button>`:'').join('')}
 ${site<0?'':[0,1,2,3].map(solder).join('')}`
 el.querySelectorAll('[data-site]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.site)===site)))
 el.querySelectorAll('[data-plane]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.plane==='gnd')===plane)))
 el.querySelector('.pcb-meter').innerHTML=`<span>已连 ${lines.length} / 2</span><b>总长 ${width}</b><span>${plane?'地连续':'地开槽'}</span>`
 msg.classList.remove('pcb-win')
 msg.textContent=note||(site<0?'点击虚线框放置 C1。':from<0?'按网络名配对。点同一焊盘两次可以取消选择。':`已选择 ${labels[from]}，请点击另一器件的焊盘。`)
 }
 function check(){
 const fail=site<0?'还没摆放电容，请先选一个位置。':lines.length<2?'还有未连接的焊盘。请将 C1 的两端分别接至 U1。':lines.some(([a,b])=>a+2!==b)?'两条顶层走线交叉短路，且焊盘网络不匹配。撤销后按同名网络直连。':len()>8?'连线过长。换一个更靠近 U1 的位置，观察总长如何变化。':!plane?'底层开槽阻断了这一区域的参考地。切换到连续铺铜。':''
 if(fail)return render(fail)
 render('布板通过！两条走线合计 '+len().toFixed(1)+' mm，去耦路径短，底层地平面连续。')
 msg.classList.add('pcb-win')
 if(!passed){passed=true;onPass()}
 }
 el.addEventListener('click',e=>{
 const t=e.target.closest('button')
 if(!t||!el.contains(t))return
 const d=t.dataset
 let note=''
 if('site' in d){site=+d.site;from=-1}
 else if('pad' in d){
 const p=+d.pad
 if(from===p)from=-1
 else if(lines.some(a=>a.includes(p)))note='焊盘已连线。要修改时先撤销连线。'
 else if(from<0)from=p
 else if((from<2)===(p<2))note='请选择另一器件的焊盘。'
 else{lines.push([Math.min(from,p),Math.max(from,p)]);from=-1}
 }else if('plane' in d)plane=d.plane==='gnd'
 else if(d.doPcb==='undo'){from=-1;lines.pop()}
 else if(d.doPcb==='reset'){from=-1;site=-1;plane=false;lines=[]}
 else if(d.doPcb==='check')return check()
 else return
 render(note)
 if('pad' in d)face.querySelector('[data-pad="'+d.pad+'"]')?.focus({preventScroll:true})
 })
 render()
 }
 window.Labs.splice(7,0,{title,desc,mount})
})()