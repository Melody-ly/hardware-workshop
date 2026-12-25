;(() => {
'use strict';
  const black='#25251e',cream='#fffdf4',mint='#a9e4c6',yellow='#ffda63',peach='#ff9159',blue='#2369a4',red='#b23f1a',green='#12684d';
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const fmt=(v,d=5)=>String(+v.toPrecision(d));
  function unit(v,label,d=5){
    const k=v===0?0:Math.min(4,Math.max(-4,Math.floor(Math.log10(Math.abs(+v.toPrecision(d)))/3+1e-10)));
    return `${fmt(v/1000**k,d)} ${['p','n','µ','m','','k','M','G','T'][k+4]}${label}`;
  }
  const volts=x=>unit(x,'V'), amps=x=>unit(x,'A'), ohms=x=>unit(x,'Ω'), watts=x=>unit(x,'W'), seconds=x=>unit(x,'s');
  const P=(d,c=black,w=3,f='none',dash='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
  const B=(x,y,w,h,f=cream,r=5,c=black,sw=2.5)=>`<rect x="${x}" y="${y}" rx="${r}" width="${w}" height="${h}" fill="${f}" stroke="${c}" stroke-width="${sw}"/>`;
  const C=(x,y,r,f=black,c=black,sw=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${sw}"/>`;
  const T=(x,y,s,c=black,sz=16,a='middle')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" font-size="${sz}">${s}</text>`;
  const tri=(x,y,c)=>P(`M${x} ${y}l-9 -5v10Z`,c,1,c);
  const ground=(x,y)=>P(`M${x-12} ${y}h24m-20 5h16m-12 5h8`,black,2.7);
  const e24=[10,11,12,13,15,16,18,20,22,24,27,30,33,36,39,43,47,51,56,62,68,75,82,91];
  const choices=Array.from({length:8},(_,j)=>e24.map(t=>t*10**(j-1))).flat().concat(1e8);
  const e24Url=['ROHM · 标称电阻系列','https://fscdn.rohm.com/en/products/databook/applinote/passive/resistor/common/resistance_value.pdf'];
  const vUnits={V:1,mV:.001},iUnits={mA:.001,A:1,'µA':1e-6},rUnits={'kΩ':1000,'Ω':1,'MΩ':1e6},cUnits={'pF':1e-12,'nF':1e-9,'µF':1e-6};
  const field=(id,label,initial,units,start=Object.keys(units)[0],floor=0)=>({id,label,initial,units,start,floor});
  const pick=(id,label,initial,list)=>({id,label,initial,list});
  const ringNames=['黑','棕','红','橙','黄','绿','蓝','紫','灰','白','金','银'];
  const ringColors=['#292929','#884219','#e73132','#ff8623','#ffda25','#169f62','#2463ca','#9a50b7','#868786','#fffef9','#d9a530','#c5cad0'];
  const tolerance={1:1,2:2,5:.5,6:.25,7:.1,8:.05,10:5,11:10};
  const multiplier=i=>10**(i>=10?9-i:i);
  const ring=(id,label,initial,keys)=>({id,label,initial,keys});
  const order=Array.from({length:10},(_,i)=>i);
  const tools=[
    {
      title:'LED 限流电阻',desc:'输入供电和灯珠压降，从 E24 系列挑选限流电阻。',lesson:2,
      fields:[field('u','电源电压',5,vUnits),field('vf','LED 正向压降',2,vUnits),field('i','目标电流上限',10,iUnits),pick('tol','电阻容差',5,{0:'理想电阻',1:'±1%',5:'±5%',10:'±10%'})],
      alt:'电源通过限流电阻串接一颗 LED，点亮程度仅为电流示意。',source:e24Url,
      run({u,vf,i,tol}){
        if(u<=vf)return {error:'供电要高于灯珠正向压降，才能在这个模型中产生电流。请检查电压或单位。'};
        const v=u-vf,ideal=v/i,ratio=1-tol/100,lower=ideal/ratio;
        const r=choices.find(x=>x>=lower*(1-1e-13));
        if(!r)return {error:'所需阻值高于示例库的 100 MΩ 上限，请检查电流与电压单位。'};
        const a=v/r,imax=a/ratio;
        const rays=repeat(7,j=>{
          const angle=(j-3)*Math.PI/7;
          return P(`M${292+Math.cos(angle)*25} ${104+Math.sin(angle)*25}l${(7+Math.min(1,a/.015)*12)*Math.cos(angle)} ${(7+Math.min(1,a/.015)*12)*Math.sin(angle)}`,peach,3);
        });
        return {
          graph:P('M70 97V48H292V164H70V113')+
            P('M50 97H90M59 113H81',black,5)+T(44,88,'+',red,19)+T(44,122,'−',blue,19)+T(70,31,unit(u,'V',3),blue)+
            B(141,35,87,26,yellow)+T(184,24,ohms(r))+P('M103 48H125',green,3)+tri(129,48,green)+
            C(292,104,21,`hsl(15,100%,${84-35*Math.min(a/.015,1)}%)`,black,3)+rays+
            P('M279 95H305L292 113ZM279 114H305',black,2.5,cream)+T(254,109,unit(vf,'V',3),red,15,'end')+
            T(184,141,'I ≈ '+amps(a),green,17)+T(180,191,'串联限流 · 标称工作点',black,14),
          metrics:[['E24 标称值',ohms(r)],['标称电流',amps(a)],['电阻最大功耗',watts(imax*v)]],
          steps:[`电阻分到的电压为 ${volts(u)} − ${volts(vf)} = ${volts(v)}。`,
            `理想限流值 R = 压降 ÷ 目标电流 ≈ ${ohms(ideal)}。${tol?'为了覆盖电阻偏小 '+tol+'% 的情况，标称值至少取 '+ohms(lower)+'。':'按理想电阻计算，忽略阻值偏差。'}`,
            `从 1 Ω～100 MΩ 的 E24 系列向上选 ${ohms(r)}。标称电流为 ${amps(a)}，阻值取下限时约为 ${amps(imax)}。电阻功耗为压降乘电流。`],
          note:'电压和 LED 压降按固定值计算。实物应结合电源最高值、灯珠最低压降、允许电流及电阻降额复核。'
        };
      }
    },
    {
      title:'欧姆定律与功率',desc:'已知电压、电流或电阻中的两项，算出第三项和功耗。',lesson:4,
      fields:[pick('mode','已知的两个量',0,['电压与电阻','电压与电流','电流与电阻']),field('u','电压 U',5,vUnits),field('r','电阻 R',1,rUnits),field('i','电流 I',5,iUnits)],
      hide:({mode})=>['i','r','u'][mode],
      alt:'电阻上的电压、电流与功率关系。箭头指向约定电流流向。',
      run({u,i,r,mode}){
        if(mode===0)i=u/r;
        else if(mode===1)r=u/i;
        else u=r*i;
        const p=u*i;
        const answer=[['电流 I',amps(i)],['电阻 R',ohms(r)],['电压 U',volts(u)]][mode];
        return {
          graph:P('M43 89H317M43 89V163H317V89',black,3)+C(43,89,8,'#ff9872')+C(317,89,8,'#9dcffa')+
            T(42,67,'+',red,22)+T(318,67,'−',blue,22)+B(106,67,148,44,yellow)+T(180,95,ohms(r),black,18)+
            P('M118 34H242',green,3)+tri(243,34,green)+T(179,24,'I = '+amps(i),green)+
            C(180,163,19,mint)+T(180,170,'V',black,20)+T(180,136,'U = '+volts(u),blue),
          metrics:[answer,['功率 P',watts(p)],['1 小时耗能',unit(p,'Wh')]],
          steps:[['I = U ÷ R','R = U ÷ I','U = I × R'][mode]+`。代入得到${answer[0]} ≈ ${answer[1]}。`,
            `P = U × I = ${volts(u)} × ${amps(i)} ≈ ${watts(p)}。也可用 I² × R 验算。`,
            `功率乘持续时间得到能量。按这个功率工作 1 小时，耗能约 ${unit(p,'Wh')}。`],
          note:'使用理想线性电阻和直流稳态模型，输入值取正值。实际温升还与封装、环境和散热有关。'
        };
      }
    },
    {
      title:'带载分压',desc:'比较空载与接入负载后的电位，判断输出为什么被拉低。',lesson:3,
      fields:[field('u','输入电压',5,vUnits),field('r1','上臂 R₁',10,rUnits),field('r2','下臂 R₂',20,rUnits),field('rl','负载 RL',20,rUnits)],
      alt:'上臂 R₁ 和下臂 R₂ 串联，负载 RL 并接在下臂两端。',
      run({u,r1,r2,rl}){
        const idle=u*r2/(r1+r2),eq=r2*rl/(r2+rl),loaded=u*eq/(r1+eq),rate=(1-loaded/idle)*100;
        return {
          graph:P('M137 16V173M137 86H264V173H137')+C(137,16,5,peach)+C(137,86,5)+ground(137,173)+
            B(125,32,24,40,yellow)+B(125,111,24,43,yellow)+B(252,111,24,43,mint)+
            T(119,21,unit(u,'V',3),blue,15,'end')+T(112,57,'R₁',black,17,'end')+T(112,138,'R₂',black,17,'end')+T(285,138,'RL',green,17,'start')+
            T(152,104,'U出',green,14,'start')+T(253,72,unit(loaded,'V',4),green,18)+
            B(166,15,164,12,'#f7e1ad',5,black,1.5)+B(166,15,Math.max(.1,164*loaded/idle),12,'#38b887',4,'none',0)+T(247,47,'带载 / 空载 '+fmt(100-rate,3)+'%',green,14),
          metrics:[['带载输出',volts(loaded)],['空载输出',volts(idle)],['负载电流',amps(loaded/rl)]],
          steps:[`空载时，U出 = U入 × R₂ ÷ (R₁ + R₂) ≈ ${volts(idle)}。`,
            `接入负载后，等效下臂 R并 = R₂ × RL ÷ (R₂ + RL) ≈ ${ohms(eq)}。`,
            `用 R并 替代 R₂，算得 ${volts(loaded)}，比空载低约 ${fmt(rate,4)}%。负载电流为带载电压除以 RL。`],
          note:'仅考虑纯电阻负载与理想电源。负载越重，分压点电压越低。改变 RL 就能观察这一点。'
        };
      }
    }
  ];
tools.push({
    title:'RC 截止与延时',desc:'观察充放电曲线，估算时间常数、截止频率和指定时刻的电压。',lesson:14,
    fields:[field('r','电阻 R',10,rUnits),field('c','电容 C',100,cUnits,'nF'),field('v','初始或终值电压',3.3,vUnits),field('t','观察时刻',1,{'ms':1e-3,'s':1,'µs':1e-6,'ns':1e-9},'ms','include-zero'),pick('mode','变化方向',0,['从零充电','放电至零'])],
    alt:'实线为电容电压曲线，橙色圆点为观察时刻的取样值。横轴时间用时间常数表示。',
    run({r,c,t,v,mode}){
      const tau=r*c, fc=1/(2*Math.PI*tau);
      const fn=x=>mode?Math.exp(-x):-Math.expm1(-x);
      const y=x=>154-106*fn(x),time=t/tau,obs=v*fn(time),xpoint=46+56*Math.min(5,time);
      let graph=P('M46 34V154H336')+
        T(41,52,'100%',black,14,'end')+T(39,158,'0',black,14,'end')+
        T(22,25,'U',blue)+T(348,157,'t',black,15)+T(177,21,'5τ ≈ '+seconds(5*tau),green,15)+
        P('M46 48H326',blue,1,'none','4 5')+
        repeat(5,i=>P(`M${102+56*i} 48V154`,'#b1ad96',1.5,'none','4 4')+T(102+56*i,178,(i+1)+'τ',black,15))+
        P(repeat(201,i=>`${i?'L':'M'}${46+1.4*i} ${y(i/40)}`),blue,3.8);
      graph+=time<=5?P(`M46 ${y(time)}H${xpoint}V154`,red,1.8,'none','5 4')+C(xpoint,y(time),6,peach):T(223,108,'取样时刻超出图示范围',red,13);
      return {
        graph,
        metrics:[['时间常数 τ',seconds(tau)],['截止频率',unit(fc,'Hz')],['取样电压',volts(obs)]],
        steps:[`时间常数 τ = R × C = ${ohms(r)} × ${unit(c,'F')} ≈ ${seconds(tau)}。`,
          `由同一组参数构成的一阶 RC 低通电路，截止频率 fc = 1 ÷ (2π × τ) ≈ ${unit(fc,'Hz')}。`,
          `${mode?'放电 U(t) = U初 × exp(−t/τ)':'充电 U(t) = U终 × [1 − exp(−t/τ)]'}。经过 ${seconds(t)}，电压约为 ${volts(obs)}，是${mode?'初始':'最终'}值的 ${fmt(100*fn(time),4)}%。`],
        note:'模型忽略漏电、负载和信号源内阻。横轴展示前 5 个时间常数，此时完成了约 99.3% 的电压变化。'
      };
    }
  },{
    title:'色环电阻',desc:'点选色环，识别四环或五环电阻的标称值与容差。',lesson:11,
    fields:[pick('count','色环数量',4,{4:'四环 · 两位有效数字',5:'五环 · 三位有效数字'}),
      ring('a','第 1 位',1,order.slice(1)),ring('b','第 2 位',0,order),ring('c','第 3 位',0,order),
      ring('mul','倍率',2,[11,10,...order]),ring('tol','容差',10,Object.keys(tolerance).map(Number)),
      pick('unit','读数单位',0,['自动','Ω','kΩ','MΩ'])],
    alt:'左起读有效数字和倍率。右侧离得较远的一环表示容差。',
    source:['Vishay · 电阻色码表','https://www.vishay.com/docs/20143/colorcod.pdf'],
    hide:({count})=>count===4?'c':'',
    run({count,a,b,c,mul,tol,unit:unitIndex}){
      const sig=count===4?[a,b]:[a,b,c], digits=Number(sig.join('')),n=multiplier(mul),variation=tolerance[tol];
      const r=digits*n,delta=r*variation/100;
      const print=x=>unitIndex===0?unit(x,'Ω',7):fmt(x/1000**(unitIndex-1),7)+' '+['','Ω','kΩ','MΩ'][unitIndex];
      const x=count===4?[95,141,187,267]:[90,126,162,198,267];
      const codes=[...sig,mul,tol];
      const graph=P('M9 93H352',black,12)+P('M9 93H352','#bec6c1',6)+
        P('M53 86Q53 55 80 55H103L116 61H232L247 55H279Q303 55 303 87V99Q303 131 278 131H247L232 125H116L103 131H80Q53 131 53 100Z',black,3,count===4?'#f9ce93':'#94dcf4')+
        codes.map((ci,j)=>{
          const hi=j===0||j===count-1;
          const lab=j<sig.length?ci:j===sig.length?'×'+(mul>=4&&mul<=9?'10'+['⁴','⁵','⁶','⁷','⁸','⁹'][mul-4]:fmt(n)):'±'+variation+'%';
          return B(x[j]-8,hi?57:63,16,hi?72:60,ringColors[ci],0,'none',0)+
            T(x[j],39,ringNames[ci],black,16)+P(`M${x[j]} 136v11`,black,1.4)+T(x[j],166,lab,black,14);
        }).join('')+P('M66 77H288','#ffffff75',5);
      return {
        graph,
        metrics:[['标称值',print(r)],['下限',print(r-delta)],['上限',print(r+delta)]],
        steps:[`${sig.map(j=>ringNames[j]).join('、')}分别代表 ${sig.join('、')}，组合为 ${digits}。`,
          `${ringNames[mul]}色倍率环表示 ×${fmt(n)}。${digits} × ${fmt(n)} Ω = ${print(r)}。`,
          `${ringNames[tol]}色容差环表示 ±${variation}%，最大偏差为 ${print(delta)}。标称值减去、加上偏差得到两个界限。`],
        note:'适用于普通四环和五环轴向电阻。先认清容差环和读数方向，特殊标识以器件手册为准。'
      };
    }
  },{
    title:'I²C 上拉范围',desc:'同时核对上升时间与灌电流，计算每根总线的上拉电阻范围。',lesson:22,
    fields:[field('v','上拉电源',3.3,vUnits),field('low','低电平上限',.4,vUnits),field('i','灌电流能力',3,iUnits),
      field('c','单线总电容',200,cUnits),field('time','上升时间上限',300,{'ns':1e-9,'µs':1e-6}),field('r','待测上拉电阻',1.5,rUnits)],
    alt:'上升沿越过电源电压的 30% 和 70% 两个时刻，时间差为上升时间。',
    source:['TI · I²C 上拉计算','https://www.ti.com/lit/an/slva689/slva689.pdf'],
    run({v,low,i,c,time,r}){
      if(v<=low)return {error:'上拉电源电压应高于低电平上限，请核对电压值。'};
      const lo=(v-low)/i,hi=time/(.8473*c),a=(v-low)/r,tr=.8473*r*c;
      const fail=lo>hi*(1+1e-13)?'两项要求没有交集。请减小单线电容，或核实能否换用更慢的总线模式。':r<lo*(1-1e-13)?'上拉过强，电流需求超过给定能力。请增大上拉电阻。':r>hi*(1+1e-13)?'上拉过弱，上升时间超出要求。请减小上拉电阻。':'';
      const px=88*Math.min(1,Math.max(.4,2*tr/time));
        const x1=54-px*Math.log(.7),x2=54-px*Math.log(.3),deadline=x1+px*time/(r*c);
      const graph=P('M54 31V158H339')+
        P(repeat(201,j=>`${j?'L':'M'}${54+1.38*j} ${158-118*(1-Math.exp(-1.38*j/px))}`),blue,3.8)+
        [.3,.7].map((pct,j)=>{const x=j?x2:x1,y=158-118*pct;return P(`M54 ${y}H${x}V158`,green,1.8,'none','4 4')+C(x,y,5,yellow)+T(46,y+5,pct*100+'%',green,15,'end')}).join('')+
        P(`M${x1} 166v8m0 -4H${x2}m0 -4v8`,red,2)+T((x1+x2)/2,191,'tr',red,15)+
        (deadline<337?P('M'+deadline+' 40V158',red,1.8,'none','3 4'):'')+T(271,105,seconds(tr),fail?red:green,19)+T(271,128,'30% → 70%',black,14)+T(191,24,deadline<337?'红虚线为上升时间截止点':'上升时间截止点在图外',red,15);
      return {graph,warning:fail,
        metrics:[['电阻下限',ohms(lo)],['电阻上限',ohms(hi)],['上升时间',seconds(tr)]],
        steps:[`灌电流给出下限 Rmin = (上拉电源 − 低电平上限) ÷ 灌电流能力 ≈ ${ohms(lo)}。`,
          `上升时间给出上限 Rmax = 时间上限 ÷ (0.8473 × 电容) ≈ ${ohms(hi)}。`,
          `代入 ${ohms(r)}，低电平上限处需吸收 ${amps(a)}。上升时间 tr ≈ 0.8473 × R × C ≈ ${seconds(tr)}。${fail?'':'两项均在给定范围内。'}`],
        note:'每根线分别计算。使用实际并联后的等效上拉值，需再单独核对容差、总线模式、线电容限制和最弱器件的驱动能力。'
      };
    }
  },{
    title:'LDO 热估算',desc:'估算线性稳压器的热损耗、结温与目标温度余量。',lesson:25,
    fields:[field('u','输入电压',5,vUnits),field('out','输出电压',3.3,vUnits),field('i','负载电流',200,iUnits),
      field('theta','结到环境热阻',100,{'℃/W':1}),field('ta','环境温度',35,{'℃':1},'℃',-273.15),field('limit','结温目标上限',100,{'℃':1},'℃',-273.15)],
    alt:'温度计按目标值归一化，展示稳态估算结温相对于环境温度和目标上限的位置。',
    source:['TI · 线性稳压器热设计','https://www.ti.com/lit/an/slva118a/slva118a.pdf'],
    run({u,out,i,theta,ta,limit}){
      if(out>=u)return {error:'线性稳压器需要输入高于输出。请检查电压并另行核对器件的最小压差。'};
      if(limit<=ta)return {error:'目标温度上限需要高于环境温度，否则没有可用的温升余量。'};
      const loss=(u-out)*i, rise=loss*theta,temp=ta+rise,margin=limit-temp;
      const col=margin>0?green:red, ht=Math.min(125,99*rise/(limit-ta));
      const graph=B(49,20,31,143,cream,15)+C(64.5,163,24,cream)+
        P(`M64.5 162V${151-ht}`,col,15)+C(64.5,163,17,col,'none',0)+
        P('M85 52H134 M85 151H134',black,1.8,'none','4 4')+
        T(146,57,'目标 '+fmt(limit)+' ℃',red,16,'start')+T(146,156,'环境 '+fmt(ta)+' ℃',black,16,'start')+
        B(120,75,222,58,margin>0?mint:'#ffd4c0',8)+T(231,94,'估算结温',black,13)+T(231,124,fmt(temp)+' ℃',black,21);
      return {graph,warning:margin<=0?'已达到或超过目标温度。试着降低负载或压差，也可以调整热阻后比较散热条件。':'',
        metrics:[['稳态结温',fmt(temp)+' ℃'],['热损耗',watts(loss)],['目标余量',fmt(margin)+' ℃']],
        steps:[`输入与输出相差 ${volts(u-out)}，损耗约为 (Vin − Vout) × Iout = ${watts(loss)}。`,
          `温升 ΔT ≈ 损耗 × 热阻 = ${fmt(loss)} W × ${fmt(theta)} ℃/W ≈ ${fmt(rise)} ℃。`,
          `结温 ≈ 环境温度 + 温升 = ${fmt(temp)} ℃。与目标上限相比，余量约为 ${fmt(margin)} ℃。`],
        note:'模型假设稳压正常、负载持续且已达到热平衡，忽略静态电流。热阻取决于封装、板层和铺铜。实际设计还须复核压差、额定电流、保护和实测温度。'
      };
    }
  });
const parseInput=text=>{
    const s=text.trim().replace('−','-');
    return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)?Number(s):NaN;
  };
  const swatchText=(id,i)=>id==='tol'?`±${tolerance[i]}%`:id==='mul'?'×'+(i>3&&i<10?'10'+['⁴','⁵','⁶','⁷','⁸','⁹'][i-4]:String(multiplier(i))):String(i);
  function editor(f){
    const name=`ec-param-${f.id}`;
    if(f.keys)return `<fieldset class="ec-band" data-band="${f.id}">
      <legend>${f.label}<span class="ec-band-label"></span></legend><div class="ec-palette">
      ${f.keys.map(i=>`<button type="button" title="${ringNames[i]} · ${swatchText(f.id,i)}" aria-label="${ringNames[i]} ${swatchText(f.id,i)}" data-color="${i}">
        <span style="background:${ringColors[i]}"></span>${swatchText(f.id,i)}</button>`).join('')}</div></fieldset>`;
    const selectOptions=f.list?Object.entries(f.list):Object.keys(f.units).map(x=>[x,x]);
    const opts=selectOptions.map(([val,t])=>`<option value="${val}">${t}</option>`).join('');
    const unitControl=selectOptions.length>1?`<select aria-label="${f.label}的单位">${opts}</select>`:`<span>${f.start}</span>`;
    return `<div class="ec-param" data-param="${f.id}"><label for="${name}">${f.label}</label><div class="ec-value">`+
      (f.list?`<select id="${name}">${opts}</select>`:
       `<input type="text" autocomplete="off" spellcheck="false" id="${name}" maxlength="36" inputmode="${f.floor===-273.15?'text':'decimal'}">${unitControl}`)+'</div></div>';
  }
  function metrics(data){
    return data.map(([name,value])=>`<div><span>${name}</span><strong>${value}</strong></div>`).join('');
  }
  function mount(el,index){
    const spec=tools[index];
    const root=document.createElement('div');
    root.className='ec-root';
    root.innerHTML=`<div class="ec-toolbar">
      <strong>调整参数</strong><div><button class="ec-compare" type="button">保留对比</button><button class="ec-reset" type="button">恢复示例</button></div>
    </div>
    <div class="ec-layout">
      <div class="ec-board">
        <div class="ec-screen"></div><div class="ec-meters" aria-live="polite" aria-atomic="true"></div>
        <div class="ec-reference" hidden><div class="ec-base-label">上次保留的读数</div><div class="ec-meters"></div></div>
      </div>
      <div class="ec-edit">${spec.fields.map(editor).join('')}</div>
    </div>
    <div class="ec-warning" role="status" hidden></div>
    <div class="ec-explain"></div>`;
    el.replaceChildren(root);
    const find=q=>root.querySelector(q);
    const screen=find('.ec-screen'), output=find('.ec-meters'), notice=find('.ec-warning');
    const explanation=find('.ec-explain'),compare=find('.ec-compare'),reference=find('.ec-reference');
    const values={}, fields=spec.fields.map(f=>{
      const row=find(`[data-param="${f.id}"],[data-band="${f.id}"]`);
      return {f,row,input:row.querySelector('input'),select:row.querySelector('select'),scale:f.start};
    });
    function reset(){
      for(const control of fields){
        const {f,input,select}=control;
        if(input)input.value=f.initial;
        if(select)select.value=f.list?f.initial:f.start;
        control.scale=f.start;
        values[f.id]=f.initial;
      }
      reference.hidden=true;
      compare.textContent='保留对比';
      update();
    }
    function update(){
      let error='';
      for(const {f,row,input,select,scale} of fields){
        if(f.list)values[f.id]=Number(select.value);
        row.hidden=spec.hide?.(values)===f.id;
        if(row.hidden)continue;
        if(f.keys){
          for(const btn of row.querySelectorAll('[data-color]')){
            btn.setAttribute('aria-pressed',String(+btn.dataset.color===values[f.id]));
          }
          row.querySelector('.ec-band-label').textContent=ringNames[values[f.id]]+' · '+swatchText(f.id,values[f.id]);
        }
        if(input){
          const x=parseInput(input.value)*f.units[scale];
          const limit=f.floor===-273.15?'高于 −273.15 ℃ 的温度':f.floor===0?'正数':'非负数';
          const valid=Number.isFinite(x)&&(f.floor==='include-zero'?x>=0:x>f.floor)&&Math.abs(x)<=1e12&&(x===0||Math.abs(x)>=1e-15);
          input.setAttribute('aria-invalid',String(!valid));
          if(!valid&&!error)error=`请为「${f.label}」输入${limit}，并核对数量级和单位。`;
          values[f.id]=x;
        }
      }
      const data=error?{error}:spec.run(values);
      const warning=data.error||data.warning;
      notice.hidden=!warning;
      notice.textContent=warning||'';
      compare.disabled=Boolean(reference.hidden&&data.error);
      output.hidden=Boolean(data.error);
      explanation.hidden=Boolean(data.error);
      if(data.error){
        screen.innerHTML='<div class="ec-empty">请检查输入参数</div>';
        output.replaceChildren();
        explanation.replaceChildren();
        return;
      }
      screen.innerHTML=`<svg viewBox="0 0 360 204" role="img" aria-label="${spec.alt}" stroke-linejoin="round" stroke-linecap="round">${data.graph}</svg>`;
      output.innerHTML=metrics(data.metrics);
      explanation.innerHTML=`<h3>计算过程</h3><ol>${data.steps.map(s=>`<li>${s}</li>`).join('')}</ol>
        <p>${data.note}${spec.source?` <a href="${spec.source[1]}" target="_blank" rel="noopener noreferrer">${spec.source[0]} ↗</a>`:''}</p>`;
    }
    for(const control of fields){
      const {f,row,input,select}=control;
      if(input)input.addEventListener('input',update);
      if(select)select.addEventListener('change',()=>{
        if(input){
          const v=parseInput(input.value);
          if(Number.isFinite(v))input.value=fmt(v*f.units[control.scale]/f.units[select.value],13);
          control.scale=select.value;
        }
        update();
      });
      if(f.keys)row.addEventListener('click',e=>{
        const btn=e.target.closest('[data-color]');
        if(!btn)return;
        values[f.id]=Number(btn.dataset.color);
        update();
      });
    }
    compare.addEventListener('click',()=>{
      if(reference.hidden)reference.querySelector('.ec-meters').innerHTML=output.innerHTML;
      reference.hidden=!reference.hidden;
      compare.textContent=reference.hidden?'保留对比':'清除对比';
      compare.disabled=reference.hidden&&output.hidden;
    });
    find('.ec-reset').addEventListener('click',reset);
    reset();
  }
  window.Engineering={items:tools.map(({title,desc,lesson})=>({title,desc,lesson})),mount};
})();
