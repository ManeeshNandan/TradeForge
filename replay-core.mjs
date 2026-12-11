// SPDX-License-Identifier: GPL-3.0-or-later
import {series,evaluate} from './strategy-core.mjs';
import {emptyAccount,submit,metrics} from './paper-core.mjs';
export function interpret(bars){
 const a=series(bars).at(-1);if(!a)return {trend:'No data',momentum:'No data',volume:'No data',strength:null,details:[]};
 const trend=a.ema21===null?'Insufficient history':a.ema9>a.ema21?'Upward EMA alignment':a.ema9<a.ema21?'Downward EMA alignment':'Neutral EMA alignment';
 const momentum=a.rsi14===null?'Insufficient history':a.rsi14>=70?'RSI elevated':a.rsi14<=30?'RSI depressed':'RSI midrange';
 const volume=a.volumeRatio===null?'Insufficient history':a.volumeRatio>=2?'Elevated relative volume':'Normal / low relative volume';
 const strength=a.ema21===null?null:Math.abs(a.ema9-a.ema21)/a.ema21*100;
 return {trend,momentum,volume,strength,details:[a.rsi14===null?'RSI needs 15 closes.':'RSI 14: '+a.rsi14.toFixed(2),a.volumeRatio===null?'Volume comparison needs 21 candles.':'Volume / preceding 20 average: '+a.volumeRatio.toFixed(2)+'x','EMA separation is a descriptive measure, not a forecast.']};
}
export function createReplay(bars,warmup=30){
 if(!Array.isArray(bars)||bars.length<2||bars.length>100000||bars.some((b,i)=>![b.t,b.o,b.h,b.l,b.c,b.v].every(Number.isFinite)||b.o<=0||b.c<=0||b.l<=0||b.h<Math.max(b.o,b.c)||b.l>Math.min(b.o,b.c)||b.v<0||(i&&b.t<=bars[i-1].t)))throw Error('Need valid ordered OHLCV history');
 const data=bars.map(b=>({...b}));let index=Math.min(data.length-2,Math.max(0,warmup-1)),account=emptyAccount(),pending=null;
 return {get visible(){return data.slice(0,index+1).map(b=>({...b}))},get progress(){return {shown:index+1,total:data.length,done:index===data.length-1}},get pending(){return pending?{...pending}:null},get account(){return JSON.parse(JSON.stringify(account))},
 queue(side,qty,fee){if(index===data.length-1)throw Error('Replay ended');if(pending)throw Error('One pending order allowed');if(!['BUY','SELL'].includes(side)||!Number.isFinite(qty)||qty<=0||!Number.isFinite(fee)||fee<0||fee>10)throw Error('Invalid replay order');pending={side,qty,fee}},
 cancel(){pending=null},
 step(){if(index===data.length-1)return 'Replay ended';const b=data[++index];let message='Candle advanced';if(pending){try{submit(account,{...pending,symbol:'REPLAY',type:'market'},b.o,b.t);message='Filled at next candle open'}catch(e){message='Rejected: '+e.message}pending=null}if(account.positions.REPLAY)account.positions.REPLAY.mark=b.c;account.curve.push({t:b.t,value:metrics(account).equity});return message},
 signal(strategy){return evaluate(strategy,this.visible).at(-1)},
 stats(){return metrics(account)}};
}
