const sprawdz=require('node:assert/strict')
const {readFileSync:czytaj}=require('node:fs')
const {join:polacz}=require('node:path')
const nauka=require('../docs/learning.js')
const dziennik=require('../docs/journal.js')
const odtwarzacz=require('../docs/player-pro.js')

const strona=czytaj(polacz(__dirname,'../docs/index.html'),'utf8')
const lekcje=JSON.parse(strona.match(/const D=(\[.*?\]),arts=/)[1])
const pytania=JSON.parse(strona.match(/const prompts=(\[.*?\])/)[1].replaceAll("'",'"'))
const stan={done:[],notes:{},form:{}},postep=nauka.state(stan),filmy={}
const dzis=new Date(2026,11,29,12).getTime()
const polec=(numer,pominiete=[])=>nauka.recommend(postep,lekcje,filmy,numer,dzis,stan.done,pominiete)
sprawdz.equal(lekcje.length,28)
sprawdz.equal(pytania.length,5)
for(const [indeks,lekcja] of lekcje.entries()){
  const numer=indeks+1
  sprawdz.equal(lekcja.id,numer)
  sprawdz.equal(lekcja.clip,'IWS-'+String(numer).padStart(2,'0')+'.mp4')
  sprawdz.equal(lekcja.start,indeks?lekcje[indeks-1].end:0)
  sprawdz.ok(numer===28?lekcja.end===null:lekcja.end>lekcja.start)
  sprawdz.ok(lekcje[lekcja.related-1]&&lekcja.related!==numer)
  for(const pole of ['group','short','title','summary','detail','question','task'])sprawdz.ok(lekcja[pole].trim(),numer+' · '+pole)
  sprawdz.deepEqual(polec(numer),{id:numer,kind:'watch'})
  odtwarzacz.record(filmy,numer).watched=true
  nauka.setUnderstood(postep,numer,true,dzis)
  nauka.lesson(postep,numer).applied=true
  sprawdz.deepEqual(polec(numer),{id:numer,kind:'practice'})
  if(numer===6)stan.form[0]='Odpowiedź formularza'
  else if(numer!==28)stan.notes[numer]='Odpowiedź '+numer
  if(numer===28){
    dziennik.skip(stan,numer,dzis)
    sprawdz.equal(polec(numer,[numer]),null)
    stan.done.push(numer)
  }else sprawdz.ok(dziennik.finish(stan,numer,pytania,dzis))
}
sprawdz.equal(polec(28),null)
sprawdz.deepEqual(nauka.counts(postep,lekcje,filmy,stan.done),{watched:28,exercises:28,understood:28,applied:28})
sprawdz.deepEqual(nauka.recommend(postep,lekcje,filmy,28,dzis+86400000,stan.done),{id:1,kind:'review'})
const wpisy=dziennik.records(stan,lekcje,filmy,pytania,[])
sprawdz.equal(wpisy.length,28)
sprawdz.ok(wpisy.every(wpis=>wpis.done&&!wpis.skipped))
sprawdz.match(wpisy.find(wpis=>wpis.lesson===6).body,/Odpowiedź formularza/)
sprawdz.match(wpisy.find(wpis=>wpis.lesson===28).body,/bez zapisanej odpowiedzi/)
// Pominięcie jednej klatki przy 25 kl./s nie może podnieść wyniku nad próg 90%.
const proba={},ostatniKlip=[{id:28,start:0,end:68.978}]
odtwarzacz.sample(proba,ostatniKlip,0,62)
odtwarzacz.sample(proba,ostatniKlip,62.04,62.09)
sprawdz.ok(odtwarzacz.ratio(proba[28],68.978)<.9)
odtwarzacz.sample(proba,ostatniKlip,62,62.04)
sprawdz.ok(odtwarzacz.ratio(proba[28],68.978)>.9)
console.log('PASS ścieżka 28 lekcji, ciągłość czasów, treść, powiązania, ćwiczenia, rekomendacje i dziennik.')
