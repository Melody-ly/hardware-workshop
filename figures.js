;(function courseFigures(){
  'use strict';
  const figures=[];
  function add(caption, body) {
    figures.push([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 140" role="img" aria-label="${caption}" font-family="inherit" font-weight="700" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`,caption]);
  }
  const ink='#252620',paper='#fffef6',yellow='#ffdb6e',peach='#ffb37c',mint='#9ee7c7',sky='#aed5fb';
  const red='#b63e1b',blue='#215e98',green='#106a4e',orange='#ef6b2b',taupe='#807664';
  const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const group=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`;
  const t=(x,y,s,color=ink,size=15,align='middle')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${align}">${s}</text>`;
  const path=(d,color=ink,w=2.6,fill='none',dash='')=>`<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
  const guide=(d,color=taupe)=>path(d,color,1.6,'none','4 4');
  const rect=(x,y,w,h,fill=paper,r=6,color=ink,sw=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" stroke="${color}" stroke-width="${sw}"/>`;
  const dot=(x,y,r=4,fill=ink,stroke=ink,sw=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const arrow=(x,y,u,v,color=ink,w=2.6)=>{
    const a=Math.atan2(v-y,u-x);
    return path(`M${x} ${y}L${u} ${v}`,color,w)+`<g transform="translate(${u},${v}) rotate(${a*180/Math.PI})">${path('M-8 -4L0 0L-8 4Z',color,1.2,color)}</g>`;
  };
  const ground=(x,y)=>group(x,y,path('M0 -7V0M-13 0H13M-8 5H8M-3 10H3',ink,2.3));
  const block=(x,y,w,h,a,b,fill=paper)=>rect(x,y,w,h,fill,7)+t(x+w/2,y+h/2+(b?-6:5),a)+
    (b?t(x+w/2,y+h/2+16,b,ink,14):'');
  const rH=(x,y,w=62,fill=yellow)=>rect(x,y-9,w,18,fill,2,ink,2.5);
  const rV=(x,y,h=25,fill=yellow)=>rect(x-9,y,18,h,fill,2,ink,2.5);
  const diode=(x,y,led=false)=>group(x,y,path('M-12 -13L12 0L-12 13ZM12 -13V13',ink,2.6,led?'#ff7657':mint)+
    (led?arrow(0,-14,13,-27,red,2)+arrow(12,-14,25,-27,red,2):''));
  const curve=(x,y,w,h,fn,color=blue,sw=3)=>path(each(241,i=>`${i?'L':'M'}${(x+w*i/240).toFixed(1)} ${(y-h*fn(i/240)).toFixed(1)} `),color,sw);
  const chart=()=>path('M62 18V108H465',ink,2.4);
  const pairRows=(headers,rows)=>headers.map((header,i)=>t(85+i*165,21,header,ink,14)).join('')+
    rows.map((row,j)=>row.map((s,i)=>block(19+i*165,32+53*j,132,38,s,'',i===2?(j?mint:peach):paper)+
      (i<2?arrow(158+i*165,51+53*j,176+i*165,51+53*j):'')).join('')).join('');

  // Fundamental circuits.
  add('从电源正极出发，经过闭合开关、电阻和正向 LED，再回到负极。',
    path('M61 67V46H437V111H61V84')+path('M43 67H79M51 84H71',ink,4)+
    t(29,69,'+',red,17)+t(29,93,'−',blue,17)+t(62,27,'电源')+
    path('M120 46H175',green,5)+dot(120,46,5,paper)+dot(175,46,5,paper)+t(148,27,'开关')+
    rH(218,46,70)+t(253,27,'限流电阻')+diode(365,46,true)+t(339,69,'A',red)+t(390,69,'K',blue)+
    t(365,91,'LED')+arrow(285,111,193,111,green,4)+t(239,95,'约定电流',green));
  add('以电源负极为 0 V，电阻分到 3 V，LED 分到 2 V，两次压降相加恰好为 5 V。',
    guide('M28 110H477')+path('M31 31H164V78H332V110H468',blue,3.5)+
    dot(61,31,5,peach)+dot(246,78,5,yellow)+dot(427,110,5,mint)+
    t(86,20,'A · 5 V',blue)+t(246,65,'B · 2 V',blue)+t(427,96,'GND · 0 V',green)+
    arrow(147,38,147,73,orange)+t(85,61,'电阻降 3 V',red)+
    arrow(313,84,313,107,orange)+t(244,102,'LED 降 2 V',red)+t(69,130,'参考电位',taupe,14));
  add('同样分担 3 V，阻值越大，流过 LED 的电流越小。',
    pairRows(['电阻压降','限流电阻','预计电流'],[['5 V − 2 V','270 Ω','11.1 mA'],['5 V − 2 V','330 Ω','9.1 mA']]));
  function divide(load) {
    return path('M92 18V115M80 18H104M92 66H184')+rV(92,29)+rV(92,78,25,sky)+
      dot(92,66)+t(64,23,'3 V',ink,14)+t(49,47,'10 kΩ')+t(49,96,'10 kΩ')+
      t(177,24,load?'接入负载':'空载',ink,14)+t(146,55,load?'1 V':'1.5 V',blue,16)+
      ground(92,116)+(load?path('M184 66V110H92')+rV(184,78,25,mint)+t(203,96,'10 kΩ',green,14,'start'):dot(184,66,4,paper));
  }
  add('再并上一只 10 kΩ 电阻后，下臂等效阻值减半，输出从 1.5 V 降至 1 V。',
    group(8,0,divide(false))+guide('M245 13V127')+group(248,0,divide(true)));
  add('电源每秒输出的能量由电阻和 LED 分担，按两段长度可比较功率。',
    t(250,25,'电源输出  5 V × 10 mA = 50 mW')+
    rect(40,43,252,48,peach,1)+rect(292,43,168,48,mint,1)+
    t(166,73,'电阻 · 30 mW')+t(376,73,'LED · 20 mW')+
    t(166,119,'3 V × 10 mA',red)+t(376,119,'2 V × 10 mA',green));
  add('测电压时跨在元件两端，测电流时断电断开支路后再把表串进去。',
    t(125,24,'测电压 · 并联',blue)+path('M23 100H227M57 100V57H193V100')+
    rH(93,100,64)+dot(57,100)+dot(193,100)+dot(125,57,19,sky)+t(125,63,'V',ink,18)+
    guide('M250 14V126')+t(372,24,'测电流 · 串联',green)+path('M273 76H477')+
    dot(327,76,19,mint)+t(327,82,'A',ink,18)+rH(382,76,61)+
    arrow(375,111,421,111,green)+t(337,116,'电流',green));
  // Components.
  add('充电经过一个时间常数，电容电压达到最终变化量的约 63.2%。',
    chart()+guide('M62 23H465')+guide('M62 54.27H142V108',green)+
    curve(62,108,400,85,x=>1-Math.exp(-5*x))+dot(142,54.27,5,yellow)+
    t(37,28,'5 V')+t(31,59,'3.16',green)+t(62,130,'0')+t(142,130,'0.1 s',green)+
    t(449,130,'0.5 s')+t(258,75,'τ = 100 ms',green,16)+t(329,99,'10 kΩ × 10 μF'));
  add('理想电感两端电压恒定时，电流沿直线变化，本例在 100 μs 内增加了 0.2 A。',
    chart()+guide('M62 25H449V108M62 81H449')+
    path('M62 81L449 25',blue,3.5)+dot(62,81,5,yellow)+dot(449,25,5,mint)+
    arrow(417,79,417,37,green)+t(34,29,'0.3 A')+t(34,86,'0.1 A')+
    t(62,130,'0')+t(445,130,'100 μs')+t(154,46,'2 V / 1 mH',blue)+t(343,74,'+0.2 A',green));
  add('串联二极管可阻断反向电流，正向导通的压降也会压缩后级的供电余量。',
    path('M110 62H355')+block(23,32,91,60,'输入','5.00 V',yellow)+diode(213,62)+
    t(213,30,'压降 0.35 V',red)+t(183,89,'A')+t(243,89,'K')+
    block(348,32,126,60,'板端供电','4.65 V',peach)+arrow(275,62,323,62,green,3)+
    t(250,123,'低于板端最低要求 4.75 V',red));
  add('NPN 管作低端开关，基极电流控制从负载流向地的集电极电流。',
    block(16,50,86,47,'3.3 V','',sky)+path('M102 73H248M248 52V95M248 66L288 43V14M248 82L288 105V119')+
    rH(137,73,61)+t(168,50,'1.25 kΩ')+arrow(129,102,199,102,blue)+t(164,124,'2 mA',blue)+
    t(232,61,'B')+t(268,36,'C')+t(267,119,'E')+arrow(265,92,285,103)+ground(288,119)+
    rV(288,18,20,mint)+path('M276 13H300')+t(332,32,'负载')+arrow(319,47,319,84,green)+
    t(359,73,'20 mA',green)+t(417,121,'NPN 开关'));
  add('源极接地时，栅源电压等于栅极对地电压，要按这个电压核对导通电阻。',
    block(16,45,109,56,'驱动高电平','3.0 V',yellow)+path('M125 73H192M249 48V12M236 12H262M249 100V120')+
    rV(249,18,21,mint)+t(292,34,'负载')+rect(192,48,115,52,sky)+
    t(206,79,'G')+t(249,64,'D',ink,13)+t(249,97,'S',ink,13)+t(250,81,'NMOS',ink,14)+ground(249,120)+
    t(279,122,'0 V',ink,14,'start')+block(335,43,147,63,'VGS = 3.0 V','0.5 A 流过沟道',mint));
  add('电源最高、灯压降最低、电阻取最小值时，才能看出 330 Ω 方案会超出 10 mA 限制。',
    pairRows(['标称值与容差','最小阻值','最大电流'],[['330 Ω ±5%','313.5 Ω','11.16 mA'],['390 Ω ±5%','370.5 Ω','9.45 mA']]));

  // Analog signal path.
  add('输出经 40 kΩ 与 10 kΩ 分压后送回反相端，在线性负反馈下，两输入端电压近似相等。',
    path('M45 37H214M210 72H145V106H367V55H300M367 55H457M145 106H45V118')+
    path('M210 12V96L300 54Z',ink,2.7,sky)+t(226,43,'+',ink,20)+t(226,78,'−',ink,20)+
    dot(45,37,5,paper)+dot(457,55,5,paper)+dot(145,106)+dot(367,55)+ground(45,118)+
    rH(70,106,47,yellow)+rH(237,106,65,mint)+
    t(87,21,'输入 0.2 V',blue)+t(403,37,'输出 1 V',green)+t(92,85,'Rg 10 kΩ')+
    t(269,134,'Rf 40 kΩ')+t(170,57,'0.2 V',blue,14));
  add('图中波形越过上下限，波峰和波谷都被削平。只有波峰超过上限时，仅顶部被削平。',
    rect(53,46,408,48,'#dcf7e9',0,'none',0)+guide('M53 46H461M53 94H461',green)+
    curve(53,70,408,48,x=>Math.sin(4*Math.PI*x),taupe,2.3)+
    curve(53,70,408,48,x=>Math.min(.5,Math.max(-.5,Math.sin(4*Math.PI*x))),red,3.6)+
    t(30,51,'上限',green,14)+t(30,99,'下限',green,14)+t(389,24,'理想输出',taupe,14)+
    t(121,126,'削顶后的输出',red,14));
  add('电阻串在信号路径上，电容接到参考地，从电容两端取出的电压会更平滑。',
    path('M33 50H238M179 50V78M179 89V115')+path('M160 78H198M160 89H198',ink,3.4)+
    dot(33,50,4,paper)+dot(238,50,4,paper)+dot(179,50)+rH(80,50,55)+ground(179,115)+
    t(33,32,'输入')+t(107,32,'1 kΩ')+t(238,32,'输出')+t(125,90,'1 μF')+
    guide('M276 14V126')+curve(300,43,176,15,x=>Math.sin(2*Math.PI*x)+.38*Math.sin(24*Math.PI*x),orange,2.3)+
    curve(300,99,176,15,x=>.92*Math.sin(2*Math.PI*x-.4)+.075*Math.sin(24*Math.PI*x-1.37),green,2.8));
  add('本例用负温度系数热敏电阻作下臂，升温后阻值减小，分压和放大后的电压都降低。',
    pairRows(['下臂 NTC','分压点','两倍放大后'],[['10 kΩ','1.5 V','3.0 V'],['5 kΩ','1.0 V','2.0 V']]));
  const cosine=x=>Math.cos(2*Math.PI*x);
  add('每秒采样 1000 次时，700 Hz 和 300 Hz 的这两条余弦波在所有采样点上完全重合。',
    path('M38 73H462',taupe,1.4)+
    curve(40,73,420,31,x=>cosine(7*x),orange,2.5)+curve(40,73,420,31,x=>cosine(3*x),blue,2.5)+
    each(11,i=>dot(40+42*i,73-31*cosine(.3*i),4,paper))+
    t(88,21,'700 Hz',red)+t(248,21,'300 Hz',blue)+t(394,21,'圆点为采样值')+
    t(40,131,'0 ms')+t(250,131,'5 ms')+t(456,131,'10 ms'));
  function target(x,y,points,text) {
    return group(x,y,dot(0,0,43,paper,ink,2)+dot(0,0,28,'#fae9af',ink,1.5)+dot(0,0,12,peach,ink,1.5)+
      path('M-48 0H48M0 -48V48',taupe,1)+
      points.map(([a,b])=>dot(a,b,3.7,blue,paper,1)).join('')+t(0,71,text));
  }
  add('靶心代表真值。点群整体偏离提示系统误差，点群分散提示随机波动。',
    target(86,58,[[16,-20],[23,-13],[15,-9],[22,-23],[28,-15]],'整体偏移')+
    target(250,58,[[-21,19],[-12,-25],[24,-18],[18,24],[-5,0]],'随机波动')+
    target(414,58,[[-5,-5],[4,-7],[2,6],[-7,4],[9,1]],'接近真值'));
  // Digital logic and bus timing.
  add('低电平裕量看 0.3 V 与 0.8 V 的差，高电平裕量看 2.2 V 与 2.8 V 的差。',
    rect(40,52,102,34,sky,0)+rect(142,52,178,34,'#e9e4d8',0)+rect(320,52,140,34,mint,0)+
    t(91,75,'接收低')+t(231,75,'不保证识别')+t(390,75,'接收高')+
    guide('M78 39V59M78 80V98M396 39V59M396 80V98',red)+t(78,28,'输出 ≤ 0.3 V',red)+t(396,28,'输出 ≥ 2.8 V',red)+
    t(142,114,'0.8 V',blue)+t(320,114,'2.2 V',green)+t(40,114,'0 V')+t(456,114,'3.3 V'));
  add('以蓝色上升沿为采样点，数据在建立区间和保持区间内都应稳定。',
    rect(174,29,112,95,'#ffe4aa',0,'none',0)+rect(286,29,75,95,'#c8f0dd',0,'none',0)+
    t(230,21,'建立时间')+t(324,21,'保持时间')+t(44,55,'时钟')+t(44,106,'数据')+
    path('M83 62H286V36H462',blue,3.3)+guide('M286 27V86M286 116V128',blue)+
    path('M83 115H146L162 88H375L390 115H462M83 88H146L162 115H375L390 88H462',ink,2.6)+
    t(273,107,'数据稳定',green,14));
  add('MCU 需要供电、复位和时钟配合。调试接口与状态灯要分配到合适的引脚。',
    path('M140 28H204M140 70H204M140 112H204M294 28H359M294 70H359M294 112H359')+
    each(3,n=>block(20,12+n*42,120,32,['电源与去耦','复位电路','启动配置'][n],'',[yellow,sky,mint][n])+
      block(359,12+n*42,121,32,['时钟源','SWD 调试','状态指示'][n],'',[yellow,sky,mint][n]))+
    rect(188,17,125,106,ink,8)+dot(203,32,4,paper)+
    t(250,69,'MCU',paper,22)+t(250,93,'单片机',paper));

  add('普通 UART 以低电平起始，发送 8 位数据后回到高电平停止。图中 0x55 从最低位开始发送。',
    rect(50,26,40,79,'#ffddb7',0,'none',0)+rect(410,26,40,79,'#c2efda',0,'none',0)+
    each(11,i=>guide(`M${50+40*i} 27V104`))+
    path('M18 45H50'+each(5,()=>`v39h40v-39h40`)+'H482',blue,3.4)+
    t(70,18,'起始',red,14)+t(250,18,'8 位数据 · 低位在前')+t(430,18,'停止',green,14)+
    each(10,i=>t(70+i*40,126,String(i%2),ink,16)));
  add('I²C 每传输 8 位就有第 9 个时钟。图中接收方在该拍拉低 SDA，表示应答。',
    rect(419,8,49,119,'#c7f2dd',0,'none',0)+
    t(40,59,'SCL',blue)+t(40,108,'SDA',green)+
    path('M75 66'+each(9,()=>`h10v-28h22v28h10`),blue,2.9)+
    path('M75 88H117V115H159V88H243V115H327V88H411V115H453',green,3)+
    each(9,i=>t(96+i*42,24,i===8?'ACK':`${i+1}`,i===8?green:ink,14))+
    dot(432,115,5,yellow)+guide('M411 8V130'));
  add('SPI 模式 0 在时钟上升沿采样。图中只演示 6 位传输，正文读标识的例子需要 24 个时钟。',
    t(42,25,'CS')+t(42,72,'SCK',blue)+t(42,120,'MOSI',green)+
    path('M83 13H103V33H449V13H474')+
    path('M83 77H106'+each(6,()=>`h24v-24h28v24`)+'H474',blue,3)+
    path('M83 125H106V100H158V125H210V100H314V125H366V100H452V125H474',green,3)+
    each(6,i=>guide(`M${130+52*i} 41V130`,orange)+dot(130+52*i,[100,125,100,100,125,100][i],4.5,yellow)));
  // PCB design.
  add('先把会同时发生的峰值电流相加，再给 50 mA 的结果预留 30% 余量。',
    rect(40,51,234,36,sky,0)+rect(274,51,78,36,mint,0)+rect(352,51,13,36,yellow,0)+rect(365,51,97.5,36,peach,0)+
    t(157,74,'MCU  36 mA')+t(313,74,'12 mA')+t(414,74,'15 mA')+
    t(303,27,'外设')+t(362,27,'灯 2 mA',ink,14)+path('M358 33V46',ink,1.7)+
    path('M40 97V103H365V97')+t(202,125,'峰值合计 50 mA')+t(414,115,'预留 30%',red));
  add('相同的 0.66 W 输出功率下，示例中效率为 90% 的 Buck 损耗较小，仍需考虑噪声和成本。',
    t(218,23,'输出功率',green)+t(410,23,'器件损耗',red)+
    t(53,60,'LDO')+t(53,111,'Buck')+
    rect(102,37,237.6,35,mint,1)+rect(339.6,37,122.4,35,peach,1)+
    t(220,60,'0.66 W')+t(401,60,'0.34 W')+
    rect(102,88,237.6,35,mint,1)+rect(339.6,88,26.4,35,peach,1)+
    t(419,111,'≈ 0.073 W',red));
  function pads(x,step) {
    return group(x,0,rect(-53,38,106,68,'#434d48',4)+
      each(4,i=>rect(-75,33+i*step+1.5*(22-step),32,10,i?yellow:peach,2)+
        rect(43,33+i*step+1.5*(22-step),32,10,yellow,2))+
      dot(-30,54,5,paper)+t(0,79,'IC',paper,18));
  }
  add('同为 8 脚封装，脚距和焊盘位置也可能完全不同。圆点指示 1 脚方向。',
    pads(124,22)+pads(375,12)+guide('M250 14V126')+
    t(124,20,'1.27 mm 脚距')+t(375,20,'0.65 mm 脚距')+t(124,130,'较宽间距')+t(375,130,'较窄间距'));
  add('长度与铜厚相同时，铜线宽度翻倍，直流电阻和固定电流下的压降都约减半。',
    rect(22,14,270,112,'#9ee0bb',8)+
    each(2,i=>group(0,i*53,rect(57,36-i*4,200,8+8*i,'#faad57',0)+
      dot(52,40,13,yellow)+dot(52,40,5,paper)+dot(262,40,13,yellow)+dot(262,40,5,paper)))+
    t(388,34,'0.25 mm 宽')+t(388,55,'80 mΩ · 40 mV',red)+
    t(388,89,'0.50 mm 宽')+t(388,111,'40 mΩ · 20 mV',green));
  function plane(split) {
    return rect(0,0,217,90,'#bddfc8',5)+
      (split?rect(99,0,19,53,paper,0,'#52795e',1.6):'')+
      arrow(22,29,192,29,red,4)+
      path(split?'M192 40H138L129 68H87L77 40H30':'M192 40H30',blue,3.6)+
      arrow(48,40,22,40,blue,3.6)+t(108,116,split?'跨缝 · 回流绕行':'连续参考面',split?red:green);
  }
  add('红线是信号走线，蓝线是参考面上的回流路径示意。跨缝会迫使回流绕路，扩大环路。',
    group(20,14,plane(false))+group(263,14,plane(true)));
  add('每次改板后重新检查和导出，再独立打开制造文件，确认铜层、钻孔、坐标与版本匹配。',
    each(4,i=>block(11+i*125,21,101,62,['更新铺铜','运行检查','导出整套','独立回读'][i],
      ['同步设计','ERC / DRC','制造文件','核对版本'][i],[yellow,sky,peach,mint][i])+
      (i!==3?arrow(116+125*i,52,130+125*i,52):''))+
    path('M437 84V112H351M149 112H61')+arrow(61,112,61,86)+t(250,117,'发现问题就回到设计端',red));
  // Engineering validation.
  add('三个输入电压分别搭配两种负载，共有六组工况。每格都要留下传感器供电读数。',
    each(3,i=>t(177+119*i,24,['4.75 V','5.00 V','5.25 V'][i])+
      each(2,j=>block(124+119*i,36+49*j,106,38,`测试 ${j*3+i+1}`,'',j?mint:sky)))+
    t(69,61,'负载 A')+t(69,110,'负载 B'));
  add('TMP117 高字节在前，先合成 16 位有符号整数，再除以 128 得到摄氏温度。',
    pairRows(['寄存器字节','有符号数','温度读数'],[['0C  80','3200','25 °C'],['FE  00','−512','−4 °C']]));
  add('按最大压差 1.665 V 验算，910 Ω 方案把电流上界降到了 2 mA 以内。',
    pairRows(['标称值与容差','最小阻值','LED 电流上界'],[['680 Ω ±5%','646 Ω','2.58 mA'],['910 Ω ±5%','864.5 Ω','1.93 mA']]));
  add('稳压输出与 MCU 供电正常，传感器端却为 0 V。断电后优先检查分支上的 0 Ω 跳线位置。',
    block(13,42,82,50,'输入','5.01 V',yellow)+path('M95 67H239V35H369M239 67V106H277M333 106H369')+
    block(114,42,90,50,'稳压器','3.30 V',mint)+dot(239,67)+
    block(369,11,115,50,'MCU','正常',mint)+block(369,81,115,50,'传感器','0 V',peach)+
    dot(277,106,5,paper)+dot(333,106,5,paper)+guide('M285 106H325',red)+
    t(305,85,'0 Ω 缺件',red)+t(305,131,'断路',red));
  add('示波器捕捉到电源一度跌至 3.02 V，低于项目规定的 3.135 V 下限。',
    path('M77 14V116H475',ink,2.2)+guide('M77 26H475')+guide('M77 75.5H475',red)+
    path('M78 26H179L201 110Q224 91 236 55T292 29Q310 31 331 26H473',blue,3.4)+
    dot(201,110,5,peach)+t(39,31,'3.30 V')+t(39,80,'3.135 V',red,14)+t(39,114,'3.02 V',blue,14)+
    t(396,66,'瞬态下限',red)+t(202,133,'最低点',blue)+t(438,134,'时间'));
  add('先去掉缺失和错误样本，再除以计划总数。3595 条有效记录仍未达到 99.9% 的门槛。',
    each(3,i=>block(15+i*175,14,120,57,['计划采集','唯一序号','有效样本'][i],['3600 条','3598 条','3595 条'][i],[sky,yellow,mint][i])+
      (i<2?arrow(142+175*i,43,183+175*i,43):''))+
    t(162,94,'缺失 2 条',red)+t(337,94,'错误 3 条',red)+
    t(250,126,'有效率 99.86%  ＜  99.9%',red,17));
  window.Figures=figures;
})();