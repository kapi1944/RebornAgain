/* Private journal and exercises. Existing answers in model.notes/model.form remain canonical. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RebornJournal=api;
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const trim=v=>typeof v==='string'?v.trim():'';
  const labels={exercise:'Ćwiczenie',note:'Wpis',video:'Notatka wideo',task:'Zadanie'};
  function state(model){const j=model.journal??={};j.exercises??={};j.entries??=[];return j;}
  function exercise(model,id){return state(model).exercises[id]??={insight:'',action:'',due:'',result:'',updated:0,skipped:false};}
  function update(model,id,field,value,now=Date.now()){
    if(!['insight','action','due','result'].includes(field))return false;
    const e=exercise(model,id);e[field]=String(value??'');e.updated=now;e.skipped=false;return true;
  }
  function touch(model,id,now=Date.now()){const e=exercise(model,id);e.updated=now;e.skipped=false;}
  function answer(model,id,prompts){
    return id===6?prompts.map((q,i)=>trim(model.form?.[i])?q+'\n'+trim(model.form[i]):'').filter(Boolean).join('\n\n'):trim(model.notes?.[id]);
  }
  function exerciseBody(model,id,prompts){
    const e=state(model).exercises[id]||{};
    return [answer(model,id,prompts),...([['Wniosek','insight'],['Następny krok','action'],['Termin sprawdzenia','due'],['Rezultat','result']].map(([label,key])=>trim(e[key])?label+': '+trim(e[key]):''))].filter(Boolean).join('\n\n');
  }
  function hasResponse(model,id,prompts){const e=state(model).exercises[id]||{};return !!(answer(model,id,prompts)||trim(e.insight)||trim(e.action)||trim(e.result));}
  function finish(model,id,prompts,now=Date.now()){
    if(!hasResponse(model,id,prompts))return false;
    touch(model,id,now);if(!model.done.includes(id))model.done.push(id);return true;
  }
  function skip(model,id,now=Date.now()){const e=exercise(model,id);e.skipped=true;e.updated=now;}
  function saveEntry(model,draft,now=Date.now()){
    const body=trim(draft.body),title=trim(draft.title);if(!body)return null;
    const j=state(model),id=draft.id||'entry-'+now+'-'+Math.random().toString(36).slice(2);
    const old=j.entries.find(x=>x.id===id);
    const value={id,title:title||'Wpis bez tytułu',body,lesson:draft.lesson||null,tags:[...new Set(String(draft.tags||'').split(',').map(x=>x.trim()).filter(Boolean))].slice(0,12),created:old?.created??now,updated:now};
    if(old)Object.assign(old,value);else j.entries.push(value);return value;
  }
  function removeEntry(model,id){const j=state(model);j.entries=j.entries.filter(x=>x.id!==id);}
  function taskFromAction(model,id,tasks,makeId){
    const action=trim(exercise(model,id).action);if(!action)return null;
    let previous=tasks.find(t=>t.lesson===id&&trim(t.text)===action);
    if(previous)return {task:previous,created:false};
    const task={id:makeId(),lesson:id,text:action,done:false};tasks.push(task);return {task,created:true};
  }
  function records(model,chapters,playback,prompts,tasks){
    const j=state(model),out=[];
    for(const x of chapters){
      const e=j.exercises[x.id],body=exerciseBody(model,x.id,prompts);
      const ukonczone=model.done.includes(x.id);
      if(body||e?.skipped||ukonczone)out.push({id:'exercise-'+x.id,kind:'exercise',lesson:x.id,title:x.short,body:body||(ukonczone?'Ukończono bez zapisanej odpowiedzi.':'Ćwiczenie pominięte.'),updated:e?.updated||0,due:e?.due||'',result:e?.result||'',done:ukonczone,skipped:!ukonczone&&!!e?.skipped});
      for(const [i,n] of (playback[x.id]?.notes||[]).entries())out.push({id:'video-'+x.id+'-'+(n.id??i),kind:'video',lesson:x.id,title:x.short,body:trim(n.text)||'Zakładka',at:n.at,updated:0});
    }
    for(const e of j.entries)out.push({...e,kind:'note'});
    for(const t of tasks)out.push({id:'task-'+t.id,kind:'task',lesson:t.lesson,title:chapters.find(x=>x.id===t.lesson)?.short||'Zadanie',body:t.text,done:!!t.done,updated:0});
    return out.sort((a,b)=>(b.updated||0)-(a.updated||0)||(a.lesson||99)-(b.lesson||99));
  }
  function filter(rows,{kind='all',lesson='all',query=''}={}){
    const q=trim(query).toLocaleLowerCase('pl');
    return rows.filter(x=>(kind==='all'||x.kind===kind)&&(lesson==='all'||(lesson==='none'?!x.lesson:String(x.lesson)===String(lesson)))&&(!q||[x.title,x.body,...(x.tags||[]),labels[x.kind]].join(' ').toLocaleLowerCase('pl').includes(q)));
  }
  function due(rows,today){return rows.filter(x=>x.kind==='exercise'&&x.due&&x.due<=today&&!trim(x.result));}
  function markdown(rows){
    return ['# RebornAgain — Dziennik','',...rows.flatMap(x=>['## '+labels[x.kind]+' · '+x.title, x.lesson?'Lekcja: '+x.lesson:'Wpis ogólny',...(x.tags?.length?['Tagi: '+x.tags.join(', ')]:[]),...(x.kind==='video'&&Number.isFinite(x.at)?['Czas: '+Math.floor(x.at/60)+':'+String(Math.floor(x.at%60)).padStart(2,'0')]:[]),'',x.body,''])].join('\n');
  }
  return {state,exercise,update,touch,answer,exerciseBody,hasResponse,finish,skip,saveEntry,removeEntry,taskFromAction,records,filter,due,markdown,labels};
});
