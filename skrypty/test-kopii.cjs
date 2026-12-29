const sprawdz = require('node:assert/strict');
const kopie = require('../docs/backup.js');
const nauka = require('../docs/learning.js');
const dziennik = require('../docs/journal.js');
const film = require('../docs/player-pro.js');

const poczatek = {current:2,done:[1],notes:{1:'Moja odpowiedź'},form:{0:'Dawny wpis'},checks:[true,false,true]};
const stan = structuredClone(poczatek);
const odtwarzacz = {};
const teraz = new Date('2026-12-29T12:00:00Z');
const nagranie = film.record(odtwarzacz,1);
film.sample(odtwarzacz,[{id:1,start:0,end:90}],0,12);
nagranie.position = 12;
nagranie.notes.push({id:'p',at:10,text:'Zakładka'});
nagranie.watched = false;
const postep = nauka.state(stan);
nauka.setUnderstood(postep,1,true,+teraz);
nauka.begin(postep,{kind:'review',id:1},10,+teraz);
nauka.finish(postep,+teraz+600000);
nauka.begin(postep,{kind:'watch',id:2},5,+teraz+600001);
dziennik.update(stan,1,'action','Następny krok',+teraz);
dziennik.taskFromAction(stan,1,postep.tasks,()=>'t');
dziennik.saveEntry(stan,{body:'Prywatna treść',title:'Wpis',lesson:1,tags:'test'},+teraz);

const tekst = kopie.create(stan,odtwarzacz,teraz);
const dane = JSON.parse(tekst);
sprawdz.equal(dane.createdAt,teraz.toISOString());
sprawdz.deepEqual(kopie.parse(tekst),{model:stan,playback:odtwarzacz,sourceVersion:2});

// Wersja v1 zmieniała zawartość na etapach 03–05, bez zmiany numeru.
for (const [model,playback] of [[poczatek,undefined],[poczatek,odtwarzacz],
    [{...poczatek,learning:postep},odtwarzacz],[stan,odtwarzacz]]) {
  const poprzednia = JSON.stringify({version:1,course:'IWS-2026',...model,playback});
  sprawdz.deepEqual(kopie.parse(poprzednia),{model,playback,sourceVersion:1});
}
sprawdz.throws(()=>kopie.parse(JSON.stringify({version:1,course:'IWS-2026',...stan})),/odtwarzacza/);
for (const uszkodz of [
  x=>x.version=3, x=>x.course='obcy', x=>delete x.createdAt, x=>x.createdAt='wczoraj',
  x=>delete x.model, x=>delete x.playback, x=>delete x.model.journal, x=>delete x.model.learning,
  x=>x.model.current=29, x=>x.model.done=[1,1], x=>x.model.notes['01']='a',
  x=>x.model.form[5]='a', x=>x.model.checks.pop(), x=>x.model.learning.sessions=[null],
  x=>x.model.learning.active.id=0, x=>x.model.learning.active.kind='inne',
  x=>x.model.learning.lessons[1].review.due='2026-02-29',
  x=>x.model.learning.tasks.push(x.model.learning.tasks[0]),
  x=>delete x.model.learning.tasks[0].lesson, x=>x.model.journal.entries[0].tags=[3],
  x=>x.model.journal.exercises[1].due='2026-11-31', x=>delete x.model.journal.entries[0].body,
  x=>x.playback[1].position=-1, x=>delete x.playback[1].notes[0].id,
  x=>x.playback[1].ranges=[[2,1]], x=>x.playback[1].ranges=[[1,4],[3,5]],
  x=>x.playback[1].notes[0].at=null, x=>x.playback[1].watched='tak'
]) {
  const zmienione = structuredClone(dane);
  uszkodz(zmienione);
  sprawdz.throws(()=>kopie.parse(JSON.stringify(zmienione)),String(uszkodz));
}
sprawdz.throws(()=>kopie.parse('{'),/JSON/);
sprawdz.throws(()=>kopie.parse(tekst.replace('"notes":{','"notes":{"__proto__":"x",')));
const odleglyTermin = structuredClone(stan);
odleglyTermin.journal.exercises[1].due = '10000-01-01';
sprawdz.deepEqual(kopie.parse(kopie.create(odleglyTermin,{})).model,odleglyTermin);
sprawdz.throws(()=>kopie.parse('ą'.repeat(kopie.limit/2+1)),/zbyt duży/);
sprawdz.throws(()=>kopie.create(stan,{1:{position:Infinity,ranges:[],notes:[]}}));
console.log('PASS kopie: eksport z modułów aplikacji, cztery warianty v1, v2, błędne i niekompletne dane oraz limit bajtów.');
