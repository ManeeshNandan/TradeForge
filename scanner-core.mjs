// SPDX-License-Identifier: GPL-3.0-or-later
// Snapshot scanner: no trading recommendations; all indicators use closed candles.
export function summarize(symbol, candles, ticker){
 const closed=candles.filter(b=>b.closed), x=closed.map(b=>b.c);
 if(x.length<27)return null;
 const ema=(n)=>{let a=x[0];return x.map(p=>a+= (p-a)*2/(n+1))};
 const fast=ema(9), slow=ema(21), last=x.length-1;
 let g=0,l=0;for(let i=1;i<=14;i++){const d=x[i]-x[i-1];g+=Math.max(0,d)/14;l+=Math.max(0,-d)/14}
 for(let i=15;i<x.length;i++){const d=x[i]-x[i-1];g=(g*13+Math.max(0,d))/14;l=(l*13+Math.max(0,-d))/14}
 const rsi=l===0?(g===0?50:100):100-100/(1+g/l);
 const prev=closed.slice(-21,-1), average=prev.reduce((s,b)=>s+b.v,0)/prev.length;
 const volume=average>0?closed.at(-1).v/average:0;
 const cross=fast[last]>slow[last]&&fast[last-1]<=slow[last-1]?'Bullish':fast[last]<slow[last]&&fast[last-1]>=slow[last-1]?'Bearish':'—';
 const breakout=x[last]>Math.max(...prev.map(b=>b.h))?'Above high':x[last]<Math.min(...prev.map(b=>b.l))?'Below low':'—';
 return {symbol,price:ticker.price,change:ticker.change,rsi,volume,cross,breakout};
}
export const matches=(r,f)=>f==='all'||(f==='oversold'&&r.rsi<=30)||(f==='overbought'&&r.rsi>=70)||(f==='cross'&&r.cross!=='—')||(f==='volume'&&r.volume>=2)||(f==='breakout'&&r.breakout!=='—');
export const reached=(a,p)=>a.direction==='above'?p>=a.target:p<=a.target;
export function synthetic(symbol,index,now){
 const bases=[65000,3500,150,600,2,.8,.15,30,15,5],base=bases[index],end=Math.floor(now/3600000)*3600000;
 let price=base;const candles=[];
 for(let i=0;i<72;i++){const o=price;price*=1+Math.sin((end/3600000-72+i)*.73+index)*.004+Math.cos(i*.15+index)*.003;const c=price; candles.push({o,c,h:Math.max(o,c)*1.001,l:Math.min(o,c)*.999,v:100+80*(1+Math.sin(i*1.3+index)),closed:true})}
 return summarize(symbol,candles,{price,change:(price/candles[48].o-1)*100});
}
