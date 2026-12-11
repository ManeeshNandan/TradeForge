// SPDX-License-Identifier: GPL-3.0-or-later
export function sizing({capital,risk,entry,stop,target,fee=0}){
 if(![capital,risk,entry,stop,target,fee].every(Number.isFinite)||capital<=0||risk<=0||risk>100||stop<=0||entry<=stop||target<=entry||fee<0||fee>10)throw Error('Require positive capital, long entry above stop, target above entry and valid risk/fee percentages');
 const f=fee/100,loss=entry*(1+f)-stop*(1-f),gain=target*(1-f)-entry*(1+f);
 const budget=capital*risk/100,qty=Math.min(budget/loss,capital/(entry*(1+f)));
 return {qty,budget,cost:qty*entry*(1+f),loss:qty*loss,gain:qty*gain,ratio:gain/loss};
}
export const utcDay=t=>new Date(t).toISOString().slice(0,10);
export function analyze(account,now=Date.now()){
 const daily={},sells=account.history.filter(t=>t.side==='SELL').sort((a,b)=>a.time-b.time);
 let wins=0,losses=0,winStreak=0,lossStreak=0,maxWin=0,maxLoss=0;
 for(const t of sells){const d=utcDay(t.time);daily[d]=(daily[d]||0)+t.realized;if(t.realized>0){wins++;winStreak++;lossStreak=0}else if(t.realized<0){losses++;lossStreak++;winStreak=0}else{winStreak=0;lossStreak=0}maxWin=Math.max(maxWin,winStreak);maxLoss=Math.max(maxLoss,lossStreak)}
 let exposure=0,stopRisk=0,unprotected=0;
 for(const p of Object.values(account.positions)){exposure+=p.qty*p.mark;if(p.stop>0)stopRisk+=Math.max(0,p.mark-p.stop*(1-(p.protectFee||0)/100))*p.qty;else unprotected+=p.qty*p.mark}
 return {daily,today:daily[utcDay(now)]||0,wins,losses,closed:sells.length,winRate:sells.length?wins/sells.length*100:null,maxWin,maxLoss,exposure,stopRisk,unprotected,equity:account.cash+exposure};
}
export function validNote(n){return !!n&&typeof n.id==='string'&&n.id.length<=100&&typeof n.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(n.date)&&typeof n.text==='string'&&n.text.trim().length>0&&n.text.length<=2000&&typeof n.tags==='string'&&n.tags.length<=120&&['calm','focused','anxious','impulsive','other'].includes(n.mood)&&typeof n.trade==='string'&&n.trade.length<=40}
