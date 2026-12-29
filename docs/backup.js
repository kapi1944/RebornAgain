/* Backup format parsing and validation. This module never writes browser storage. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RebornBackup=api;
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const finite=x=>typeof x==='number'&&Number.isFinite(x);
  const id=x=>Number.isInteger(x)&&x>=1&&x<=28;
  const map=(x,fn)=>object(x)&&Object.entries(x).every(([k,v])=>id(Number(k))&&String(Number(k))===k&&fn(v));
  const optional=(x,fn)=>x===undefined||fn(x);
  const strings=x=>object(x)&&Object.values(x).every(v=>typeof v==='string');
  const str=x=>typeof x==='string';
  const bool=x=>typeof x==='boolean';
  function validModel(m){
    if(!object(m)||!id(m.current)||!Array.isArray(m.done)||!m.done.every(id)||!strings(m.notes)||!strings(m.form)||!Array.isArray(m.checks)||!m.checks.every(bool))return false;
    if(!optional(m.learning,s=>object(s)&&optional(s.lessons,l=>map(l,v=>object(v)&&optional(v.understood,bool)&&optional(v.applied,bool)&&optional(v.review,r=>r===null||(object(r)&&Number.isInteger(r.step)&&str(r.due)&&optional(r.last,x=>x===null||str(x))))))&&optional(s.tasks,a=>Array.isArray(a)&&a.every(t=>object(t)&&str(t.text)&&optional(t.lesson,id)&&optional(t.done,bool)))&&optional(s.sessions,Array.isArray)&&optional(s.minutes,finite)&&optional(s.active,x=>x===null||object(x))))return false;
    if(!optional(m.journal,j=>object(j)&&optional(j.exercises,e=>map(e,v=>object(v)&&['insight','action','due','result'].every(k=>optional(v[k],str))&&optional(v.updated,finite)&&optional(v.skipped,bool)))&&optional(j.entries,a=>Array.isArray(a)&&a.every(e=>object(e)&&str(e.id)&&str(e.title)&&str(e.body)&&optional(e.lesson,x=>x===null||id(x))&&optional(e.tags,x=>Array.isArray(x)&&x.every(str))&&optional(e.created,finite)&&optional(e.updated,finite)))))return false;
    return true;
  }
  function validPlayback(p){return map(p,r=>object(r)&&finite(r.position)&&r.position>=0&&Array.isArray(r.ranges)&&r.ranges.every(a=>Array.isArray(a)&&a.length===2&&a.every(finite)&&a[0]>=0&&a[1]>a[0])&&Array.isArray(r.notes)&&r.notes.every(n=>object(n)&&finite(n.at)&&n.at>=0&&str(n.text))&&optional(r.watched,bool));}
  function parse(text){
    if(typeof text!=='string')throw new Error('Nie można odczytać kopii jako tekstu.');
    if(text.length>20*1024*1024)throw new Error('Plik kopii jest zbyt duży (limit 20 MB).');
    let data;try{data=JSON.parse(text)}catch{throw new Error('Plik nie jest poprawnym JSON-em.');}
    if(!object(data)||data.course!=='IWS-2026')throw new Error('To nie jest kopia kursu Inner War Saga.');
    let model,playback;
    if(data.version===1){const {version,course,playback:p,...m}=data;model=m;playback=p;}
    else if(data.version===2){model=data.model;playback=data.playback;}
    else throw new Error('Nieobsługiwana wersja kopii.');
    if(!validModel(model))throw new Error('Kopia zawiera niekompletne lub niepoprawne dane nauki i dziennika.');
    if(!validPlayback(playback))throw new Error('Kopia zawiera niekompletne lub niepoprawne dane odtwarzacza.');
    return {model,playback,sourceVersion:data.version};
  }
  function create(model,playback,now=new Date()){
    const data={version:2,course:'IWS-2026',createdAt:now.toISOString(),model,playback};
    const text=JSON.stringify(data,null,2);parse(text);return text;
  }
  return {parse,create};
});
