// SPDX-License-Identifier: GPL-3.0-or-later
export const emptyAccount=()=>({cash:10000,positions:{},orders:[],history:[],realized:0,fees:0,curve:[],nextId:1});
const positive=x=>Number.isFinite(x)&&x>0;
export function metrics(a){const values=Object.values(a.positions);const invested=values.reduce((s,p)=>s+p.qty*p.mark,0);return {equity:a.cash+invested,unrealized:values.reduce((s,p)=>s+p.qty*(p.mark-p.avg),0),invested}}
export function fill(a,o,p,t){
 if(!positive(p)||!positive(o.qty)||!['BUY','SELL'].includes(o.side)||!Number.isFinite(o.fee)||o.fee<0||o.fee>10)throw Error('Invalid fill');
 const v=a.positions[o.symbol]||{qty:0,avg:0,mark:p,stop:0,take:0},gross=p*o.qty,fee=gross*o.fee/100;
 if(!Number.isFinite(gross+fee)||a.history.length>=10000)throw Error('Order or history limit exceeded');
 let realized=0;
 if(o.side==='BUY'){if(gross+fee>a.cash+1e-9)throw Error('Insufficient virtual cash');a.cash=Math.max(0,a.cash-gross-fee);v.avg=(v.avg*v.qty+gross+fee)/(v.qty+o.qty);v.qty+=o.qty}
 else{if(o.qty>v.qty)throw Error('Insufficient holdings');realized=gross-fee-v.avg*o.qty;a.cash+=gross-fee;v.qty-=o.qty;a.realized+=realized}
 v.mark=p;if(v.qty>1e-12)a.positions[o.symbol]=v;else delete a.positions[o.symbol];a.fees+=fee;
 a.history.push({id:o.id, time:t,symbol:o.symbol,side:o.side,type:o.type,qty:o.qty,price:p,fee,realized});return realized;
}
export function submit(a,{symbol,side,type,qty,target,fee},price,time){
 if(!/^[A-Z0-9]{2,20}$/.test(symbol)||!['BUY','SELL'].includes(side)||!['market','limit','stop'].includes(type)||!positive(qty)||!Number.isFinite(fee)||fee<0||fee>10||(type!=='market'&&!positive(target)))throw Error('Invalid order');
 if(type!=='market'&&a.orders.length>=100)throw Error('Pending order limit reached');
 const o={id:a.nextId,symbol,side,type,qty,target:type==='market'?null:target,fee,created:time};
 if(type==='market')fill(a,o,price,time);else a.orders.push(o);a.nextId++;return o;
}
export function cancel(a,id){const i=a.orders.findIndex(o=>o.id===id);if(i<0)return false;a.orders.splice(i,1);return true}
export function tick(a,symbol,price,time,protectFee=0){
 if(!positive(price))return [];
 const events=[],v=a.positions[symbol];
 if(v){v.mark=price;const reason=v.stop>0&&price<=v.stop?'Stop loss':v.take>0&&price>=v.take?'Take profit':null;if(reason){try{submit(a,{symbol,side:'SELL',type:'market',qty:v.qty,fee:v.protectFee??protectFee},price,time);events.push(reason+' filled')}catch(e){events.push(reason+': '+e.message)}}}
 for(const o of [...a.orders]){if(o.symbol!==symbol)continue;const hit=o.type==='limit'?(o.side==='BUY'?price<=o.target:price>=o.target):(o.side==='BUY'?price>=o.target:price<=o.target);if(!hit)continue;
 try{fill(a,o,price,time);events.push('Order '+o.id+' filled')}catch(e){events.push('Order '+o.id+' rejected: '+e.message)}cancel(a,o.id)}
 return events;
}
export function protect(a,symbol,stop,take,fee){const p=a.positions[symbol];if(!p)throw Error('No open position');if(![stop,take,fee].every(Number.isFinite)||stop<0||take<0||fee<0||fee>10||(stop&&stop>=p.mark)||(take&&take<=p.mark))throw Error('Stop must be below mark and target above mark; zero disables');Object.assign(p,{stop,take,protectFee:fee})}
export function recordEquity(a,time){const value=metrics(a).equity;const last=a.curve.at(-1);if(!last||time-last.t>=60000)a.curve.push({t:time,value});else last.value=value;a.curve=a.curve.slice(-500)}
export function csv(a){return ['id,time,symbol,side,type,qty,price,fee,realized',...a.history.map(t=>[t.id,new Date(t.time).toISOString(),t.symbol,t.side,t.type,t.qty,t.price,t.fee,t.realized].join(','))].join('\n')}
