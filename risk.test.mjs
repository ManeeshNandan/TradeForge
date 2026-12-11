import test from 'node:test';
import assert from 'node:assert/strict';
import {sizing,analyze,validNote} from './risk-core.mjs';
test('position sizing respects loss budget and cash cap',()=>{const r=sizing({capital:10000,risk:1,entry:100,stop:95,target:110,fee:0});assert.equal(r.qty,20);assert.equal(r.loss,100);assert.equal(r.ratio,2);const c=sizing({capital:10000,risk:100,entry:100,stop:99,target:110,fee:1});assert.ok(c.cost<=10000+1e-8)});
test('fees increase risk and reduce reward',()=>{const r=sizing({capital:10000,risk:1,entry:100,stop:95,target:110,fee:1});assert.ok(r.qty<20);assert.ok(r.ratio<2)});
test('invalid long prices rejected',()=>assert.throws(()=>sizing({capital:10000,risk:1,entry:100,stop:105,target:110})));
test('daily P/L and streaks',()=>{const t=Date.UTC(2026,0,1);const history=[10,20,-30,-40,0,5].map((realized,i)=>({side:'SELL',realized,time:t+i}));const a=analyze({cash:100,positions:{},history},t);assert.equal(a.today,-35);assert.equal(a.maxWin,2);assert.equal(a.maxLoss,2);assert.equal(a.closed,6)});
test('protected and unprotected exposures',()=>{const a=analyze({cash:100,history:[],positions:{A:{qty:2,mark:100,stop:90},B:{qty:1,mark:50,stop:0}}});assert.equal(a.exposure,250);assert.equal(a.stopRisk,20);assert.equal(a.unprotected,50);assert.equal(a.equity,350)});
test('journal validation',()=>{const n={id:'1',date:'2026-01-01',text:'Review',tags:'test',mood:'calm',trade:''};assert.ok(validNote(n));assert.ok(!validNote({...n,text:''}))});
