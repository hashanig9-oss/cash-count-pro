export const NOTES=[20000,10000,5000,2000,1000,500];
export const COINS=[200,100,50,20,10,5];
export const ALL=[...NOTES,...COINS].sort((a,b)=>a-b);
export const fmt=c=>(c/100).toFixed(2).replace('.',',')+' €';
export function parseEuro(s){s=String(s).trim().replace(',','.');if(!s)return 0;
 if(!/^\d+(\.\d{1,2})?$/.test(s))return null;return Math.round(Number(s)*100)}
export function totals(q,tip=0){
 const sum=list=>list.reduce((t,v)=>t+v*(q[v]||0),0);
 const notes=sum(NOTES),coins=sum(COINS),total=notes+coins;
 return{notes,coins,total,tip,net:total-tip}}
export const validQty=n=>Number.isInteger(n)&&n>=0&&n<=100000;
