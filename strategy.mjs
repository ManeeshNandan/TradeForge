import {backtest} from './backtest-core.mjs';
import {fields,operators,validate,evaluate,presets} from './strategy-core.mjs';
const $=id=>document.getElementById(id);
const labels={close:'Close',ema9:'EMA 9',ema21:'EMA 21',rsi14:'RSI 14',volumeRatio:'Relative volume',gt:'>',lt:'<',gte:'≥',lte:'≤',crossUp:'Crosses above',crossDown:'Crosses below'};
const clone=x=>JSON.parse(JSON.stringify(x));
let model=clone(presets.trend), saved=[], snapshot=null;
try{const a=JSON.parse(localStorage.getItem('tf-strategies'));if(Array.isArray(a))saved=a.filter(validate).slice(0,50)}catch{}
function options(values){return values.map(v=>new Option(labels[v]||v,v))}
function select(values,value,fn){const e=document.createElement('select');e.replaceChildren(...options(values));e.value=value;e.onchange=()=>fn(e.value);return e}
function button(label,fn){const e=document.createElement('button');e.textContent=label;e.onclick=fn;return e}
function drawRules(k){const root=$('strategy-'+k);root.replaceChildren();model[k].forEach((r,i)=>{
 const row=document.createElement('div');row.className='rule-row';
 const left=select(fields,r.left,v=>{r.left=v;dirty()});left.setAttribute('aria-label',k+' left operand');
 const op=select(operators,r.op,v=>{r.op=v;dirty()});op.setAttribute('aria-label',k+' operator');
 const right=select([...fields,'number'],typeof r.right==='number'?'number':r.right,v=>{r.right=v==='number'?0:v;drawRules(k);dirty()});right.setAttribute('aria-label',k+' right operand');
 row.append(left,op,right);
 if(typeof r.right==='number'){const n=document.createElement('input');n.type='number';n.step='any';n.value=r.right;n.setAttribute('aria-label',k+' threshold');n.oninput=()=>{r.right=n.value.trim()===''?NaN:Number(n.value);dirty()};row.append(n)}
 const remove=button('Remove',()=>{model[k].splice(i,1);drawRules(k);dirty()});remove.disabled=model[k].length<=1;row.append(remove);root.append(row);
 });$('add-'+k).disabled=model[k].length>=8}
