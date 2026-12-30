/* Local learning state, separate from playback and manual exercise completion. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RebornLearning=api;
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const DAYS=[1,3,7,14,30];
  function state(model){
    const s=model.learning??={};
    s.lessons??={};s.tasks??=[];s.sessions??=[];s.minutes??=10;s.active??=null;
    return s;
  }
  function lesson(s,id){return s.lessons[id]??={understood:false,applied:false,review:null};}
  function day(now=Date.now(),offset=0){
    const d=new Date(now);d.setDate(d.getDate()+offset);
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  }
  function setUnderstood(s,id,value,now=Date.now()){
    const l=lesson(s,id);l.understood=!!value;
    if(value&&!l.review)l.review={step:0,due:day(now,1),last:null};
    if(!value)l.review=null;
  }
  function review(s,id,known,now=Date.now()){
    const l=lesson(s,id),r=l.review;
    // A successful recall is self-reported, not inferred from a click or playback.
    const step=known?Math.min(DAYS.length-1,r?Math.max(0,r.step+1):0):0;
    l.understood=!!known;
    l.review={step,due:day(now,known?DAYS[step]:1),last:day(now)};
    return l.review;
  }
  function due(s,now=Date.now()){
    const today=day(now);
    return Object.entries(s.lessons).filter(([,l])=>l.review?.due&&l.review.due<=today)
      .sort((a,b)=>a[1].review.due.localeCompare(b[1].review.due)||Number(a[0])-Number(b[0])).map(([id])=>Number(id));
  }
  function counts(s,chapters,playback,done){
    return {watched:chapters.filter(x=>playback[x.id]?.watched).length,
      understood:chapters.filter(x=>s.lessons[x.id]?.understood).length,
      applied:chapters.filter(x=>s.lessons[x.id]?.applied).length,
      exercises:chapters.filter(x=>done.includes(x.id)).length};
  }
  function recommend(s,chapters,playback,current,now=Date.now(),ukonczone,pominiete=[]){
    const d=due(s,now).find(id=>chapters.some(x=>x.id===id));if(d)return {id:d,kind:'review'};
    const selected=chapters.find(x=>x.id===current);
    if(selected&&!playback[current]?.watched)return {id:current,kind:'watch'};
    const wymagaCwiczenia=numer=>!pominiete.includes(numer)&&(!s.lessons[numer]?.understood||(ukonczone&&!ukonczone.includes(numer)));
    if(selected&&wymagaCwiczenia(current))return {id:current,kind:'practice'};
    const next=chapters.find(x=>!playback[x.id]?.watched);if(next)return {id:next.id,kind:'watch'};
    const practice=chapters.find(x=>wymagaCwiczenia(x.id));if(practice)return {id:practice.id,kind:'practice'};
    const apply=chapters.find(x=>!pominiete.includes(x.id)&&!s.lessons[x.id]?.applied);return apply?{id:apply.id,kind:'practice'}:null;
  }
  function begin(s,plan,minutes,now=Date.now()){
    if(s.active)return s.active;
    if(!plan||![5,10,15,25].includes(minutes))return null;
    return s.active={...plan,minutes,started:now};
  }
  function finish(s,now=Date.now()){
    if(!s.active)return null;
    const session={...s.active,finished:now,date:day(now)};s.sessions.push(session);s.active=null;return session;
  }
  return {state,lesson,day,setUnderstood,review,due,counts,recommend,begin,finish};
});
