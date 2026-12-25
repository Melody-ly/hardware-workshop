'use strict';
;(() => {
  // Each probe records a labelled condition. Traces illustrate that condition, not a SPICE model.
  const point=(label,part,value,note,wave,after,retest,postWave)=>({label,part,value,note,wave,after,retest,postWave})
  const ti=['TI · I²C 上拉计算','https://www.ti.com/lit/an/slva689/slva689.pdf']
  const tek=['Tektronix · 示波器探头','https://www.tek.com/en/documents/whitepaper/abcs-probes-primer']
  const cases=[
    {
      title:'指示灯失联',desc:'开关已经拨到 ON，红灯仍然不亮。找出断路的位置。',lesson:5,
      issue:'5 V 电源依次经过开关 S1、电阻 R1（330 Ω）和红灯 D1 回到地。开关输出另有 100 kΩ 下拉。拨到 ON 后灯仍不亮，电源没有进入限流。',
      mode:'直流电压',board:'LED',evidence:[0,1,2],target:2,
      points:[
        point('电源输入','jack','5.00 V','输入电压正常。'),
        point('S1 输出','switch','0.00 V','开关后的节点被下拉到地。',null,'5.00 V','合闸时开关两端电位基本相等。'),
        point('D1 阳极','led','0.00 V','灯珠两端没有电压差。',null,'2.00 V','红灯点亮，电阻压降约 3 V。'),
        point('D1 阴极','ground','0.00 V','阴极与电源负极等电位。')
      ],
      hint:'沿电源到 LED 的方向测量。一个闭合的理想开关，两端电位应怎样变化？',
      why:[
        ['电源没有输出','看 1 号点，输入端确实收到了 5 V。'],
        ['S1 未导通',''],
        ['LED 装反','灯珠反接会阻断灯支路，但正常闭合的 S1 输出仍应接近 5 V。']
      ],
      how:[
        ['更换失效的 S1，确认开关闭合',''],
        ['把 330 Ω 换成 150 Ω','开关断路时减小限流电阻不能恢复供电。'],
        ['把 D1 调转方向','调换灯的方向无法消除 S1 两端的压差。']
      ],
      targetGoal:'D1 阳极约为 2 V，灯亮起',
      recap:'S1 拨到 ON 后仍承担整整 5 V 压降，说明通路在这里中断。修复后，R1 上的电流为 (5 − 2) ÷ 330 ≈ 9.1 mA。'
    },
    {
      title:'被拉低的分压',desc:'两个等值电阻本该平分电压，插上采集板后读数为何下降？',lesson:3,
      issue:'两只已核对的 10 kΩ 电阻串联在 5 V 和地之间。插上采集板后，板端读数偏低。测试夹具会自动切换负载，比较同一分压点的两种状态。',
      mode:'直流电压',board:'DIVIDER',evidence:[0,1,2],target:2,
      points:[
        point('电源输入','jack','5.00 V','带载时电源仍为 5 V。'),
        point('空载分压','res','2.50 V','未接采集板，两只电阻平分电压。'),
        point('带载分压','res','1.67 V','接上采集板，分压点电压下降。',null,'2.50 V','接入后电压几乎不变。'),
        point('采集板端','chip','1.67 V','采集板的输入端与带载分压点电位相同。',null,'2.50 V','缓冲器输出与空载分压一致。')
      ],
      hint:'先检查电源是否稳定。再把采集板输入等效为一个并联在下臂的电阻，反推它的大小。',
      why:[
        ['供电下降到约 3.34 V','1 号点已经测得带载时的输入电压为 5 V。'],
        ['上臂电阻误装成 20 kΩ','若上臂固定为 20 kΩ，连空载时也只能测到约 1.67 V。'],
        ['采集板输入等效为约 10 kΩ 对地负载','']
      ],
      how:[
        ['把下臂阻值减半','下臂等效电阻会变得更小，电压更低。'],
        ['加入能驱动该负载的高输入阻抗电压跟随器',''],
        ['保持电阻不变，让软件多次平均','这是负载造成的稳定偏差。取平均无法恢复分压点的原始电位。']
      ],
      targetGoal:'带载分压回到约 2.5 V',
      recap:'下臂与采集板并联后约为 5 kΩ，输出为 5 × 5 ÷ (10 + 5) ≈ 1.67 V。用合适的电压跟随器隔离负载后，分压器几乎不再被采集板拉低。'
    },
    {
      title:'消失的波峰',desc:'正弦信号经放大后顶部变平，判断是哪一级先失真。',lesson:13,
      issue:'3.3 V 单电源同相放大器，设定增益 5 倍，输出可用范围 0.1～3.2 V。输入正弦信号应为 0.2～0.8 V，频率和负载均满足手册。找出保留最大完整幅度的备选增益。',
      mode:'峰值电压',board:'AMPLIFIER',scope:true,evidence:[0,1,2],target:2,
      points:[
        point('供电','jack','3.30 V','电源稳定，没有随输入起伏。','stable'),
        point('输入','sensor','0.80 V','正弦波在 0.2～0.8 V 之间平滑变化。','sine'),
        point('输出','chip','3.20 V','最低 1 V，波峰处出现一段平顶。','clip','2.80 V','现在输出为 0.7～2.8 V，波峰连续。','clean'),
        point('反馈端','res','0.64 V','输出经反馈分压，波峰只有 0.64 V。','feedback','0.80 V','反馈端重新跟随正向输入。','sine')
      ],
      hint:'对比输入和输出波形。将输入峰值乘以设定增益，再与运放的线性输出上限比较。',
      why:[
        ['理想峰值超过输出摆幅',''],
        ['输入信号原本已削顶','2 号点的波峰依旧圆滑。'],
        ['3.3 V 供电发生周期性跌落','1 号点的电源轨稳定，失真出现在另一条波形上。']
      ],
      how:[
        ['设为 6 倍增益','6 × 0.8 = 4.8 V，会进一步超过 3.2 V 上限。'],
        ['保持 5 倍，换成 3.3 V 满摆幅运放','即便输出能达到 3.3 V，仍不够容纳 4 V 峰值。'],
        ['改反馈电阻，将增益调为 3.5 倍','']
      ],
      targetGoal:'输出峰值为 2.8 V，波顶恢复圆滑',
      recap:'0.8 × 5 = 4 V，运放最多只能输出 3.2 V，波顶被削平。3.5 倍增益下，0.2～0.8 V 输入对应 0.7～2.8 V，完全落在本例可用范围内。'
    },
    {
      title:'总线偶发掉线',desc:'I²C 接入扩展线后偶发无应答。找出最慢的信号边沿。',lesson:22,
      issue:'400 kHz I²C 总线使用 3.3 V 上拉，SCL 和 SDA 各有一只 4.7 kΩ 电阻。加扩展线后 SDA 电容约 200 pF。要求 30% 到 70% 上升时间不超过 300 ns，器件在低电平 0.4 V 时可吸收 3 mA。',
      board:'I2C',mode:'边沿测量',scope:true,evidence:[1,2,3],target:2,ref:ti,
      points:[
        point('供电','jack','3.30 V','总线高电平电源稳定。','stable'),
        point('SCL 上升','chip','199 ns','时钟上升沿符合 300 ns 的要求。','edge'),
        point('SDA 上升','res','796 ns','数据线从 30% 爬升到 70% 用了 796 ns。','slow','254 ns','数据线在 254 ns 内从 30% 上升到 70%。','fast'),
        point('SDA 低态','sensor','0.18 V','器件能主动把 SDA 拉低。','low','0.30 V','拉低时仍满足本例的 0.4 V 上限。','low2')
      ],
      hint:'SDA 上升依靠上拉电阻给线路电容充电。用 0.8473 × R(kΩ) × C(pF) 估算上升时间(ns)，同时检查 (3.3 − 0.4) ÷ R(kΩ) 是否大于 3 mA。',
      why:[
        ['时钟的上升时间超标','SCL 的 199 ns 小于允许的 300 ns。'],
        ['SDA 的上拉电阻与线路电容形成的时间常数过大',''],
        ['SDA 对电源硬短路，无法拉低','4 号点显示数据线能拉到 0.18 V。']
      ],
      how:[
        ['仅将 SDA 上拉换为 680 Ω','要把线拉到 0.4 V，需要吸收约 4.26 mA，超出本例保证值。'],
        ['仅将 SDA 上拉换为 10 kΩ','增大电阻会让上升沿更慢。'],
        ['仅将 SDA 上拉换为 1.5 kΩ','']
      ],
      targetGoal:'SDA 上升时间不大于 300 ns',
      recap:'本题按标称值估算，0.8473 × 1.5 × 200 ≈ 254 ns。拉到 0.4 V 时需要约 1.93 mA，未超过 3 mA。实板还需把电阻容差、探头负载和电源范围算进去。'
    },
    {
      title:'采集时重启',desc:'系统一开始采集就重启。沿供电链追踪短暂的电压跌落。',lesson:25,
      issue:'5 V 电源经一段供电线束送到 3.3 V LDO。采集电流达 400 mA，稳压器额定电流 600 mA，此时所需压差为 0.30 V。MCU 供电低于 3.10 V 会触发复位。比较同一次采集中的最低电压。',
      board:'POWER',mode:'最低电压',scope:true,evidence:[0,1,2],target:2,
      points:[
        point('电源端','jack','5.00 V','供电线束起点的电压始终稳定。','supply'),
        point('板端输入','jack','3.32 V','线束末端的电压随负载短暂下跌。','droop','4.92 V','负载峰值时线束压降约 0.08 V。','fixedInput'),
        point('LDO 输出','chip','3.02 V','稳压器输出在同一时段跌至 3.02 V。','rail','3.30 V','输出恢复稳压，未越过复位阈值。','stable'),
        point('MCU电源','chip','3.02 V','MCU 引脚与稳压器输出同步跌落。','rail','3.30 V','采集期间 MCU 电压保持稳定。','stable')
      ],
      hint:'先找出哪两个相邻测点之间出现异常压降。再检查 LDO 输入是否始终高于 3.3 + 0.3 V。',
      why:[
        ['线束或连接器压降过大，导致 LDO 失去稳压余量',''],
        ['电源本体跌压','1 号点的电源输出仍为 5.00 V。'],
        ['LDO 额定电流太低，只有负载的一半','400 mA 没有超过题设 600 mA，先关注 LDO 的输入电压。']
      ],
      how:[
        ['只关闭 MCU 的欠压复位','这会掩盖异常，芯片供电并未恢复。'],
        ['更换高阻线束、修复接触点，复查满载压降',''],
        ['仅提高 LDO 的额定电流，保持压差要求不变','额定电流增加也不能补回输入端缺少的压差。']
      ],
      targetGoal:'负载峰值时 LDO 输出恢复到 3.3 V',
      recap:'采集时线束压降达 5.00 − 3.32 = 1.68 V，等效电阻约 4.2 Ω。LDO 输入不足 3.60 V，无法维持目标输出。修复后输入最低 4.92 V，余量足够。'
    },
    {
      title:'时钟过冲疑云',desc:'3.3 V 时钟竟冲上 4.2 V。用对照测量区分真实信号与探头误差。',lesson:34,
      issue:'在同一个低压样机上，用相同示波器、探头、带宽和触发条件测量。3 号与 4 号为同一接收端的两次对照，仅改变探头接地回路。判断大幅过冲的主要来源。',
      board:'CLOCK',mode:'峰值电压',scope:true,evidence:[1,2,3],target:3,ref:tek,
      points:[
        point('芯片供电','jack','3.30 V','电源轨稳定。','stable'),
        point('源端短簧','chip','3.37 V','源端用短接地测量，过冲很小。','source'),
        point('接收长线','probe','4.20 V','接收端使用长地线时出现明显振铃。','ring'),
        point('接收短簧','probe','3.39 V','同一接收端，改用短接地弹簧后峰值显著减小。','spring','3.39 V','重复短接地测量，峰值一致。','spring')
      ],
      hint:'比较 3、4 号记录。板子没改，测点也没改，唯一变化的是哪一项？',
      why:[
        ['稳定供电本身高达 4.2 V','电源轨并没有升到 4.2 V，变化主要出现在长接地回路下。'],
        ['接收端的真实峰值必然是 4.2 V','同一点改变探测回路后，峰值就明显变化，无法直接把 4.2 V 当成真实峰值。'],
        ['长接地回路的寄生电感放大了测量振铃','']
      ],
      how:[
        ['保留短接地测法并重复测量，记录探头配置',''],
        ['把示波器量程拉大，隐藏过冲','改变显示比例不改变测量回路，振铃来源仍在。'],
        ['直接改板加大电容，让所有边沿变慢','应先验证测量方法，盲目加电容还可能破坏时序。']
      ],
      targetGoal:'短接地复测峰值接近 3.39 V',
      recap:'对照只改变了接地回路。峰值从长地线的 4.20 V 降至短弹簧的 3.39 V，原先的大幅振铃主要来自测量。复测结果仍需结合接收器额定值和实际时序判断，不能据此保证整板合格。'
    }
  ]

const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const group=(x,y,body)=>`<g transform="translate(${x},${y})">${body}</g>`
  const ink='#182629', silver='#d9e5df', gold='#ffcd50', paper='#f4ffee'
  const path=(d,c=ink,w=2)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
  const rect=(x,y,w,h,c,r=3,stroke=ink,line=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="${line}"/>`
  const circle=(x,y,r,c,stroke=ink,line=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${line}"/>`
  const label=(x,y,text,c=paper,size=15)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${c}" font-weight="750">${text}</text>`
  const component=(type,post,name)=>{
    switch(type){
      case 'jack':
        return rect(-30,-22,60,46,'#47709b',5)+rect(-30,-26,60,38,'#78b7f7',5)+[-14,14].map(x=>
          circle(x,-9,10,silver)+path(`M${x-5} -4l10 -10`,ink,3)+rect(x-7,9,14,9,ink,1)+rect(x-5,10,10,4,gold,1,ink,0)).join('')
      case 'led':
        return (post?circle(0,-4,32,'#f9cf6a88','none'):'')+path('M-9 26V0M9 26V0',silver,5)+
          `<path d="M-18 7v-17a18 18 0 0 1 36 0V7Z" fill="${post?'#ff542c':'#a34946'}" stroke="${ink}" stroke-width="3"/>`+
          rect(-22,6,44,9,post?'#ff9d57':'#793a38')+path('M-11 -7q0 -10 8 -12','#ffbea2',5)+
          (post?path('M-26 -18l-7 -4M26 -18l7 -4M0 -34v-5',gold,4):'')
      case 'switch':
        return rect(-34,-21,68,42,'#849ba8',4)+rect(-34,-24,68,40,silver,4)+rect(-28,-18,56,28,ink)+
          rect(0,-24,23,32,'#f88342')+path('M7 -18V2M15 -18V2','#b84c1b',3)+label(-13,0,'ON',paper,12)
      case 'res':
        if(name==='AMPLIFIER')return rect(-29,-15,58,30,silver)+rect(-18,-15,36,30,'#303d42')+label(0,5,'Rf')
        const bands=name==='I2C'?(post?['#8a351b','#16864e','#e14b27',gold]:['#f6e131','#715cbb','#e14b27',gold]):['#8a351b',ink,'#dd6013',gold]
        return path('M-35 0h70',silver,8)+rect(-26,-13,52,26,'#f3c783',7)+
          [-17,-7,3,17].map((x,i)=>rect(x,-12,5,24,bands[i],0,ink,0)).join('')+
          path('M-22 -8h42','#fff7',3)
      case 'ground':
        return circle(0,-2,28,gold)+circle(0,-2,23,ink)+path('M0 -16V0M-14 0h28M-9 6H9M-4 12h8',paper,3)
      case 'probe':
        return circle(-3,11,14,gold)+circle(-3,11,7,ink)+path('M-3 11L20 -12',silver,5)+
          `<g transform="translate(15,-8) rotate(45)">${rect(-10,-23,20,28,'#f98e48')+rect(-14,2,28,6,ink)+path('M-5 -15V-3','#ffdb87',4)}</g>`
      case 'sensor':
        return rect(-27,-20,54,46,'#719797')+rect(-27,-26,54,45,silver)+
          repeat(3,j=>repeat(4,k=>circle(15*k-22,12*j-16,3,ink,ink,0)))
      default:
        return repeat(5,i=>rect(-34,-23+i*10,68,6,silver,1,ink,1))+rect(-24,-30,48,60,'#1c292f')+rect(-24,-30,46,56,'#354657')+
          circle(-14,-21,3,silver,ink,0)+label(0,4,'IC',silver,15)+path('M-14 15H13','#687b80',3)
    }
  }
  function board(c,state){
    const xs=[60,166,274,380]
    const routes='M8 127H26L42 143H110L128 125H180L201 145H240L260 125H324L344 145H397L423 119H432M22 55V81L32 91M419 59V93L406 106M84 26H120L144 50H183L202 31M242 31L260 49H308L330 26H355M25 196V178L43 160H77L110 193H142M339 195H357L382 170H415V198'
    const posts=state.phase>=2
    return `<svg viewBox="0 0 440 244" aria-hidden="true" class="cg-board-image">
      ${rect(1,1,438,242,'#096047',13,'#142827',3)}
      ${rect(3,3,434,232,'#167258',11,'#388c67',2)}
      ${path(routes,'#218766',7)+path(routes,'#65ac74',1.4)}
      ${[[20,19],[420,19],[20,195],[420,195]].map(([x,y])=>circle(x,y,9,'#ffdb70')+circle(x,y,4,ink)).join('')}
      ${label(220,26,'HW  /  '+c.board,'#daf4df',16)}
      ${xs.map((x,i)=>group(x,89,
          rect(-37,-36,74,73,'none',7,'#a7dab996',1.5)+
          path('M0 28v45',ink,9)+path('M0 28v45','#b5d778',5)+
          component(c.points[i].part,posts,c.board)+
          label(0,134,c.points[i].label,paper,17))).join('')}
      </svg>`+xs.map((x,i)=>{
        let sampled=state.seen.includes(i)
        let target=state.phase===2&&i===c.target
        return `<button type="button" class="cg-pad ${sampled?'cg-seen':''} ${target?'cg-target':''}" style="left:${x/4.4}%" data-cg-probe="${i}" aria-pressed="${state.active===i}" aria-label="测点 ${i+1}，${c.points[i].label}${target?'，请复测':sampled?'，已测量':''}">${i+1}</button>`
      }).join('')
  }
  const signal={
    stable:()=>3.3,supply:()=>5,low:()=>.18,low2:()=>.30,
    sine:x=>.5+.3*Math.sin(4*Math.PI*x),clip:x=>Math.min(3.2,5*signal.sine(x)),feedback:x=>signal.clip(x)/5,clean:x=>3.5*signal.sine(x),
    edge:x=>rise(x,235),slow:x=>rise(x,940),fast:x=>rise(x,300),
    droop:x=>5-1.68*pulse(x),fixedInput:x=>5-.08*pulse(x),
    rail:x=>3.3-.28*pulse(x),source:x=>ring(x,.07),ring:x=>ring(x,.9),spring:x=>ring(x,.09)
  }
  function rise(x,t){return 3.3*(1-Math.exp(-Math.max(x-.08,0)*2600/t))}
  function pulse(x){return Math.max(0,Math.min(1,(x-.27)*50,(.70-x)*50))}
  function ring(x,amp){
    const t=x-.23
    if(t<=0)return .08
    if(t<.025)return .08+t/.025*(3.22+amp)
    return 3.3+amp*Math.exp(-(t-.025)*6)*Math.cos(60*(t-.025))
  }
  function scope(wave){
    const ceiling=['sine','feedback'].includes(wave)?1:['supply','droop','fixedInput'].includes(wave)?5.5:4.7
    const trace=wave?path('M'+Array.from({length:201},(_,i)=>`${i*1.36},${(83-77*signal[wave](i/200)/ceiling).toFixed(2)}`).join('L'),'#8ef8bb',2.4):
      path('M4 45H268','#7ff1ce80',1.5)
    return `<svg viewBox="0 0 272 90" aria-hidden="true" class="cg-trace">
      ${repeat(17,i=>path('M'+(i+1)*16+' 0V90','#285550',1))}${repeat(7,i=>path('M0 '+(i+1)*15+'H272','#285550',1))}
      ${trace}</svg>`
  }
  function meter(c,s){
    const p=c.points[s.active],post=s.phase===3
    let wave=p&&(post&&p.postWave||p.wave)
    const title=p?`${s.active+1} · ${p.label}`:'等待接入'
    const digits=p?post&&p.after||p.value:'— — —'
    return `<div class="cg-meter ${c.scope?'cg-scope':''}">
      <div class="cg-meterbar"><b>${c.scope?'示波器':'万用表'}</b><span>${c.mode}</span></div>
      <div class="cg-screen" role="status">
        <div class="cg-digital"><span>${title}</span><b>${digits}</b></div>
        ${c.scope?scope(wave):`<div class="cg-dial">${repeat(17,i=>`<i ${i<(p?Math.round(parseFloat(digits)*3.4):0)?'class="cg-lit"':''}></i>`)}</div>`}
      </div>
      <div class="cg-knobs" aria-hidden="true"><i></i><i></i><div></div><span></span></div>
      </div>`
  }
const right=(c,key)=>c[key].findIndex(a=>!a[1])
  const valid=(x,n)=>Number.isInteger(x)&&x>=0&&x<n
  function read(c,draft,solved){
    const d=draft&&typeof draft==='object'?draft:{}
    const seen=[...new Set(Array.isArray(d.seen)?d.seen.filter(a=>valid(a,4)):[])]
    const collected=c.evidence.every(k=>seen.includes(k))
    const why=valid(d.why,3)?d.why:-1,how=valid(d.how,3)?d.how:-1
    const ready=collected&&why===right(c,'why')&&how===right(c,'how')
    const phase=ready&&d.phase===3&&solved?3:ready&&d.phase===2?2:collected?1:0
    if(solved&&(!d.restart||phase===3)){
      return {seen:seen.length&&collected?seen:[...c.evidence],active:phase===3&&valid(d.active,4)?d.active:c.target,why:right(c,'why'),how:right(c,'how'),phase:3,restart:false}
    }
    return {seen,active:phase===2?-1:seen.includes(d.active)?d.active:-1,why,how,phase,restart:!!solved}
  }
  const readyCount=(c,s)=>c.evidence.filter(k=>s.seen.includes(k)).length
  function intro(c,s){
    if(s.phase===3)return '结案成功！点击测点可查看修复后的读数。'
    if(s.phase===2)return `已实施修复。请点 ${c.target+1} 号测点复测，确认${c.targetGoal}。`
    if(s.phase===1)return '关键证据已收集。根据测量记录选择故障原因和处理方法。'
    return '点击板上金色数字，记录相应测点或对照条件的读数。'
  }
  function log(c,s){
    const p=c.points[s.active]
    return `<div class="cg-legend"><b>测量记录</b><span>${s.phase===3?'修复前 → 修复后':'关键证据 '+readyCount(c,s)+' / '+c.evidence.length}</span></div>
    <div class="cg-log">${c.points.map((a,i)=>{
      const seen=s.seen.includes(i)
      return `<button type="button" data-cg-probe="${i}" aria-pressed="${s.active===i}">
        <span>${i+1} · ${a.label}</span>
        <b>${seen?a.value:'未测'}${s.phase===3&&seen&&a.after?` → ${a.after}`:''}</b></button>`
    }).join('')}</div>
    <div class="cg-note" role="status">${p?(s.phase===3?'复测 · ':'')+p.label+'　'+(s.phase===3&&p.retest||p.note):
    s.phase===2?'等待复测。先前读数保留在上方。':'这里将显示当前测点的观察结果。'}</div>`
  }
  function choices(c,s,key){
    return `<fieldset class="cg-field"><legend>${key==='why'?'故障原因':'修复措施'}</legend>${c[key].map(([label],i)=>
    `<button type="button" data-cg-${key}="${i}" aria-pressed="${s[key]===i}"><span>${'ABC'[i]}</span>${label}</button>`).join('')}</fieldset>`
  }
  function bottom(c,s,index){
    if(s.phase===3){
      const p=c.points[c.target]
      return `<div class="cg-finish"><h3>✓ 已结案 · ${c.title}</h3>
       <p>${c.why[s.why][0]}。${c.how[s.how][0]}。</p>
       <div class="cg-delta">${p.label}　${p.value} → ${p.after}</div>
       <p>${c.recap}</p>
       ${c.ref?`<a class="cg-link" target="_blank" rel="noopener noreferrer" href="${c.ref[1]}">${c.ref[0]} ↗</a>`:''}</div>
       <div class="cg-foot">
       <button type="button" data-cg-action="retry" class="cg-btn">再诊断一次</button>
       ${index<cases.length-1?'<button type="button" data-cg-action="next" class="cg-btn cg-primary">下一病例 →</button>':'<a class="cg-btn cg-primary" href="#clinic">返回病例库 →</a>'}</div>`
    }
    if(s.phase===2)return `<div class="cg-verify">修复后需要复测。点击上方 ${c.target+1} 号点，确认${c.targetGoal}。</div>`
    return `<div class="cg-help">
        <details><summary>排查提示</summary><p>${c.hint}</p></details>
      </div>
      ${s.phase===0?`<div class="cg-locked">继续测量 ${c.evidence.filter(k=>!s.seen.includes(k)).map(k=>k+1+' 号').join('、')} 点，解锁诊断。</div>`:
      `<div class="cg-form">${choices(c,s,'why')+choices(c,s,'how')}</div>
      <div class="cg-feedback" role="status"></div>
      <div class="cg-foot"><button class="cg-btn" type="button" data-cg-action="retry">重新排查</button>
      <button class="cg-btn cg-primary" type="button" data-cg-action="check">验证并修复 →</button></div>`}`
  }
  function mount(el,index,api){
    const c=cases[index]
    if(!c)return
    let solved=!!api.solved,s=read(c,api.draft,solved)
    const root=document.createElement('section')
    root.className='cg-root'
    el.replaceChildren(root)
    const get=q=>root.querySelector(q)
    function render(){
      const helpOpen=!!get('.cg-help details[open]')
      root.innerHTML=`<p class="cg-issue">${c.issue}</p>
      <div class="cg-track">${['测量','诊断','复测','结案'].map((t,i)=>`<span ${s.phase===i?'aria-current="step"':s.phase>i?'class="cg-complete"':''}>${s.phase>i?'✓':i+1} ${t}</span>`).join('')}</div>
      <div class="cg-intro" tabindex="-1">${intro(c,s)}</div>
      <div class="cg-station"><div class="cg-board">${board(c,s)}</div>${meter(c,s)}</div>
      <div class="cg-caption">虚拟夹具 · 所有电压均以电路地为参考${c.scope?' · 波形独立缩放，以读数为准':''}</div>
      ${log(c,s)+bottom(c,s,index)}`
      if(helpOpen&&get('.cg-help details'))get('.cg-help details').open=true
    }
    function persist(){api.save({...s,seen:[...s.seen]})}
    function visit(selector,scroll){
      const el=get(selector)
      if(!el)return
      el.focus({preventScroll:true})
      if(scroll)el.scrollIntoView({block:'nearest'})
    }
    root.addEventListener('click',e=>{
      const b=e.target.closest('button')
      if(!b)return
      const {cgProbe:probe,cgAction:action,cgWhy,cgHow}=b.dataset
      if(probe!==undefined){
        const i=Number(probe)
        if(!valid(i,4))return
        const fromBoard=!!b.closest('.cg-board')
        if(s.phase===2&&i!==c.target){
          get('.cg-note').textContent=`请先复测 ${c.target+1} 号点「${c.points[c.target].label}」，对照修复前的记录。`
          return
        }
        if(!s.seen.includes(i))s.seen.push(i)
        s.active=i
        if(s.phase===2){
          s.phase=3
          s.restart=false
          persist()
          if(!solved){solved=true;api.pass()}
          render()
          const end=get('.cg-finish')
          end.tabIndex=-1;visit('.cg-finish',true)
          return
        }
        if(s.phase===0&&readyCount(c,s)===c.evidence.length)s.phase=1
        persist();render()
        visit(`${fromBoard?'.cg-board':'.cg-log'} [data-cg-probe="${i}"]`)
      }else if(action==='retry'){
        s=read(c,{restart:true},solved)
        persist();render();visit('.cg-intro',true)
      }else if(action==='next'){
        api.goto(index+1)
      }else if(s.phase===1){
        const feedback=get('.cg-feedback')
        if(action==='check'){
          if(s.why<0||s.how<0){feedback.textContent='请各选一项故障原因和修复措施。';return}
          if(c.why[s.why][1]||c.how[s.how][1]){
            feedback.textContent=c.why[s.why][1]?'再看故障原因。'+c.why[s.why][1]:'原因判断正确，再想想修复方法。'+c.how[s.how][1]
            feedback.scrollIntoView({block:'nearest'})
            return
          }
          s.phase=2;s.active=-1
          persist();render()
          get('.cg-intro').scrollIntoView({block:'start'})
          visit('.cg-target')
        }else if(cgWhy!==undefined||cgHow!==undefined){
          const key=cgWhy!==undefined?'why':'how'
          s[key]=Number(cgWhy??cgHow)
          persist()
          for(let opt of b.closest('fieldset').querySelectorAll('button'))opt.setAttribute('aria-pressed',String(opt===b))
          feedback.textContent=''
        }
      }
    })
    render()
  }
  window.Clinic={cases:cases.map(({title,desc,lesson})=>({title,desc,lesson})),mount}
})()