function dirty(){if(typeof invalidateReport==='function')invalidateReport();$('strategy-result').textContent='Rules changed. Run preview to evaluate.';$('strategy-events').replaceChildren()}
function draw(){$('strategy-name').value=model.name;for(const k of ['entry','exit']){$('strategy-'+k+'-mode').value=model[k+'Mode'];drawRules(k)}dirty()}
function list(){const e=$('strategy-saved');e.replaceChildren(new Option('Select saved strategy',''),...saved.map((s,i)=>new Option(s.name,String(i))))}
function store(){try{localStorage.setItem('tf-strategies',JSON.stringify(saved));return true}catch{return false}}
function preview(){if(!validate(model)){$('strategy-result').textContent='Enter a name and valid rules.';return}if(!snapshot||snapshot.bars.length===0){$('strategy-result').textContent='No closed candles available.';return}
 const results=evaluate(model,snapshot.bars),entry=results.filter(r=>r.entry).length,exit=results.filter(r=>r.exit).length;
 $('strategy-result').textContent=snapshot.label+' · '+results.length+' closed candles · '+entry+' entry matches · '+exit+' exit matches. Matches are not trades or returns.';
 const root=$('strategy-events');root.replaceChildren();for(const r of results.filter(r=>r.entry||r.exit).slice(-20).reverse()){const d=document.createElement('div');d.className='record';d.textContent=new Date(r.t).toLocaleString()+' · '+(r.entry&&r.exit?'Both rules match':r.entry?'Entry match':'Exit match');root.append(d)}
}
window.addEventListener('tf-candles',e=>{snapshot=e.detail;const el=$('strategy-source');el.textContent=snapshot.label+' · '+snapshot.bars.length+' closed candles';$('strategy-result').textContent='Dataset updated. Run preview to refresh.';$('strategy-events').replaceChildren()});
$('strategy-name').oninput=e=>{model.name=e.target.value;dirty()};
for(const k of ['entry','exit']){$('strategy-'+k+'-mode').onchange=e=>{model[k+'Mode']=e.target.value;dirty()};$('add-'+k).onclick=()=>{if(model[k].length<8){model[k].push({left:'close',op:'gt',right:'ema21'});drawRules(k);dirty()}}}
$('strategy-preset').onchange=e=>{if(presets[e.target.value]){model=clone(presets[e.target.value]);draw()}};
$('strategy-save').onclick=()=>{if(!validate(model)){$('strategy-status').textContent='Invalid strategy.';return}const i=saved.findIndex(s=>s.name===model.name);if(i<0&&saved.length>=50){$('strategy-status').textContent='Limit: 50 strategies.';return}if(i>=0)saved[i]=clone(model);else saved.push(clone(model));$('strategy-status').textContent=store()?'Saved in this browser.':'Storage unavailable; saved for this session only.';list()};
$('strategy-saved').onchange=e=>{if(e.target.value!==''){model=clone(saved[Number(e.target.value)]);draw()}};
$('strategy-delete').onclick=()=>{const i=$('strategy-saved').value;if(i==='')return;saved.splice(Number(i),1);store();list();$('strategy-status').textContent='Removed saved strategy.'};
$('strategy-preview').onclick=preview;
$('strategy-export').onclick=()=>{if(!validate(model))return;const url=URL.createObjectURL(new Blob([JSON.stringify(model,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='tradeforge-strategy.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('strategy-import').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>65536)throw Error('File too large');const s=JSON.parse(await f.text());if(!validate(s))throw Error('Invalid strategy schema');model=s;draw();$('strategy-status').textContent='Imported. Save to retain.'}catch(err){$('strategy-status').textContent=err.message}e.target.value=''};

let report=null;
const num=id=>Number($(id).value);
const format=n=>n===null||!Number.isFinite(n)?'N/A':n.toFixed(2);
function invalidateReport(){report=null;$('bt-export').disabled=true;$('bt-metrics').replaceChildren();$('bt-trades').replaceChildren();$('bt-status').textContent='Run backtest to calculate results.';$('bt-chart').getContext('2d').clearRect(0,0,$('bt-chart').width,$('bt-chart').height)}
function plot(){if(!report)return;const canvas=$('bt-chart'),w=canvas.clientWidth,h=canvas.clientHeight,d=devicePixelRatio||1;canvas.width=w*d;canvas.height=h*d;const ctx=canvas.getContext('2d');ctx.scale(d,d);const points=report.equity,low=Math.min(report.capital,...points.map(p=>p.value)),high=Math.max(report.capital,...points.map(p=>p.value)),span=high-low||1;const line=(values,min,max,top,height,color)=>{ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();values.forEach((v,i)=>{const x=12+i*(w-24)/(values.length-1),y=top+height-(v-min)/(max-min||1)*height;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke()};ctx.fillStyle='#8295ad';ctx.font='12px system-ui';ctx.fillText('Equity · '+format(low)+' – '+format(high),12,15);line(points.map(p=>p.value),low,low+span,25,h*.58,'#22b894');ctx.fillText('Drawdown · max '+format(report.maxDD)+'%',12,h*.73);line(points.map(p=>p.drawdown),0,Math.max(1,report.maxDD),h*.78,h*.18,'#ef596f')}
function runBacktest(){invalidateReport();try{if(!snapshot)throw Error('No closed candles');const config={capital:num('bt-capital'),allocation:num('bt-allocation'),fee:num('bt-fee'),slippage:num('bt-slippage'),stop:num('bt-stop'),take:num('bt-take')};if(['bt-capital','bt-allocation','bt-fee','bt-slippage','bt-stop','bt-take'].some(id=>$(id).value.trim()===''))throw Error('Complete all settings');const r=backtest(model,snapshot.bars,config);report={...r,config,strategy:clone(model),dataset:snapshot.label};$('bt-status').textContent=snapshot.label+' · '+snapshot.bars.length+' candles · '+model.name+' · historical simulation only';const metrics=[['Final equity',r.final],['Return %',r.returnPct],['Buy & hold %',r.benchmarkPct],['Max drawdown %',r.maxDD],['Win rate %',r.winRate],['Profit factor',r.profitFactor],['Sharpe (365-day, annualized)',r.sharpe],['Fees',r.fees],['Closed trades',r.trades.length]];for(const [k,v] of metrics){const e=document.createElement('div');e.className='metric';const title=document.createElement('small');title.textContent=k;e.append(title,document.createTextNode(format(v)));$('bt-metrics').append(e)}for(const t of r.trades.slice(-100).reverse()){const row=document.createElement('tr');for(const v of [new Date(t.entryTime).toLocaleString(),new Date(t.exitTime).toLocaleString(),format(t.entryPrice),format(t.exitPrice),format(t.pnl),t.reason]){const cell=document.createElement('td');cell.textContent=v;row.append(cell)}$('bt-trades').append(row)}$('bt-export').disabled=false;plot()}catch(e){$('bt-status').textContent=e.message}}
$('bt-run').onclick=runBacktest;
$('bt-export').onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='tradeforge-backtest.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
for(const id of ['bt-capital','bt-allocation','bt-fee','bt-slippage','bt-stop','bt-take'])$(id).addEventListener('input',invalidateReport);
window.addEventListener('resize',plot);
window.addEventListener('tf-candles',invalidateReport);

draw();list();
