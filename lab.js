(function electronicsLabs() {
  'use strict';

  // Shared drawing primitives. Each diagram uses the same 420 × 226 coordinate system.
  const ink = '#23231f', blue = '#2765a9', green = '#148064', orange = '#e05b19', red = '#ae311e';
  const cream = '#fffcf3', mint = '#9de7c3', yellow = '#ffda66', peach = '#ff9c63';
  const fixed = (v, n = 2) => v.toFixed(n);
  const line = (d, color = ink, width = 3, attr = '') =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" ${attr}/>`;
  const box = (x, y, w, h, fill, r = 5, stroke = ink, sw = 2.5) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const dot = (x, y, r = 5, fill = ink, stroke = ink, sw = 2.5) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const label = (x, y, value, size = 15, color = ink, anchor = 'middle') =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${color}">${value}</text>`;
  const dash = (d, color = '#746f62') => line(d, color, 1.8, 'stroke-dasharray="4 5"');
  const repeat = (count, draw) => Array.from({length:count}, (_, i) => draw(i)).join('');
  function hot(key, caption, body) {
    return `<g role="button" tabindex="0" aria-label="${caption}" data-lab-hot="${key}">${body}</g>`;
  }
  function light(cx, cy, on, excess = false) {
    const fill = excess ? '#ff6840' : yellow;
    const rays = on ? dot(cx, cy, 35, fill, 'none', 0).replace('<circle ', '<circle opacity=".29" ') +
      repeat(8, i => line(`M${cx} ${cy-25}v-8`, excess ? red : orange, 3, `transform="rotate(${45*i} ${cx} ${cy})"`)) : '';
    return rays + dot(cx, cy, 18, on ? fill : '#e3e0d8', ink, 3) +
      line(`M${cx-10} ${cy-1}q0 -8 9 -9`, '#fff', 4) +
      line(`M${cx-6} ${cy+4}l4 6h4l4 -6`, on ? '#94481f' : '#777368', 2);
  }
  // Scope with labelled axes, optional vertical and horizontal references, and sampled traces.
  const X = u => 48 + 350 * u;
  const Y = u => 181 - 140 * u;
  const mark = (x, value, color) => dot(X(x), Y(value), 5, cream, color, 3);
  const guide = (value, color) => dash(`M48 ${Y(value)}H398`, color);
  const cursor = (u, color) => dash(`M${X(u)} 41V181`, color);
  function trace(fn, color, width = 3.5, steps = 360, attr = '') {
    return line(repeat(steps + 1, i => `${i?'L':'M'}${fixed(X(i/steps))} ${fixed(Y(fn(i/steps)))}`), color, width, attr);
  }
  function axes(xTicks, yTicks, legend, plots) {
    return box(48, 41, 350, 140, cream, 2, '#b2a582', 1) +
      repeat(9, i => line(`M${83+35*i} 41v140`, '#e1dccf', 1.1)) +
      repeat(7, i => line(`M48 ${58.5+17.5*i}h350`, '#e1dccf', 1.1)) +
      line('M48 41V181H398', ink, 2.4) +
      xTicks.map(([u, text]) => label(X(u), 205, text, 14)).join('') +
      yTicks.map(([u, text]) => label(40, Y(u)+5, text, 14, ink, 'end')).join('') +
      legend.map(([x, text, color]) => line(`M${x} 21h15`, color, 4) + label(x + 22, 26, text, 14, color, 'start')).join('') +
      plots;
  }
  const icons = {
    goal:'M5 21V3m0 1h14l-4 5 4 5H5',
    help:'M9 18v-2a7 7 0 1 1 6 0v2zm1 3h4M12 14v-3',
    reset:'M4 11a8 8 0 1 1 2 6M4 4v7h7',
    test:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6'
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="2.3"><path d="${icons[name]}"/></svg>`;
  const range = (id, name, initial, min, max, unit, step = 1) => ({id, name, initial, min, max, step, unit});
  const scale = (id, name, initial, values, unit) => ({...range(id, name, initial, 0, values.length - 1, unit), values});
  const choose = (id, name, initial, options, stack = false) => ({id, name, initial, options, stack});
  const toggle = (id, name, off, on) => ({id, name, initial:0, options:[off,on], toggle:true});
  function control(c) {
    const labelEl = `<span class="lab-label">${c.name}</span>`;
    if (c.options) {
      const btn = (v, text) => `<button type="button" class="${c.toggle?'lab-toggle':'lab-option'}" data-lab-val="${v}">${text}</button>`;
      return `<div class="lab-control" data-lab-key="${c.id}" role="group" aria-label="${c.name}">${labelEl}
        <div class="lab-choice${c.stack?' lab-stack':''}">${c.toggle ? btn(1, '') : c.options.map((s, i) => btn(i, s)).join('')}</div>
      </div>`;
    }
    return `<label class="lab-control" data-lab-key="${c.id}">
      <span class="lab-label">${c.name}<output></output></span>
      <input aria-label="${c.name}" class="lab-slider" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.initial}">
    </label>`;
  }
  function createLab(spec) {
    const {title, desc, goal, note, tip, controls, evaluate, success, source} = spec;
    function mount(el, onPass) {
      const outer = document.createElement('div');
      outer.className = 'lab-root';
      outer.innerHTML = `
        <div class="lab-goal"><span class="lab-goal-tag">${icon('goal')}目标</span><span>${goal}</span></div>
        <div class="lab-workspace">
          <div class="lab-panel">
            <div class="lab-screen"></div>
            <div class="lab-metrics" aria-live="off"></div>
          </div>
          <div class="lab-controls">${controls.map(control).join('')}
            <p class="lab-note">${note}${source?` <a target="_blank" rel="noopener noreferrer" href="${source[1]}">${source[0]} ↗</a>`:''}</p>
          </div>
        </div>
        <div class="lab-actions">
          <button type="button" class="lab-reset">${icon('reset')}重置</button>
          <button type="button" class="lab-tip" aria-expanded="false">${icon('help')}提示</button>
          <button type="button" class="lab-check">${icon('test')}检查结果</button>
        </div>
        <div class="lab-hint" hidden>${tip}</div>
        <div class="lab-response" role="status"></div>`;
      el.replaceChildren(outer);
      const $ = sel => outer.querySelector(sel);
      const screen = $('.lab-screen'), meters = $('.lab-metrics'), check = $('.lab-check');
      const hint = $('.lab-hint'), tipBtn = $('.lab-tip'), response = $('.lab-response');
      const nodes = controls.map(c => $(`[data-lab-key="${c.id}"]`));
      let state, memory, result, passed = false;
      function redraw() {
        const values = {};
        controls.forEach((c, i) => {
          const node = nodes[i], v = state[c.id];
          values[c.id] = c.values ? c.values[v] : v;
          if (c.options) {
            node.querySelectorAll('button').forEach(btn => {
              const selected = v === Number(btn.dataset.labVal);
              btn.setAttribute('aria-pressed', String(selected));
              if (c.toggle) btn.textContent = c.options[v];
            });
          } else {
            const input = node.querySelector('input'), display = `${values[c.id]} ${c.unit}`;
            node.querySelector('output').textContent = display;
            input.value = v;
            input.setAttribute('aria-valuetext', display);
            input.style.setProperty('--lab-pos', `${100 * (v-c.min)/(c.max-c.min)}%`);
          }
        });
        result = evaluate(values, memory);
        screen.innerHTML = `<svg viewBox="0 0 420 226" stroke-linecap="round" stroke-linejoin="round" role="group" aria-label="${result.alt || desc}">${result.drawing}</svg>`;
        meters.innerHTML = result.metrics.map(([name, value, tone]) =>
          `<div class="lab-meter${tone?' lab-'+tone:''}"><span>${name}</span><strong>${value}</strong></div>`).join('');
        check.classList.remove('lab-done');
        check.innerHTML = icon('test')+'检查结果';
        response.textContent = '';
        response.classList.remove('lab-success');
      }
      function reset() {
        state = Object.fromEntries(controls.map(c => [c.id, c.initial]));
        memory = {};
        hint.hidden = true;
        tipBtn.setAttribute('aria-expanded','false');
        redraw();
      }
      controls.forEach((c, i) => {
        if (c.options) {
          nodes[i].querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
            state[c.id] = c.toggle ? 1 - state[c.id] : Number(btn.dataset.labVal);
            redraw();
          }));
        } else {
          nodes[i].querySelector('input').addEventListener('input', e => {
            state[c.id] = Number(e.currentTarget.value);
            redraw();
          });
        }
      });
      function interact(event) {
        const key = event.target.closest('[data-lab-hot]')?.dataset.labHot;
        if (!key || (event.type === 'keydown' && !['Enter',' '].includes(event.key))) return;
        event.preventDefault();
        state[key] = 1 - state[key];
        redraw();
        if (event.type === 'keydown') screen.querySelector(`[data-lab-hot="${key}"]`)?.focus();
      }
      screen.addEventListener('click', interact);
      screen.addEventListener('keydown', interact);
      if (spec.cursorKey) {
        const ruler = controls.find(c => c.id === spec.cursorKey);
        screen.classList.add('lab-plot');
        const dragCursor = event => {
          const matrix = screen.querySelector('svg').getScreenCTM();
          if (!matrix) return;
          const p = new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
          if (event.type === 'pointerdown') {
            if (event.button !== 0 || p.x < 40 || p.x > 407 || p.y < 33 || p.y > 192) return;
            screen.setPointerCapture(event.pointerId);
          } else if (!screen.hasPointerCapture(event.pointerId)) return;
          const fraction = Math.max(0,Math.min(1,(p.x-X(0))/(X(1)-X(0))));
          const value = ruler.min + Math.round(fraction*(ruler.max-ruler.min)/ruler.step)*ruler.step;
          if (state[ruler.id] === value) return;
          state[ruler.id] = value;
          redraw();
        };
        screen.addEventListener('pointerdown', dragCursor);
        screen.addEventListener('pointermove', dragCursor);
      }
      tipBtn.addEventListener('click', () => {
        hint.hidden = !hint.hidden;
        tipBtn.setAttribute('aria-expanded', String(!hint.hidden));
      });
      $('.lab-reset').addEventListener('click', reset);
      check.addEventListener('click', () => {
        if (result.error) {
          response.textContent = result.error;
          return;
        }
        check.classList.add('lab-done');
        check.innerHTML = icon('test')+'实验通过';
        response.classList.add('lab-success');
        response.textContent = success;
        if (!passed) {
          passed = true;
          if (typeof onPass === 'function') onPass();
        }
      });
      reset();
    }
    return {title, desc, mount};
  }

  const led = createLab({
    title:'点亮第一颗 LED',
    desc:'闭合回路，调节电阻，观察电流和发光状态。',
    goal:'合上开关，调节电阻，让红色 LED 亮起，并把电流控制在 8～12 mA。',
    note:'这里把 LED 导通时的压降看作 2 V。5 V 电源留给电阻 3 V，电流（毫安）约为 3000 ÷ 电阻（欧姆）。',
    tip:'点击图中的开关，或者用开关按钮合上回路。想得到 10 mA，可以试试 300 Ω。电阻越大，电流越小。',
    success:'灯亮了！电流沿着闭合回路流动。电阻限制了电流，让这颗 LED 在目标范围内工作。',
    controls:[
      toggle('sw','电源开关','断开 · 点击合上','已合上 · 点击断开'),
      scale('r','限流电阻 R',11,[100,150,180,220,270,300,330,360,390,470,560,680,820,1000],'Ω')
    ],
    evaluate({sw,r}) {
      const i = sw * 3000/r, high = i > 12, good = i >= 8 && !high;
      const tone = good ? 'good' : sw ? 'warn' : '';
      const color = high ? red : orange;
      const bands = ['#282625','#924821','#e14129','#ff8016','#ffdf31','#2d9950','#377dc5','#82409e','#979694','#fff'];
      const digits = String(r);
      const wire = 'M59 108V62H124M181 62H335V179H59V130';
      const drawing = line(wire, ink, 4) + (sw ? line(wire, color, 3.5, 'class="lab-flow"') : '') +
        line('M39 108H79M48 130H70',ink,5) +
        label(29,108,'+',21,red) + label(29,136,'−',21,blue) + label(31,158,'5 V') +
        hot('sw',sw?'断开电源开关':'合上电源开关',
          box(104,16,96,80,'transparent',8,'none',0) +
          line(`M124 62L181 ${sw?62:34}`,ink,8) + line(`M124 62L181 ${sw?62:34}`,sw?mint:peach,3.5) +
          dot(124,62,6,cream) + dot(181,62,6,cream) + label(151,89,sw?'已合上':'点我合上',14)) +
        box(228,50,68,24,'#f4cf9f',5,ink,3) +
        line('M239 53v18',bands[digits[0]],5) + line('M251 53v18',bands[digits[1]],5) +
        line('M263 53v18',bands[digits.length-2],5) + line('M285 53v18','#b88513',5) +
        label(262,37,`${r} Ω`,16) +
        (sw?dot(335,119,25+Math.min(i,15)*.8,high?'#ffba8c':'#ffdfac','none'):'') +
        dot(335,119,23,sw?(good?'#ffbc9f':high?'#ff957a':'#ffddca'):cream,ink,2.5) +
        line('M335 96V108M335 130V142',ink,3.5) +
        `<path d="M322 108H348L335 130Z" fill="${sw?'#f83e28':'#a69f94'}" stroke="${ink}" stroke-width="2.5"/>` +
        line('M322 130H348',ink,3) +
        line('M361 111l16 -16m-9 0h9v9M366 123l16 -16m-9 0h9v9',sw?red:'#929185',3) +
        label(286,125,'LED',15,sw?red:ink) +
        box(130,108,110,43,sw?(good?mint:'#ffe3c3'):cream,8) +
        label(185,136,`${fixed(i,1)} mA`,18) +
        label(201,208,sw?(good?'电流合适':high?'电流偏大':'电流偏小'):'回路断开',15,sw?(good?green:red):ink);
      const error = !sw ? '开关还断着，电荷没有完整的通路。合上开关，看看电流表。' :
        high ? '电流超过 12 mA。把滑块向右拉，增大限流电阻。' :
        !good ? '电流小于 8 mA。把滑块向左拉，减小电阻，让 LED 更亮。' : '';
      return {drawing, metrics:[['电源','5 V'],['电流',`${fixed(i,1)} mA`,tone],['LED 状态',sw?(high?'偏亮':good?'亮起':'微亮'):'熄灭',tone]], error};
    }
  });
  const divider = createLab({
    title:'分压器调校',
    desc:'接入负载，观察分压点的电压为什么会改变。',
    goal:'接入 20 kΩ 负载，调节上、下臂电阻，把输出稳定在 2.45～2.55 V。',
    note:'负载和 R₂ 并联，合起来的电阻记作 R下。输出电压 = 5 V × R下 ÷ (R₁ + R下)。',
    tip:'接上负载后，R下 = R₂ × 20 ÷ (R₂ + 20)，单位为 kΩ。把 R₂ 设为 20 kΩ，再调节 R₁，使 R₁ 与 R下相等。',
    success:'调校完成！分压点接入负载后，下臂的等效电阻变小。实际设计时记得把接收端的输入电阻也算进去。',
    controls:[
      toggle('load','输出端','空载 · 点击接入','已接入 20 kΩ · 点击断开'),
      range('r1','上臂电阻 R₁',10,1,30,'kΩ'),
      range('r2','下臂电阻 R₂',10,1,30,'kΩ')
    ],
    evaluate({load,r1,r2}) {
      const lower = load ? r2*20/(r2+20) : r2;
      const output = 5*lower/(r1+lower);
      const good = output >= 2.45 && output <= 2.55;
      const drawing =
        line('M160 28V191M160 105H337V128M337 162V191H160',ink,3.5) +
        line('M145 28H175M142 191h36M148 198h24M154 205h12',ink,3.5) +
        label(128,33,'5 V',16,ink,'end') + label(126,198,'0 V',16,ink,'end') +
        box(148,44,24,44,yellow,4) + box(148,126,24,44,'#9dcaf8',4) +
        label(127,71,`R₁  ${r1} kΩ`,16,ink,'end') + label(127,154,`R₂  ${r2} kΩ`,16,ink,'end') +
        line('M81 105H160',blue,3) + dot(81,105,6,cream,blue) + dot(160,105,5) +
        label(67,111,'输出',15,blue,'end') +
        box(200,28,116,52,good?mint:cream,8) + label(258,61,`${fixed(output)} V`,20) +
        line('M258 81V105',ink,2.5) + dot(258,105,5) +
        hot('load',load?'断开负载':'接入负载',
          box(304,87,105,103,'transparent',6,'none',0) +
          line(`M337 128L${load?337:366} ${load?162:149}`,ink,6) +
          line(`M337 128L${load?337:366} ${load?162:149}`,load?mint:peach,2.4) +
          dot(337,128,5,cream) + dot(337,162,5,cream) + label(386,153,load?'通':'断',15)) +
        box(221,180,69,23,load?mint:'#e5e2d9',4) + label(256,166,'负载 20 kΩ',15);
      const error = !load ? '现在测量的是空载电压。接入负载再观察输出。' :
        good ? '' : output < 2.45 ? '输出偏低。减小上臂 R₁ 或增大下臂 R₂，让下臂分到更多电压。' :
        '输出偏高。增大上臂 R₁ 或减小下臂 R₂，让下臂分到更少电压。';
      return {drawing, metrics:[['等效下臂',`${fixed(lower,1)} kΩ`],['输出电压',`${fixed(output)} V`,good?'good':'warn'],['总电流',`${fixed(5/(r1+lower))} mA`]], error};
    }
  });
  const rc = createLab({
    title:'电容的时间曲线',
    desc:'调节电阻与电容，用游标读出充放电曲线。',
    cursorKey:'time',
    goal:'切换到放电，把时间常数调到 100 ms，再将游标移到电容电压约为 1.84 V 的位置（允许相差 0.05 V）。',
    note:'拖动图中游标可读数。电阻用 kΩ、电容用 μF，两者相乘就是时间常数 τ，单位为 ms。从 5 V 开始放电，经过一个 τ 后还剩约 36.8% 的电压。',
    tip:'选 10 kΩ 和 10 μF，可以得到 100 ms。放电曲线从左往右下降，试着把游标放到一个时间常数的位置。',
    success:'读数正确！从 5 V 放电到约 1.84 V 用了一个 τ。再过一个 τ，剩余电压又会乘以约 0.368。',
    controls:[
      choose('dis','工作模式',0,['充电','放电']),
      range('r','电阻 R',4,1,20,'kΩ'),
      scale('c','电容 C',2,[1,4.7,10,22],'μF'),
      range('time','时间游标',50,0,500,'ms',10)
    ],
    evaluate({dis,r,c,time}) {
      const tau = r*c;
      const v = t => dis ? Math.exp(-t/tau) : 1-Math.exp(-t/tau);
      const now = 5*v(time);
      const atTime = Math.abs(now-1.84) <= .05;
      const drawing = axes(
        [[0,'0'],[.2,'100'],[.4,'200'],[.6,'300'],[.8,'400'],[1,'500']],
        [[0,'0'],[.5,'2.5'],[1,'5 V']],
        [[48,dis?'放电电压':'充电电压',blue],[162,'一个 τ',green],[269,'游标 (ms)',orange]],
        guide(v(tau),green) + cursor(tau/500,green) +
        trace(x => v(500*x),blue,3.5,500) + mark(tau/500,v(tau),green) +
        cursor(time/500,orange) + mark(time/500,v(time),orange));
      const error = !dis ? '当前是充电曲线。切到放电，看看曲线方向有什么变化。' :
        tau !== 100 ? `现在的时间常数是 ${fixed(tau,1)} ms。${tau>100?'减小':'增大'}电阻或电容，让乘积变成 100。` :
        !atTime ? `时间常数已达标。${now>1.84?'电压偏高，把游标往右移。':'电压偏低，把游标往左移。'}` : '';
      return {drawing,metrics:[['时间常数',`${+fixed(tau,1)} ms`,tau===100?'good':''],['游标位置',`${time} ms`],['电容电压',`${fixed(now)} V`,dis&&atTime?'good':'']],error};
    }
  });
  const amplifier = createLab({
    title:'运放增益调试',
    desc:'用反馈电阻放大传感器信号，找出削顶的原因。',
    goal:'把同相放大器的设定增益调到 6 倍，并让整个输出波形都保留在可用范围内。',
    note:'输入为 0.2～0.8 V 的正弦波。增益 = 1 + Rf / Rg，Rg 固定为 10 kΩ。模型假设输出距离上下电源轨各留 0.1 V，忽略带宽和负载影响。',
    tip:'6 = 1 + Rf / 10，因而 Rf 应为 50 kΩ。输入峰值乘以 6 等于 4.8 V，选择能容纳它的电源。',
    success:'输出波形完整！6 倍增益把信号放大到 1.2～4.8 V，落在本模型的线性范围内。连接 ADC 前还要确认它能承受这个电压。',
    controls:[
      range('rf','反馈电阻 Rf',30,5,90,'kΩ',5),
      choose('power','单电源供电',0,['3.3 V','5 V'])
    ],
    source:['TI 运放摆幅说明','https://www.ti.com/document-viewer/lit/html/SSZTB32/GUID-DAECC1AA-1B88-4325-A58D-E8CCDCADC0BF'],
    evaluate({rf,power}) {
      const gain = 1+rf/10;
      const max = power ? 4.9 : 3.2;
      const clipped = .8*gain > max;
      const vin = x => .5+.3*Math.sin(4*Math.PI*x);
      const vout = x => Math.min(max, vin(x)*gain);
      const color = clipped ? red : green;
      const drawing = axes(
        [[0,'0'],[.25,'0.5 T'],[.5,'1 T'],[.75,'1.5 T'],[1,'2 T']],
        [[0,'0'],[.5,'2.5'],[1,'5 V']],
        [[48,'输入',blue],[132,'输出',color],[219,`上限 ${max} V`,orange]],
        guide(max/5,orange) + trace(x=>vin(x)/5,blue,3) + trace(x=>vout(x)/5,color,4) +
        mark(.125,vout(.125)/5,color));
      const error = gain !== 6 ? `设定增益现在是 ${gain} 倍。保持 Rg 不动，${gain<6?'增大':'减小'}反馈电阻 Rf。` :
        clipped ? '增益正确，但输出上限只有 3.2 V，顶部被削平了。试试提高供电电压。' : '';
      return {drawing,metrics:[['设定增益',`${gain} 倍`,gain===6?'good':''],['输出峰值',`${fixed(vout(.125),1)} V`],['波形',clipped?'削顶':'完整',clipped?'warn':'good']],error};
    }
  });
  const logic = createLab({
    title:'逻辑门控制台',
    desc:'切换两个输入，利用真值表设计双控灯。',
    goal:'让 A、B 不同时灯亮，相同时灯灭。选好逻辑门后，逐个测试 00、01、10、11 四种组合。',
    note:'0 代表低电平，1 代表高电平。图中每格记录一次测试，换门后会清空记录。可直接点击线路图中的 A、B。',
    tip:'与门需要两个 1 才输出 1，或门只需至少一个 1。异或门在输入恰好有一个 1 时输出 1。依次翻转 B、A、B 可走遍四种状态。',
    success:'四种输入全部匹配！异或门可以比较两个二进制位，任意一个开关改变都能切换灯的状态。',
    controls:[
      choose('gate','选择逻辑门',0,['与 AND','或 OR','异或 XOR']),
      toggle('a','输入 A','A = 0','A = 1'),
      toggle('b','输入 B','B = 0','B = 1')
    ],
    evaluate({gate,a,b},memory) {
      if (memory.gate !== gate) {
        memory.gate = gate;
        memory.seen = new Set();
      }
      const pair = a*2+b;
      memory.seen.add(pair);
      const outputs = [[0,0,0,1],[0,1,1,1],[0,1,1,0]][gate];
      const out = outputs[pair], num = memory.seen.size;
      const input = (key,y,v) => {
        const txt = key.toUpperCase();
        return line(`M92 ${y}H187`,v?orange:ink,4) +
          hot(key,`切换输入 ${txt}，现在为 ${v}`,
            box(31,y-16,64,32,v?yellow:cream,7) + label(63,y+6,`${txt}  ${v}`,17));
      };
      const gateShape = gate ? 'M142 26Q178 80 142 134Q225 140 267 80Q225 20 142 26Z' :
        'M142 26H205A54 54 0 0 1 205 134H142Z';
      const drawing = input('a',53,a) + input('b',107,b) +
        line('M252 80H350',out?orange:ink,4) +
        `<path d="${gateShape}" fill="${['#a8cffb',peach,mint][gate]}" stroke="${ink}" stroke-width="3"/>` +
        (gate===2?line('M130 26Q166 80 130 134',ink,3):'') +
        label(204,86,['AND','OR','XOR'][gate],18) + light(351,80,out) + label(351,136,out?'灯亮':'灯灭') +
        repeat(4, index => {
          const x=16+98*index, tested=memory.seen.has(index), pass=outputs[index]===[0,1,1,0][index];
          return box(x,158,92,49,tested?(pass?'#c9f2dc':'#ffd3bd'):cream,7,index===pair?ink:'#bdb397',index===pair?3:1.5) +
            label(x+46,179,`${Math.floor(index/2)}${index%2} → ${tested?outputs[index]:'?'}`,15) +
            label(x+46,198,tested?(pass?'符合':'不符'):'待测',13,tested?(pass?green:red):'#746f62');
        });
      const error = num < 4 ? `还差 ${4-num} 种输入组合。翻转 A 或 B，让线路图下方所有“待测”格都显示结果。` :
        gate===0 ? '两个输入不同时，与门的输出仍然为 0。试试另一个逻辑门。' :
        gate===1 ? '两个输入都为 1 时，或门也会点亮灯。想想怎样排除这一种情况。' : '';
      return {drawing,metrics:[['输入 AB',`${a}${b}`],['输出 Y',`${out}`],['已测试',`${num} / 4`,num===4?'good':'']],error};
    }
  });
  const i2c = createLab({
    title:'I²C 上拉选型',
    desc:'同时检查上升时间与低电平灌电流，找出合适的上拉电阻。',
    goal:'在 200 pF 总线电容下，为 400 kHz 快速模式选上拉电阻。上升时间不超过 300 ns，低电平所需灌电流不超过 3 mA。',
    note:'总线为 3.3 V。上升时间按 30% 到 70% 计算，约为 0.8473 × R × C（kΩ × pF 得 ns）。灌电流按低电平 0.4 V 时的 (3.3 − 0.4) / R 估算。',
    tip:'先选最重负载 200 pF。按灌电流算，电阻不能低于约 0.97 kΩ。按上升时间算，不能高于约 1.77 kΩ。',
    success:'两个限制都满足了。电阻太大会拖慢上升沿，太小则要求器件拉走更大的电流。实际选型还要给阻容偏差留余量。',
    controls:[
      choose('heavy','总线电容 C',0,['100 pF','200 pF']),
      scale('rp','上拉电阻 Rp',10,[0.68,0.82,1,1.2,1.5,1.8,2.2,2.7,3.3,3.9,4.7,5.6],'kΩ')
    ],
    source:['TI 上拉电阻计算','https://www.ti.com/lit/an/slva689a/slva689a.pdf'],
    evaluate({heavy,rp}) {
      const tau = rp * (heavy?200:100);
      const a = -Math.log(.7)*tau/1500, b = -Math.log(.3)*tau/1500;
      const rise = .8473*tau, current = 2.9/rp;
      const color = rise>300?red:green;
      const drawing = axes(
        [[0,'0'],[.2,'300'],[.4,'600'],[.6,'900'],[.8,'1200'],[1,'1500']],
        [[0,'0'],[.3,'30%'],[.7,'70%'],[1,'3.3 V']],
        [[48,'时间 (ns)',blue],[184,`30% → 70% · ${fixed(rise,1)} ns`,color]],
        box(X(a),41,X(b)-X(a),140,rise>300?'#ffdec5':'#c8f4dd',0,'none',0) +
        guide(.3,'#8e8268') + guide(.7,'#8e8268') + cursor(a,color) + cursor(b,color) +
        trace(x=>1-Math.exp(-1500*x/tau),blue) + mark(a,.3,color) + mark(b,.7,color));
      const error = !heavy ? '现在是轻载工况。切换到 200 pF，验证更多设备接入后的情况。' :
        rise > 300 ? '上升沿太慢。减小上拉电阻，缩短给总线电容充电的时间。' :
        current > 3 ? '低电平所需灌电流超过 3 mA。增大电阻，同时监视上升时间。' : '';
      return {drawing,metrics:[['总线电容',`${heavy?200:100} pF`],['上升时间',`${fixed(rise,1)} ns`,rise<=300?'good':'warn'],['所需灌电流',`${fixed(current)} mA`,current<=3?'good':'warn']],error};
    }
  });
  const ldo = createLab({
    title:'LDO 散热挑战',
    desc:'改变负载与散热条件，估算稳压器的功耗和结温。',
    goal:'让 5 V 转 3.3 V 的线性稳压器在 300 mA 负载下工作。选择散热方案，使估算结温不超过 90 °C。',
    note:'环境温度为 40 °C。忽略静态电流，功耗 ≈ 1.7 V × 负载电流（A）。结温 ≈ 环境温度 + 功耗 × 热阻。图中是教学用热阻，实板需复测。',
    tip:'满载功耗约 0.51 W，可用温升只有 50 °C。把 50 除以 0.51，选择热阻低于这个数的方案。',
    success:'满载热预算达标！扩大与散热焊盘有效连接的铜面，有助于降低热阻。还要结合封装、层叠、气流和实测温度验证。',
    controls:[
      range('ma','负载电流',150,50,300,'mA',10),
      choose('sink','散热方案 · 等效热阻',0,['窄走线 · 150 °C/W','小铜面 · 110 °C/W','大铜面 · 80 °C/W'],true)
    ],
    source:['TI 线性稳压器散热','https://www.ti.com/document-viewer/lit/html/SSZT950/GUID-F0C58C86-F36A-49A3-8278-36081F78D695'],
    evaluate({ma,sink}) {
      const thermal=[150,110,80][sink], power=1.7*ma/1000, delta=thermal*power, tj=40+delta;
      const hot = tj>90, color=hot?red:green;
      const y=t=>184-(t-40)*1.65;
      const pad=[10,72,161][sink];
      const drawing =
        box(21,24,245,178,ink,13) + box(21,20,245,178,'#68ba99',13) +
        [36,251].map(x=>[36,182].map(y=>dot(x,y,6,yellow,ink,2)+dot(x,y,2.5,ink,ink,0)).join('')).join('') +
        box(143-pad/2,39,pad,139,'#a8ebba',3,'#34855f',2) +
        line('M34 108H93M193 108H252','#256c4d',12) +
        line('M34 108H93M193 108H252',yellow,5) +
        dot(34,108,6,yellow) + dot(252,108,6,yellow) +
        [91,195].map(x=>[80,104,128].map(y=>box(x-7,y,14,9,'#f9eac9',2,ink,1.5)).join('')).join('') +
        box(96,68,94,84,'#36403a',7) +
        box(107,78,72,64,hot?'#d95336':delta>35?'#ec863e':'#417356',5,'none',0) +
        dot(115,86,3,cream,'none') + label(143,117,'LDO',20,cream) +
        label(52,85,'5 V',15) + label(229,85,'3.3 V',15) +
        label(143,175,`+${fixed(delta,1)} °C`,15,ink) +
        box(300,29,23,158,cream,11) +
        box(305,y(tj),13,184-y(tj),hot?'#f45336':'#f7aa3f',6,'none',0) +
        dot(311.5,184,15,cream,ink,2.5) + dot(311.5,184,10,hot?'#f45336':'#f7aa3f','none',0) +
        line('M311.5 177V186',hot?'#f45336':'#f7aa3f',12) +
        dash(`M281 ${y(90)}H338`, red) +
        label(343,y(90)+5,'90 °C',14,red,'start') + label(343,y(40)+5,'40 °C',14,ink,'start') +
        label(343,y(120)+5,'120 °C',14,ink,'start') + label(343,23,hot?'超温':'达标',15,color,'start');
      const error = ma !== 300 ? '先把负载调到 300 mA。轻载时温度低，不能代表满载工况。' :
        hot ? '结温超过了 90 °C。保持满载，选用热阻更低的散热方案。' : '';
      return {drawing,metrics:[['芯片功耗',`${fixed(power,3)} W`],['温升',`${fixed(delta,1)} °C`],['估算结温',`${fixed(tj,1)} °C`,hot?'warn':'good']],error};
    }
  });
  const probe = createLab({
    title:'示波器排故',
    desc:'在同一测试点复测时钟边沿，区分板上问题和测量误差。',
    goal:'把时基调到 10 ns/格，在同一测试点比较两种接地方式。保留振铃更小的配置，判断主要原因。',
    note:'这是 3.3 V 测试信号的模拟采样。时基表示每大格的时间。快速边沿上，探头地线的电感与输入电容可能引起振铃。',
    tip:'在 10 ns/格下分别选一次长地线和短地弹簧。若只换地线就能显著减小过冲，应先排查探头接地回路。',
    success:'排查正确！只改变探头接地就显著减小了振铃。接下来可用另一套低电感探测方式复核，再决定是否需要改板。',
    controls:[
      choose('timebase','时基 · ns/格',2,['2','10','50']),
      choose('spring','探头接地',0,['长地线','短地弹簧']),
      choose('cause','最可能的主因',-1,['时钟频率配置错误','探头接地回路的电感','稳压器输出电压过低'],true)
    ],
    source:['泰克探头测量指南','https://www.tek.com/en/documents/whitepaper/abcs-probes-primer'],
    evaluate({timebase,spring,cause},memory) {
      if (!memory.tested) memory.tested=new Set();
      const ns=[2,10,50][timebase];
      if (ns===10) memory.tested.add(spring);
      const tested=memory.tested.size;
      // A damped step response models two probe loops observing an unchanged signal.
      const response = (t,small) => {
        if (t<=0) return 0;
        const k = small ? .8 : .17;
        const omega = small ? .69 : .46;
        const w = omega*Math.sqrt(1-k*k);
        return 3.3*(1-Math.exp(-k*omega*t)*(Math.cos(w*t)+k*omega/w*Math.sin(w*t)));
      };
      const samples = x=>response((x-.1)*10*ns,spring);
      const damping = spring ? .8 : .17;
      const peak=3.3*(1+Math.exp(-Math.PI*damping/Math.sqrt(1-damping**2)));
      const color=spring?green:orange;
      const drawing=axes(
        [[0,'0'],[.2,2*ns],[.4,4*ns],[.6,6*ns],[.8,8*ns],[1,10*ns]],
        [[0,'0'],[.55,'3.3'],[1,'6 V']],
        [[48,spring?'短地弹簧':'长地线',color],[166,'标称 3.3 V',blue],[299,`${ns} ns/格`,ink]],
        guide(.55,blue) + trace(x=>samples(x)/6,color,3.2,1000));
      const error = ns!==10 ? '请先在 10 ns/格的时基下取样，方便比较边沿和振铃。' :
        tested<2 ? `还差一组对照。切换到${spring?'长地线':'短地弹簧'}，观察峰值。` :
        !spring ? '再比较一下峰值，保留过冲更小的接地方式。' :
        cause<0 ? '已完成两次测量。根据观察到的变化，选出最可能的原因。' :
        cause!==1 ? '两次测量的信号源、供电和测试点都没变。想想探测回路中改变了什么。' : '';
      return {drawing,metrics:[['测得峰值',`${fixed(peak)} V`],['过冲',`${fixed(100*(peak/3.3-1),1)}%`],['对照记录',`${tested} / 2`,tested===2?'good':'']],error};
    }
  });
  window.Labs = [led, divider, rc, amplifier, logic, i2c, ldo, probe];
})();