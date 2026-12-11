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
function dirty(){$('strategy-result').textContent='Rules changed. Run preview to evaluate.';$('strategy-events').replaceChildren()}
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
draw();list();
