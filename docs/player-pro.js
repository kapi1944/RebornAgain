/* RebornAgain: local, per-lesson playback state. No media or notes leave the device. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.RebornPlayerPro=api;
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function record(data,id){
    const key=String(id);
    return data[key]??={position:0,ranges:[],notes:[]};
  }
  function mergeRanges(ranges,start,end){
    if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return ranges;
    const all=[...ranges,[start,end]].sort((a,b)=>a[0]-b[0]),out=[];
    for(const range of all){
      const last=out.at(-1);
      if(last&&range[0]<=last[1]+.05)last[1]=Math.max(last[1],range[1]);
      else out.push([...range]);
    }
    return out;
  }
  function ratio(r,duration){
    if(!r||!Number.isFinite(duration)||duration<=0)return 0;
    return clamp(r.ranges.reduce((s,[a,b])=>s+Math.max(0,clamp(b,0,duration)-clamp(a,0,duration)),0)/duration,0,1);
  }
  function partAt(parts,time){
    return parts.find((p,i)=>time>=p.start&&(time<p.end||(i===parts.length-1&&time<=p.end)))||null;
  }
  function sample(data,parts,start,end){
    if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return;
    for(const p of parts){
      const a=Math.max(start,p.start),b=Math.min(end,p.end);
      if(b>a){const r=record(data,p.id);r.ranges=mergeRanges(r.ranges,a-p.start,b-p.start);}
    }
  }
  function saneResume(r,duration){
    return r&&Number.isFinite(r.position)&&r.position>=0&&r.position<duration-.5?r.position:0;
  }
  function formatTime(s){
    s=Math.max(0,Math.floor(s||0));
    const h=Math.floor(s/3600),m=Math.floor(s/60)%60,sec=s%60;
    return (h?h+':':'')+String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0');
  }
  return {clamp,record,mergeRanges,ratio,partAt,sample,saneResume,formatTime};
});
