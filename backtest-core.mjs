// SPDX-License-Identifier: GPL-3.0-or-later
import {evaluate} from './strategy-core.mjs';
export function backtest(strategy,bars,config){
 const {capital,allocation,fee,slippage,stop,take}=config;
 if(![capital,allocation,fee,slippage,stop,take].every(Number.isFinite)||capital<=0||allocation<=0||allocation>100||fee<0||fee>10||slippage<0||slippage>10||stop<0||stop>=100||take<0||take>1000)throw Error('Invalid simulation settings');
 if(!Array.isArray(bars)||bars.length<2||bars.length>100000||bars.some((b,i)=>![b.t,b.o,b.h,b.l,b.c,b.v].every(Number.isFinite)||b.o<=0||b.c<=0||b.l<=0||b.h<Math.max(b.o,b.c)||b.l>Math.min(b.o,b.c)||b.v<0||(i&&b.t<=bars[i-1].t)))throw Error('Invalid or insufficient OHLCV history');
 const signals=evaluate(strategy,bars),f=fee/100,s=slippage/100;
 let cash=capital,pos=null,fees=0,peak=capital,maxDD=0;const trades=[],equity=[];
 function open(b){const price=b.o*(1+s),budget=cash*allocation/100,qty=budget/(price*(1+f));if(qty<=0)return;const cost=qty*price,charge=cost*f;cash-=cost+charge;fees+=charge;pos={t:b.t,price,qty,cost:cost+charge}}
 function close(b,raw,reason){const price=raw*(1-s),gross=pos.qty*price,charge=gross*f;cash+=gross-charge;fees+=charge;trades.push({entryTime:pos.t,exitTime:b.t,entryPrice:pos.price,exitPrice:price,qty:pos.qty,pnl:gross-charge-pos.cost,reason});pos=null}
 for(let i=0;i<bars.length;i++){const b=bars[i],sig=signals[i-1];let exited=false;
 // A signal observed at the preceding close executes at the current open.
 if(pos){const sl=stop?pos.price*(1-stop/100):0,tp=take?pos.price*(1+take/100):Infinity;
 if(b.o<=sl){close(b,b.o,'Stop gap');exited=true}else if(b.o>=tp){close(b,b.o,'Target gap');exited=true}else if(sig?.exit){close(b,b.o,'Exit rule');exited=true}}
 if(!pos&&!exited&&sig?.entry&&!sig.exit)open(b);
 if(pos){const sl=stop?pos.price*(1-stop/100):0,tp=take?pos.price*(1+take/100):Infinity;
 // Unknown intrabar ordering: stop first when both levels are touched.
 if(b.l<=sl)close(b,Math.min(b.o,sl),'Stop loss');else if(b.h>=tp)close(b,Math.max(b.o,tp),'Take profit')}
 if(i===bars.length-1&&pos)close(b,b.c,'End of data');
 const value=cash+(pos?pos.qty*b.c:0);peak=Math.max(peak,value);maxDD=Math.max(maxDD,(peak-value)/peak*100);equity.push({t:b.t,value,drawdown:(peak-value)/peak*100});
 }
 const wins=trades.filter(t=>t.pnl>0),losses=trades.filter(t=>t.pnl<0),profit=wins.reduce((a,t)=>a+t.pnl,0),loss=-losses.reduce((a,t)=>a+t.pnl,0);
 const returns=equity.map((e,i)=>e.value/(i?equity[i-1].value:capital)-1),mean=returns.reduce((a,b)=>a+b,0)/returns.length,sd=Math.sqrt(returns.reduce((a,b)=>a+(b-mean)**2,0)/returns.length);
 const interval=(bars.at(-1).t-bars[0].t)/(bars.length-1),regular=interval>0&&bars.every((b,i)=>!i||Math.abs(b.t-bars[i-1].t-interval)<1);
 const sharpe=regular&&sd>0?mean/sd*Math.sqrt(365.25*86400000/interval):null;
 const benchmark=capital/(bars[0].o*(1+s)*(1+f))*bars.at(-1).c*(1-s)*(1-f);
 return {capital,final:cash,returnPct:(cash/capital-1)*100,benchmarkPct:(benchmark/capital-1)*100,maxDD,winRate:trades.length?wins.length/trades.length*100:null,profitFactor:loss>0?profit/loss:null,sharpe,fees,trades,equity};
}
