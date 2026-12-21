'use strict';
// Each worker owns a fresh in-memory SQLite database. No network database connections.
importScripts('sql-wasm.js');
onmessage=async({data:{start,query}})=>{
 let db;
 try{
  const SQL=await initSqlJs({locateFile:name=>new URL(name,self.location.href).href});
  db=new SQL.Database();
  db.run('PRAGMA foreign_keys=ON;PRAGMA temp_store=MEMORY;'+start);
  let rows=[],omitted=false;
  for(const s of db.iterateStatements(query)){
   const columns=s.getColumnNames(),values=[];
   while(s.step()){
    if(values.length>=80){omitted=true;break}
    values.push(s.get().map(v=>v==null?'NULL':String(v).slice(0,250)))
   }
   if(columns.length)rows.push({columns,values});
   else rows.push({changes:/^\s*(INSERT|UPDATE|DELETE|REPLACE)\b/i.test(s.getSQL())?db.getRowsModified():null});
   if(rows.length>=12){omitted=true;break}
  }
  postMessage({rows,omitted})
 }catch(e){postMessage({error:String(e.message||e).slice(0,500)})}finally{db?.close()}
};
