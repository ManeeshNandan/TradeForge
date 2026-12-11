import {summarize, matches, reached, synthetic} from './scanner-core.mjs';
const $=id=>document.getElementById(id);
const symbols=['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT','ADAUSDT','DOGEUSDT','AVAXUSDT','LINKUSDT','DOTUSDT'];
const fmt=(n,d=2)=>Number.isFinite(n)?n.toLocaleString('en-US',{maximumFractionDigits:d}):'—';
let rows=[],stamp=0,request=0,busy=false,controller=null,mode='demo';
let alerts=[];try{const a=JSON.parse(localStorage.getItem('tf-alerts-v1'));if(Array.isArray(a))alerts=a.filter(a=>symbols.includes(a.symbol)&&['above','below'].includes(a.direction)&&Number.isFinite(a.target)&&a.target>0&&['demo','live'].includes(a.mode))}catch{}
const save=()=>{try{localStorage.setItem('tf-alerts-v1',JSON.stringify(alerts))}catch{}};
function node(tag,txt){const e=document.createElement(tag);e.textContent=txt;return e}
function selectMarket(symbol){$('search').value='';$('search').dispatchEvent(new Event('input'));$('symbol').value=symbol;$('symbol').dispatchEvent(new Event('change'))}
function render(){
 const sorted=[...rows].sort((a,b)=>$('scan-sort').value==='rsi'?b.rsi-a.rsi:$('scan-sort').value==='volume'?b.volume-a.volume:$('scan-sort').value==='losers'?a.change-b.change:b.change-a.change);
 const body=$('scan-body');body.replaceChildren();for(const r of sorted.filter(r=>matches(r,$('scan-filter').value))){const tr=document.createElement('tr'),b=node('button',r.symbol);b.onclick=()=>selectMarket(r.symbol);const td=document.createElement('td');td.append(b);tr.append(td);for(const v of [fmt(r.price,6),fmt(r.change)+'%',fmt(r.rsi),fmt(r.volume)+'×',r.cross,r.breakout])tr.append(node('td',v));body.append(tr)}
 const heat=$('heatmap');heat.replaceChildren();for(const r of sorted){const b=node('button',r.symbol+' · '+(r.change>=0?'+':'')+fmt(r.change)+'%');b.className=r.change>=0?'up':'down';b.onclick=()=>selectMarket(r.symbol);heat.append(b)}
 $('scan-empty').textContent=body.children.length?'': 'No matching markets.';
 const ranks=[...rows].sort((a,b)=>b.change-a.change);$('scan-ranks').textContent=ranks.length?'Top change: '+ranks[0].symbol+' '+fmt(ranks[0].change)+'% | Lowest: '+ranks.at(-1).symbol+' '+fmt(ranks.at(-1).change)+'%':'';
 renderAlerts();
}
function renderAlerts(){const el=$('alert-list');el.replaceChildren();alerts.forEach((a,i)=>{const d=node('div',a.symbol+' '+a.direction+' '+fmt(a.target,6)+' · '+a.mode+' · '+(a.fired?'Triggered':'Armed'));const b=node('button','Remove');b.onclick=()=>{alerts.splice(i,1);save();renderAlerts()};d.append(' ',b);el.append(d)})}
function checkAlerts(){let changed=false;for(const a of alerts){const r=rows.find(r=>r.symbol===a.symbol);if(!a.fired&&a.mode===mode&&r&&reached(a,r.price)){a.fired=true;changed=true;$('alert-status').textContent='Alert triggered: '+a.symbol+' '+a.direction+' '+fmt(a.target,6)}}if(changed)save()}
async function get(path,signal){const r=await fetch('https://data-api.binance.vision'+path,{signal,cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
async function refresh(){
 if(busy)return;busy=true;const id=++request;mode=$('mode').value;$('scan-status').textContent=mode==='demo'?'Generating synthetic snapshot…':'Loading Binance market snapshots…';$('scan-refresh').disabled=true;
 try{
 let next=[];
 if(mode==='demo'){next=symbols.map((s,i)=>synthetic(s,i,Date.now())).filter(Boolean)}
 else{
 controller=new AbortController();const active=controller;const timeout=setTimeout(()=>active.abort(),20000);
 try{const tickers=await get('/api/v3/ticker/24hr?symbols='+encodeURIComponent(JSON.stringify(symbols)),active.signal);
 const settled=await Promise.allSettled(symbols.map(async s=>{const t=tickers.find(t=>t.symbol===s);if(!t)throw Error('Missing ticker');const raw=await get('/api/v3/klines?symbol='+s+'&interval=1h&limit=100',active.signal);
 const candles=raw.map(a=>({c:+a[4],h:+a[2],l:+a[3],v:+a[5],closed:+a[6]<Date.now()})).filter(b=>[b.c,b.h,b.l,b.v].every(Number.isFinite)&&b.c>0&&b.l>0&&b.h>=b.c&&b.l<=b.c&&b.v>=0);
 const price=+t.lastPrice,change=+t.priceChangePercent;if(!Number.isFinite(price)||price<=0||!Number.isFinite(change))throw Error('Invalid ticker');return summarize(s,candles,{price,change})}));
 next=settled.filter(r=>r.status==='fulfilled'&&r.value).map(r=>r.value);
 }finally{clearTimeout(timeout)}
 if(!next.length)throw Error('No market snapshots available');
 }
 if(id!==request)return;rows=next;stamp=Date.now();checkAlerts();render();$('scan-status').textContent=(mode==='demo'?'Synthetic hourly data':'Binance snapshot · hourly closed-candle indicators')+' · '+rows.length+'/'+symbols.length+' markets · '+new Date(stamp).toLocaleTimeString();
 }catch(e){if(id===request){rows=[];render();$('scan-status').textContent='Scanner unavailable: '+e.message}}
 finally{if(id===request){busy=false;controller=null;$('scan-refresh').disabled=false}}
}
$('scan-refresh').onclick=refresh;$('scan-filter').onchange=render;$('scan-sort').onchange=render;
$('mode').addEventListener('change',()=>{request++;controller?.abort();controller=null;busy=false;rows=[];render();refresh()});
$('alert-symbol').replaceChildren(...symbols.map(s=>new Option(s,s)));
$('alert-add').onclick=()=>{const target=Number($('alert-target').value);if(!Number.isFinite(target)||target<=0){$('alert-status').textContent='Enter a positive target price.';return}if(alerts.length>=100){$('alert-status').textContent='Limit: 100 alerts.';return}alerts.push({symbol:$('alert-symbol').value,direction:$('alert-direction').value,target,mode:$('mode').value,fired:false});save();$('alert-status').textContent='Alert armed for next snapshot.';renderAlerts()};
setInterval(()=>{if(!document.hidden&&$('scan-auto').checked)refresh()},60000);
refresh();
