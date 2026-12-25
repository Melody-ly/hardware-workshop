(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
  const number = value => /^[−+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim())
    ? Number(value.trim().replace('−','-')) : NaN;
  const stages = ['电源与器件', '通信联调', '验收判定', '实物记录'];
  const field = (id,label,unit,test,tip,options) => ({id,label,unit,test,tip,options});
  const choice = (id,label,options,correct,tip) => field(id,label,'', v => v === correct,tip,options);
  const approx = (value,tolerance = 0.00001) => v => Math.abs(number(v) - value) <= tolerance;
  const led = v => {
    const r = number(v);
    return [(3.135-2.2-0.2)*1000/(r*1.05), (3.465-1.8)*1000/(r*0.95)];
  };
  const bus = v => {
    const r = number(v);
    return [(3.465-0.4)/(0.95*r), 0.8473*1.05*r*100];
  };
  const groups = [
    [
      {
        title:'选稳压器', text:'板端输入 5 V ±5%，稳压后要求 3.3 V ±5%。MCU、外设和指示灯同时工作，峰值分别按 36、12、2 mA 计。额定电流在合计值上留 30% 余量。以下为教学候选件，假设其他参数均满足。',
        hint:'输入最低 4.75 V，输出最高 3.465 V。用两者的差值和最大压差比较。',
        fields:[
          field('peak','最低额定电流','mA',approx(65),'先把三路电流相加，再乘 1.30。这里要填最低要求，和器件实际额定值分开。'),
          choice('ldo','选择一款满足电流和压差要求的 LDO',{
            a:'A · 60 mA，最大压差 0.18 V', b:'B · 150 mA，最大压差 0.30 V', c:'C · 300 mA，最大压差 1.40 V'
          }, 'b', v=>v==='a'?'A 的额定电流虽然超过峰值，却没有留够余量。':'最小可用压差为 4.75 − 3.465 = 1.285 V。C 的压差要求更高。')
        ]
      },
      {
        title:'给状态灯限流', text:'电源经电阻和 LED 接 GPIO，输出低电平点亮。LED 压降 1.8～2.2 V，GPIO 低电平 0～0.2 V。用 ±5% 电阻，保证最暗时至少 0.65 mA、最亮时不超过 2 mA。',
        hint:'最小电流用 (3.135 − 2.2 − 0.2) ÷ (1.05 × R)，最大电流用 (3.465 − 1.8) ÷ (0.95 × R)。欧姆和伏特算出的电流单位是安培。',
        fields:[
          field('led','限流电阻标称值','Ω',v=>number(v)>0 && led(v)[0]>=0.65 && led(v)[1]<=2,
            v=>led(v)[1]>2?'最亮时超过 2 mA。增大电阻，再按最小实际阻值校验。':'最暗时不足 0.65 mA。减小电阻，再按最大实际阻值校验。')
        ],
        preview: v => '电流范围约 ' + led(v).map(a=>a.toFixed(3)).join(' ～ ') + ' mA'
      },
      {
        title:'给两根总线选上拉', text:'SDA 与 SCL 各用一个相同的 ±5% 电阻上拉到 3.3 V 电源。每根线总电容 100 pF，无其他上拉。低电平按 0.4 V 核算，所需吸收电流不超过 3 mA。100 kHz 标准模式允许上升时间最长 1000 ns。',
        hint:'电源取最高 3.465 V、阻值取下限时校验吸收电流。阻值取上限时计算上升时间，0.8473 × R(kΩ) × C(pF) 的结果为 ns。',
        fields:[
          field('pull','每根线的上拉电阻','kΩ',v=>number(v)>0 && bus(v)[0]<=3 && bus(v)[1]<=1000,
            v=>bus(v)[0]>3?'电阻太小，拉低时需要的电流超过保证值。':'电阻太大，给线路电容充电需要的时间超过上限。')
        ],
        preview: v => '吸收电流约 ' + bus(v)[0].toFixed(3) + ' mA　上升时间约 ' + bus(v)[1].toFixed(1) + ' ns'
      }
    ],
    [
      {
        title:'地址阶段没有应答', text:'TMP117 的 ADD0 已接地，供电正常，总线空闲为高。你准备写入温度寄存器指针 0x00，分析仪显示的原始首字节却是 0x48。驱动函数直接发送传入的完整首字节。',
        trace:'START   →   0x48   →   NACK   →   STOP',
        hint:'ADD0 接地时，7 位地址为 0x48。原始首字节需要把地址左移一位，再填入读写位。写为 0，读为 1。',
        fields:[
          field('address','改正后的写地址字节','HEX',v=>/^(?:0x)?90$/i.test(v.trim()),'把 7 位地址和 1 位写标志合并。这里填十六进制字节，例如 0x12。')
        ]
      },
      {
        title:'日志里冒出 511 ℃', text:'向固件回放一组模拟低温数据，高字节 0xFF，低字节 0x80。合并后的无符号值为 65408，程序直接除以 128 输出了 511 ℃。找出错误，重新换算。',
        trace:'RX   FF 80       LOG   511.00 °C',
        hint:'TMP117 使用 16 位补码。合成值达到 32768 时先减 65536，得到有符号数，再除以 128。',
        fields:[
          field('temp','正确的回放温度','℃',approx(-1),'这组数据最高位为 1。先完成符号转换，再按每度 128 个计数换算。')
        ]
      },
      {
        title:'串口终端全是乱码', text:'电脑使用兼容的 3.3 V 转串口模块，双方共地。固件设置为 8N1，重复发送 0x55。测得相邻边沿间隔约 104 μs，终端目前设为 115200 波特。每条日志含换行共 24 字节。',
        hint:'位宽的倒数接近实际波特率。8N1 每字节含 1 位起始、8 位数据、1 位停止。按所选标准速率计算连续发送时间。',
        fields:[
          choice('uart','选择匹配的终端速率',{a:'4800 波特', b:'115200 波特', c:'9600 波特'},'c','每秒有 100 万微秒。用 1000000 ÷ 104 找最接近的档位。'),
          field('time','无帧间空隙时，一条日志需要','ms',approx(25,0.1),'24 字节包含 240 个位时间。用总位数除以正确的波特率，再将秒换成毫秒。')
        ]
      }
    ],
    [
      {
        title:'首板没有启动', text:'隔离低压直流电源设为 5 V，首板持续触发限流，输出跌到 1.1 V。你没有足够证据区分启动浪涌、焊桥或限流设置错误。',
        fields:[
          choice('power','你会先做什么？',{
            a:'关闭输出，断开其他电源并确认放电，检查极性、焊接和限流预算',
            b:'先把限流提高到电源最大值，再观察是否启动',
            c:'保持供电，用万用表电阻挡定位低阻支路'
          },'a','先关断电源。带电测电阻会产生错误结果或损坏仪器，盲目提高限流可能扩大故障。')
        ]
      },
      {
        title:'指示灯亮起时偶发掉线', text:'更正装配后，万用表读数 3.30 V。项目要求瞬态也在 3.135～3.465 V 内。长地线探头捕捉到一次 3.02 V 的下冲。已确认隔离低压板的 GND 可与台式示波器保护地共地。',
        fields:[
          choice('scope','现在如何作出判断？',{
            a:'万用表读数正常，直接签字通过',
            b:'用短接地弹簧接附近 GND，在传感器电源脚设下降沿单次触发复测',
            c:'让示波器地夹改接 3.3 V，再去量板上 GND'
          },'b','先排除长地线带来的测量误差，再核对跌落与掉线的时间关系。地夹通常连接保护地，只能接确认可共地的 GND。')
        ]
      },
      {
        title:'一小时日志能否交付', text:'计划记录 3600 个样本，收到 3598 个不同序号，其中 3 条为错误状态。要求有效样本率至少 99.9%。',
        trace:'PLAN  3600     UNIQUE  3598     ERR  3',
        hint:'有效数量为不同序号数减去其中的错误帧。分母用计划数量。比较时保留未舍入的比率。',
        fields:[
          field('rate','有效样本率，保留两位小数','%',approx(99.86,0.001),'先剔除 3 条错误状态，再用有效数除以 3600，乘 100 并保留两位小数。'),
          choice('release','给出验收结论',{
            a:'收到的序号足够多，可以按 99.9% 通过',
            b:'把错误状态帧也算成有效温度，再次提交',
            c:'暂不通过，保留日志和版本，定位异常后按同条件回归'
          },'c','有效温度数量应达到计划值的 99.9%。不要将百分比提前舍入到一位小数。')
        ]
      }
    ]
  ];
  const evidence = [
    ['设计与制板','记录原理图、PCB 和 BOM 的版本，列出 ERC、DRC 和封装方向的复核结果。'],
    ['装配与首次上电','记录断电检查结果、启动限流值、板端输入及芯片供电的实测值。'],
    ['总线与数据','记录测点、仪器设置、I²C 上升时间、应答和 UART 原始日志。'],
    ['温度与可靠性','记录参考仪器、摆放方式、温差、样本数、故障恢复和仍未通过的项目。']
  ];
  const decisions = {pending:'未验证',ok:'实测通过',fail:'需整改'};
  const all = groups.flatMap(g=>g.flatMap(c=>c.fields));
  const known = new Set([...all.map(f=>f.id),'version',...evidence.flatMap((_,i)=>['ev'+i,'note'+i])]);
  const explain = (f,v) => {
    if (!v.trim()) return f.options?'请选择一项。':'请填写数值。';
    if (!f.options && f.id!=='address' && !Number.isFinite(number(v))) return '请填写有效数字，单位已标出。';
    if ((f.id==='led'||f.id==='pull') && number(v)<=0) return '阻值必须大于零。';
    if (f.test(v)) return '';
    return typeof f.tip==='function'?f.tip(v):f.tip;
  };
  window.mountProject = function mountProject(el, api) {
    const original = api.draft && typeof api.draft==='object'?api.draft:{};
    const values = Object.create(null);
    for (const id of known) values[id] = typeof original[id]==='string'?original[id].slice(0,1200):'';
    const val = id => values[id]||'';
    let tab = [0,1,2,3].includes(original.page)?original.page:0;
    const reviewed = [0,1,2].map(i=>original.checks?.[i]===true);
    let passed = Boolean(api.passed);
    const persist = () => api.save({...values,page:tab,checks:reviewed.slice()});
    const valid = i=>reviewed[i] && groups[i].every(c=>c.fields.every(f=>!explain(f,val(f.id))));
    const score = ()=>groups.filter((_,i)=>valid(i)).length;
    const evidenceStatus = i=> {
      const code=val('ev'+i);
      if (!['ok','fail'].includes(code)) return '未验证';
      return val('note'+i).trim()?decisions[code]:'缺少证据，未验证';
    };
    const options = (items,id)=>Object.entries(items).map(([key,label])=>'<option value="'+key+'"'+(key===val(id)?' selected':'')+'>'+esc(label)+'</option>').join('');
    const input = f => {
      const id=f.id;
      const long = f.options && Object.values(f.options).some(label=>label.length>14);
      if(long){
        return '<div class="prj-field"><span class="prj-legend" id="prj-legend-'+id+'">'+esc(f.label)+'</span>'+
          '<div class="prj-choices" role="radiogroup" aria-labelledby="prj-legend-'+id+'">'+
          Object.entries(f.options).map(([key,label],i)=>'<label><input type="radio" id="prj-'+id+(i?'-'+i:'')+'" name="prj-'+id+'" value="'+key+'" data-val="'+id+'"'+
            (val(id)===key?' checked':'')+'><span>'+esc(label)+'</span></label>').join('')+
          '</div><span class="prj-msg" id="prj-msg-'+id+'"></span></div>';
      }
      return '<div class="prj-field"><label for="prj-'+id+'">'+esc(f.label)+'</label>'+
        (f.options ? '<select data-val="'+id+'" id="prj-'+id+'"><option value="">选择方案</option>'+options(f.options,id)+'</select>'
        : '<div class="prj-unit"><input id="prj-'+id+'" data-val="'+id+'" type="text" autocomplete="off" inputmode="'+(['address','temp'].includes(id)?'text':'decimal')+'" maxlength="24" value="'+esc(val(id))+'"><span>'+f.unit+'</span></div>')+
        '<span class="prj-msg" id="prj-msg-'+id+'"></span></div>';
    };
    const button = (key,label,style='')=>'<button type="button" data-prj="'+key+'" class="prj-btn '+style+'">'+label+'</button>';
    const root = document.createElement('div');
    root.className='prj-root';
    el.replaceChildren(root);
    const get = key => root.querySelector('#prj-'+key);
    function render() {
      const practice = tab<3;
      const page = practice?groups[tab].map((c,i)=>
        '<section class="prj-block"><h3><b>0'+(i+1)+'</b>'+c.title+'</h3><p>'+c.text+'</p>'+
        (c.trace?'<div class="prj-trace">'+c.trace+'</div>':'')+
        (c.hint?'<details><summary>查看计算提示</summary><p>'+c.hint+'</p></details>':'')+
        '<div class="prj-fields">'+c.fields.map(input).join('')+'</div>'+
        (c.preview?'<div class="prj-preview" id="prj-preview-'+i+'"></div>':'')+'</section>'
      ).join('') : '<div class="prj-notice">这是独立的线下验收记录。没有实物时可全部保留“未验证”，不影响线上通关。仅在安全的隔离低压直流板上操作，改线前断电并确认已放电。</div>'+
      '<div class="prj-field"><label for="prj-version">板号、硬件与固件版本</label><input id="prj-version" maxlength="120" data-val="version" placeholder="可选，填写真实版本" value="'+esc(val('version'))+'"></div>'+
      evidence.map(([title,txt],i)=>'<section class="prj-block"><h3><b>0'+(i+1)+'</b>'+title+'</h3><p>'+txt+'</p>'+
        '<select aria-label="'+title+'结论" data-val="ev'+i+'">'+options(decisions,'ev'+i)+'</select>'+
        '<textarea aria-label="'+title+'证据" data-val="note'+i+'" rows="3" maxlength="1200" placeholder="填写实测结果、日期或证据文件名">'+esc(val('note'+i))+'</textarea>'+
        '<span id="prj-evidence-'+i+'" class="prj-msg"></span></section>').join('');
      root.innerHTML='<div class="prj-route" aria-label="系统信号流"><strong>5 V 输入</strong><i>→</i><strong>LDO</strong><i>→</i><strong>3.3 V</strong><i>→</i><strong>MCU + TMP117</strong><i>→</i><strong>电脑日志</strong></div>'+
        '<div class="prj-head"><span id="prj-stat"></span>'+button('export','导出报告 ↓','prj-small')+'</div>'+
        '<div class="prj-tabs">'+stages.map((s,i)=>'<button type="button" data-prj="'+i+'" aria-pressed="'+(i===tab)+'" id="prj-tab-'+i+'">'+s+'</button>').join('')+'</div>'+
        '<div class="prj-content">'+page+'</div><div class="prj-status" role="status" aria-live="polite" id="prj-feedback"></div>'+
        '<div class="prj-actions" id="prj-actions"></div>';
      refresh();
    }
    function refresh() {
      const n=score();
      get('stat').textContent=(passed?'线上已通过':api.unlocked?'线上考核':'预览练习')+' · 当前校验 '+n+'/3';
      const missing=groups.findIndex((_,i)=>!valid(i));
      groups.forEach((_,i)=>{ get('tab-'+i).textContent=(valid(i)?'✓ ':'')+stages[i]; });
      const feedback=get('feedback');
      if(tab===3){
        evidence.forEach((_,i)=>{
          get('evidence-'+i).textContent=evidenceStatus(i).startsWith('缺少')?'请补充实测记录，报告中暂按未验证处理。':'';
        });
        feedback.textContent='报告会分开列出线上成绩、当前草稿和自填的实物记录。';
      } else {
        let errors=0;
        groups[tab].forEach((c,i)=>{
          c.fields.forEach(f=>{
            const error = explain(f,val(f.id));
            if (error) errors++;
            const msg=get('msg-'+f.id);
            msg.textContent=reviewed[tab]?error||'✓ 满足要求':'';
            msg.classList.toggle('prj-ok',!error);
            get(f.id).setAttribute('aria-invalid',String(reviewed[tab] && Boolean(error)));
            get(f.id).setAttribute('aria-describedby','prj-msg-'+f.id);
          });
          if(c.preview){
            const v=val(c.fields[0].id), r=number(v);
            get('preview-'+i).textContent=Number.isFinite(r)&&r>0?c.preview(v):'输入阻值，查看最坏工况的估算结果。';
          }
        });
        feedback.textContent=!reviewed[tab]?'填写完本项后检查方案，错误可直接修改。':errors?'本项还有 '+errors+' 处需要检查。':n<3?'本项校验通过。':!api.unlocked?'三项练习均正确。解锁后可提交线上考核。':passed?'三项均符合要求，实物验证可另外记录。':'三项校验通过，可以提交线上考核。';
      }
      const actions = [];
      if(tab<3 && !valid(tab)) actions.push(button('check','检查本项','prj-primary'));
      if(missing!==-1 && (tab===3||valid(tab))) actions.push(button(missing,'继续 · '+stages[missing],'prj-primary'));
      if(n===3 && api.unlocked && !passed) actions.push(button('pass','提交线上考核','prj-primary'));
      if(tab<3 && n===3) actions.push(button(3,'查看实物记录'));
      if(tab===3 || n===3) actions.push(button('export','导出报告 ↓'));
      const next=actions.join('');
      if(get('actions').innerHTML!==next) get('actions').innerHTML=next;
    }
    function download(){
      const lines=['温度记录板 · 项目报告','导出时间  '+new Date().toLocaleString('zh-CN'),
        '线上考核  '+(passed?'已通过':'尚未通过')+'    当前草稿通过校验 '+score()+'/3',
        '以下设计参数和联调数据来自在线教学题，不代表设备实测。',''];
      groups.forEach((group,i)=>{
        lines.push('【'+stages[i]+'】'+(valid(i)?'通过':reviewed[i]?'需修正':'未校验'));
        group.forEach(c=>{
          lines.push(c.title,c.text);
          if(c.trace)lines.push(c.trace);
          c.fields.forEach(f=>{
            const v=val(f.id), result=f.options?f.options[v]:v.trim()&&v.trim()+' '+f.unit;
            lines.push('  '+f.label+'　'+(result||'未填'));
            if(reviewed[i] && explain(f,v)) lines.push('  待改进　'+explain(f,v));
          });
          const v=val(c.fields[0].id);
          if(c.preview&&number(v)>0&&Number.isFinite(number(v))) lines.push('  估算　'+c.preview(v));
        });
        lines.push('');
      });
      lines.push('【实物验收 · 学员自填，未经网站核验】','板号与版本　'+(val('version').trim()||'未记录'));
      evidence.forEach(([title],i)=>lines.push(title+'　'+evidenceStatus(i),'  '+(val('note'+i).trim()||'暂无证据')));
      const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
      const a=document.createElement('a');
      a.href=url;
      a.download='温度记录板-项目报告.txt';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),3000);
    }
    function change(e) {
      const id=e.target.dataset.val;
      if (!known.has(id) || val(id)===e.target.value) return;
      values[id]=e.target.value;
      persist();
      refresh();
    }
    root.addEventListener('input',change);
    root.addEventListener('change',change);
    root.addEventListener('click',event=>{
      const target=event.target.closest('[data-prj]');
      if (!target) return;
      const key=target.dataset.prj;
      if (/^[0-3]$/.test(key)){
        tab=Number(key);
        persist();
        render();
        get('tab-'+tab).focus({preventScroll:true});
        if (root.getBoundingClientRect().top < -40) root.scrollIntoView({block:'start'});
      } else if(key==='check'&&tab<3){
        reviewed[tab]=true;
        persist();
        refresh();
        root.querySelector('[aria-invalid="true"]')?.focus();
      } else if(key==='pass' && api.unlocked && !passed && score()===3){
        passed=true;
        persist();
        refresh();
        api.pass();
      } else if(key==='export') download();
    });
    render();
  };
})();