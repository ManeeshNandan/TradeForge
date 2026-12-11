// SPDX-License-Identifier: GPL-3.0-or-later
const pdf=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
export function cdf(x){const a=Math.abs(x),t=1/(1+.2316419*a),p=1-pdf(a)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x<0?1-p:p}
export function price({spot:S,strike:K,years:T,rate:r,vol:v,type}){
 if(![S,K,T,r,v].every(Number.isFinite)||S<=0||K<=0||T<0||T>100||v<0||v>10||Math.abs(r)>1||!['call','put'].includes(type))throw Error('Invalid option inputs');
 const sign=type==='call'?1:-1,D=K*Math.exp(-r*T);
 if(T===0||v===0)return {price:Math.max(0,sign*(S-D)),delta:null,gamma:null,theta:null,vega:null,rho:null};
 const d1=(Math.log(S/K)+(r+v*v/2)*T)/(v*Math.sqrt(T)),d2=d1-v*Math.sqrt(T);
 return {price:Math.max(0,sign*(S*cdf(sign*d1)-D*cdf(sign*d2))),delta:sign*cdf(sign*d1),gamma:pdf(d1)/(S*v*Math.sqrt(T)),theta:(-S*pdf(d1)*v/(2*Math.sqrt(T))-sign*r*D*cdf(sign*d2))/365,vega:S*pdf(d1)*Math.sqrt(T)/100,rho:sign*D*T*cdf(sign*d2)/100};
}
export function implied(input,premium){
 const low=price({...input,vol:0}).price,high=input.type==='call'?input.spot:input.strike*Math.exp(-input.rate*input.years);
 if(!Number.isFinite(premium)||input.years<=0||premium<low-1e-8||premium>=high)throw Error('Premium outside theoretical bounds or expiry is zero');
 if(Math.abs(premium-low)<1e-8)return 0;
 let a=0,b=10;if(price({...input,vol:b}).price<premium)throw Error('Implied volatility exceeds model range');
 for(let i=0;i<80;i++){const m=(a+b)/2;if(price({...input,vol:m}).price<premium)a=m;else b=m}return (a+b)/2;
}
export function payoff(legs,s){return legs.reduce((sum,l)=>sum+l.qty*(Math.max(0,l.type==='call'?s-l.strike:l.strike-s)-l.premium),0)}
export function analyze(legs){
 if(!Array.isArray(legs)||!legs.length||legs.length>12||legs.some(l=>!['call','put'].includes(l.type)||![l.strike,l.premium,l.qty].every(Number.isFinite)||l.strike<=0||l.premium<0||l.qty===0||Math.abs(l.qty)>1000000))throw Error('Invalid strategy legs');
 const xs=[0,...new Set(legs.map(l=>l.strike))].sort((a,b)=>a-b),ys=xs.map(s=>payoff(legs,s)),slope=legs.filter(l=>l.type==='call').reduce((s,l)=>s+l.qty,0),roots=[];
 for(let i=0;i<xs.length-1;i++){if(Math.abs(ys[i])<1e-9)roots.push(xs[i]);if(ys[i]*ys[i+1]<0)roots.push(xs[i]-ys[i]*(xs[i+1]-xs[i])/(ys[i+1]-ys[i]))}
 const last=ys.at(-1),x=xs.at(-1);if(Math.abs(last)<1e-9)roots.push(x);if(slope&&-last/slope>0)roots.push(x-last/slope);
 const flatZero=ys.some((y,i)=>i>0&&Math.abs(y)<1e-9&&Math.abs(ys[i-1])<1e-9)||(!slope&&Math.abs(last)<1e-9);
 return {maxProfit:slope>0?Infinity:Math.max(...ys),maxLoss:slope<0?Infinity:Math.max(0,-Math.min(...ys)),breakevens:roots,flatZero,netDebit:legs.reduce((s,l)=>s+l.qty*l.premium,0),knots:xs};
}
