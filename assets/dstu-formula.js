// Recursive descent for a deliberately small spreadsheet language. No eval.
(()=>{
'use strict';
window.KVFormula=(source,grid)=>{
 const fail=s=>{throw Error(s)};
 let rest=source.trim().replace(/^=/,'').trim(),tok='';
 const next=()=>{
  const m=rest.match(/^(?:\$?[A-Z]\$?\d+|\d+(?:[.,]\d+)?|[A-ZА-ЯЁ]+|"(?:[^"]|"")*"|<>|>=|<=|[()+*/^;:=<>-])/iu);
  if(!m&&rest)fail('Неизвестный фрагмент «'+rest.slice(0,18)+'»');
  tok=m?.[0]||'';if(!tok.startsWith('"'))tok=tok.toUpperCase();rest=rest.slice(tok.length).trimStart()
 };
 const take=x=>{if(tok!==x)return false;next();return true};
 const need=x=>{if(!take(x))fail('Ожидается «'+x+'»')};
 const cell=()=>{
  let t=tok.replaceAll('$','');if(!/^[A-C][1-5]$/.test(t))fail('Выбери ячейку в пределах A1:C5');
  next();return [+t[1]-1,t.charCodeAt(0)-65]
 };
 const num=v=>typeof v==='number'?v:fail('В арифметике нужно число');
 function atom(){
  const s=tok;
  if(take('-')){const a=atom();return ()=>-num(a())}
  if(take('+'))return atom();
  if(take('(')){const a=expr();need(')');return a}
  if(/^\d/.test(s)){next();return ()=>Number(s.replace(',','.'))}
  if(s[0]==='"'){next();return ()=>s.slice(1,-1).replaceAll('""','"')}
  if(/\d/.test(s)){
   let [r,c]=cell();if(!take(':'))return ()=>grid[r][c];
   let [b,d]=cell();
   return ()=>grid.slice(Math.min(r,b),Math.max(r,b)+1).flatMap(row=>row.slice(Math.min(c,d),Math.max(c,d)+1))
  }
  if(!s)fail('Добавь значение или ссылку');
  next();need('(');let a=[expr()];while(take(';'))a.push(expr());need(')');
  const fn=({СУММ:'SUM',СРЗНАЧ:'AVERAGE',МИН:'MIN',МАКС:'MAX',СЧЁТ:'COUNT',ЕСЛИ:'IF',СЧЁТЕСЛИ:'COUNTIF'})[s]||s;
  if(fn==='IF'){
   if(a.length!==3)fail('ЕСЛИ принимает условие и два результата');
   return ()=>a[0]()?a[1]():a[2]()
  }
  if(fn==='COUNTIF'){
   if(a.length!==2)fail('СЧЁТЕСЛИ принимает диапазон и критерий');
   return ()=>{let [,op,x]=String(a[1]()).match(/^(>=|<=|<>|>|<|=)?(.*)$/);return [a[0]()].flat().filter(v=>binary(op||'=',v,isNaN(+x)?x:+x)).length}
  }
  return ()=>{
   const n=a.flatMap(f=>f()).filter(x=>typeof x==='number'),sum=n.reduce((x,y)=>x+y,0);
   switch(fn){
    case 'SUM':return sum;case 'COUNT':return n.length;case 'AVERAGE':return n.length?sum/n.length:fail('Нет чисел для среднего');
    case 'MIN':return n.length?Math.min(...n):0;case 'MAX':return n.length?Math.max(...n):0;
    default:fail('Функция '+s+' пока не поддерживается')
   }
  }
 }
 function binary(op,x,y){
  if(Array.isArray(x)||Array.isArray(y))fail('Передай диапазон в функцию');
  switch(op){
   case '=':return x===y;case '<>':return x!==y;case '<=':return x<=y;case '>=':return x>=y;case '<':return x<y;case '>':return x>y;
   case '+':return num(x)+num(y);case '-':return num(x)-num(y);case '*':return num(x)*num(y);case '/':return num(y)?num(x)/y:fail('Деление на ноль');case '^':return num(x)**num(y)
  }
 }
 const prec={'=':1,'<>':1,'>':1,'<':1,'>=':1,'<=':1,'+':2,'-':2,'*':3,'/':3,'^':4};
 function expr(min=1){
  let a=atom();while(prec[tok]>=min){let op=tok,prev=a;next();let right=expr(prec[op]+1);a=()=>binary(op,prev(),right())}
  return a
 }
 next();let f=expr();if(tok)fail('Лишний фрагмент «'+tok+'»');let v=f();
 if(Array.isArray(v))fail('Передай диапазон в функцию');
 if(typeof v==='number'&&!Number.isFinite(v))fail('Проверь числа и степень');
 return v
};
})();
