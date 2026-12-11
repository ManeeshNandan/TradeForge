import test from 'node:test';
import assert from 'node:assert/strict';
import {summarize,matches,reached,synthetic} from './scanner-core.mjs';
const candles=Array.from({length:40},(_,i)=>({c:100+i,h:100.5+i,l:99.5+i,v:100,closed:true}));
test('rising candles produce RSI 100 and high breakout',()=>{const r=summarize('TEST',candles,{price:139,change:2});assert.equal(r.rsi,100);assert.equal(r.breakout,'Above high');assert.equal(r.volume,1);assert.ok(matches(r,'overbought'));assert.ok(!matches(r,'oversold'))});
test('open candle excluded',()=>{const r=summarize('TEST',[...candles,{c:1,h:2,l:1,v:10000,closed:false}],{price:139,change:2});assert.equal(r.rsi,100);assert.equal(r.volume,1)});
test('short history rejected',()=>assert.equal(summarize('TEST',candles.slice(0,10),{price:1,change:0}),null));
test('inclusive alert thresholds',()=>{assert.ok(reached({direction:'above',target:10},10));assert.ok(reached({direction:'below',target:10},9));assert.ok(!reached({direction:'above',target:10},9))});
test('synthetic rows finite',()=>{for(let i=0;i<10;i++){const r=synthetic('TEST',i,1700000000000);assert.ok(r.price>0);assert.ok(r.rsi>=0&&r.rsi<=100)}});
