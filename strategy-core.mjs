// SPDX-License-Identifier: GPL-3.0-or-later
export const fields=['close','ema9','ema21','rsi14','volumeRatio'];
export const operators=['gt','lt','gte','lte','crossUp','crossDown'];
export function validate(s){
 if(!s||typeof s.name!=='string'||!s.name.trim()||s.name.length>80)return false;
 return ['entry','exit'].every(k=>['all','any'].includes(s[k+'Mode'])&&Array.isArray(s[k])&&s[k].length>=1&&s[k].length<=8&&s[k].every(r=>r&&fields.includes(r.left)&&operators.includes(r.op)&&(fields.includes(r.right)||typeof r.right==='number'&&Number.isFinite(r.right))));
}
export function series(bars){
 let e9,e21,g=0,l=0;
 return bars.map((b,i)=>{
 const p=b.c;
 e9=i===0?p:e9+(p-e9)*2/10;e21=i===0?p:e21+(p-e21)*2/22;
 if(i>0){const d=p-bars[i-1].c;if(i<=14){g+=Math.max(0,d)/14;l+=Math.max(0,-d)/14}else{g=(g*13+Math.max(0,d))/14;l=(l*13+Math.max(0,-d))/14}}
 const prev=bars.slice(Math.max(0,i-20),i),avg=prev.reduce((a,b)=>a+b.v,0)/prev.length;
 return {close:p,ema9:i>=8?e9:null,ema21:i>=20?e21:null,rsi14:i>=14?(l===0?(g===0?50:100):100-100/(1+g/l)):null,volumeRatio:i>=20&&avg>0?b.v/avg:null};
 });
}
export function ruleMatches(r,now,prev){
 const value=(row,k)=>typeof k==='number'?k:row?.[k];
 const a=value(now,r.left),b=value(now,r.right);
 if(!Number.isFinite(a)||!Number.isFinite(b))return false;
 switch(r.op){case 'gt':return a>b;case 'lt':return a<b;case 'gte':return a>=b;case 'lte':return a<=b;
 case 'crossUp':case 'crossDown':{const c=value(prev,r.left),d=value(prev,r.right);if(!Number.isFinite(c)||!Number.isFinite(d))return false;return r.op==='crossUp'?c<=d&&a>b:c>=d&&a<b}default:return false}
}
export function evaluate(s,bars){
 if(!validate(s))throw Error('Invalid strategy');
 const values=series(bars);
 return values.map((v,i)=>{const match=k=>{const a=s[k].map(r=>ruleMatches(r,v,values[i-1]));return s[k+'Mode']==='all'?a.every(Boolean):a.some(Boolean)};return {t:bars[i].t,entry:match('entry'),exit:match('exit')}});
}
export const presets={
 trend:{name:'EMA crossover',entryMode:'all',exitMode:'all',entry:[{left:'ema9',op:'crossUp',right:'ema21'}],exit:[{left:'ema9',op:'crossDown',right:'ema21'}]},
 mean:{name:'RSI mean reversion',entryMode:'all',exitMode:'all',entry:[{left:'rsi14',op:'crossUp',right:30}],exit:[{left:'rsi14',op:'gte',right:70}]},
 volume:{name:'Volume and trend',entryMode:'all',exitMode:'any',entry:[{left:'volumeRatio',op:'gte',right:2},{left:'close',op:'gt',right:'ema21'}],exit:[{left:'close',op:'crossDown',right:'ema21'}]}
};
