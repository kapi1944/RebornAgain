/* Format kopii Inner War Saga. Bez dostępu do magazynów przeglądarki. */
(function(korzen, fabryka){
  const kopie = fabryka();
  if (typeof module === 'object' && module.exports) module.exports = kopie;
  else korzen.RebornBackup = kopie;
})(globalThis, function(){
  'use strict';
  const limit = 20 * 1024 * 1024;
  const obiekt = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const pola = (x, nazwy) => obiekt(x) && Object.keys(x).every(k => nazwy.includes(k));
  const tekst = x => typeof x === 'string';
  const niepusty = x => tekst(x) && x.trim().length > 0;
  const flaga = x => typeof x === 'boolean';
  const sekundy = x => Number.isFinite(x) && x >= 0;
  const znacznik = x => Number.isSafeInteger(x) && x >= 0 && x <= 8640000000000000;
  const lekcja = x => Number.isInteger(x) && x >= 1 && x <= 28;
  function dzien(x){
    if (!tekst(x) || !/^\d{4,6}-\d{2}-\d{2}$/.test(x)) return false;
    const [rok, miesiac, numer] = x.split('-').map(Number);
    const data = new Date(0);
    data.setUTCFullYear(rok, miesiac-1, numer);
    return rok > 0 && data.getUTCFullYear() === rok && data.getUTCMonth() === miesiac-1 && data.getUTCDate() === numer;
  }
  const mapa = (x, sprawdz) => obiekt(x) && Object.entries(x).every(([klucz, wartosc]) =>
    lekcja(+klucz) && String(+klucz) === klucz && sprawdz(wartosc));
  const lista = (x, sprawdz) => Array.isArray(x) && x.every(sprawdz) &&
    new Set(x.map(wpis => wpis.id)).size === x.length;

  function sesja(x, zakonczona){
    const wymagane = ['kind','id','minutes','started'];
    return pola(x, zakonczona ? [...wymagane,'finished','date'] : wymagane) &&
      ['watch','practice','review'].includes(x.kind) && lekcja(x.id) &&
      [5,10,15,25].includes(x.minutes) && znacznik(x.started) &&
      (!zakonczona || (znacznik(x.finished) && dzien(x.date)));
  }

  function postep(x){
    if (!pola(x, ['understood','applied','review']) || !flaga(x.understood) || !flaga(x.applied)) return false;
    const r = x.review;
    return r === null || (pola(r, ['step','due','last']) && Number.isInteger(r.step) &&
      r.step >= 0 && r.step <= 4 && dzien(r.due) && (r.last === null || dzien(r.last)));
  }

  function nauka(x){
    return pola(x, ['lessons','tasks','sessions','minutes','active']) && mapa(x.lessons, postep) &&
      lista(x.tasks, t => pola(t, ['id','lesson','text','done']) && niepusty(t.id) &&
        lekcja(t.lesson) && niepusty(t.text) && flaga(t.done)) &&
      Array.isArray(x.sessions) && x.sessions.every(s => sesja(s, true)) &&
      [5,10,15,25].includes(x.minutes) && (x.active === null || sesja(x.active, false));
  }

  function dziennik(x){
    return pola(x, ['exercises','entries']) &&
      mapa(x.exercises, e => pola(e, ['insight','action','due','result','updated','skipped']) &&
        tekst(e.insight) && tekst(e.action) && tekst(e.result) && (e.due === '' || dzien(e.due)) &&
        znacznik(e.updated) && flaga(e.skipped)) &&
      lista(x.entries, e => pola(e, ['id','title','body','lesson','tags','created','updated']) &&
        niepusty(e.id) && niepusty(e.title) && niepusty(e.body) && (e.lesson === null || lekcja(e.lesson)) &&
        Array.isArray(e.tags) && e.tags.every(tekst) && znacznik(e.created) && znacznik(e.updated));
  }

  function kurs(x, starsza){
    return pola(x, ['current','done','notes','form','checks','learning','journal']) &&
      lekcja(x.current) && Array.isArray(x.done) && x.done.every(lekcja) &&
      new Set(x.done).size === x.done.length && mapa(x.notes, tekst) &&
      obiekt(x.form) && Object.entries(x.form).every(([k,v]) => /^[0-4]$/.test(k) && tekst(v)) &&
      Array.isArray(x.checks) && x.checks.length === 3 && x.checks.every(flaga) &&
      ((starsza && x.learning === undefined) || nauka(x.learning)) &&
      ((starsza && x.journal === undefined) || dziennik(x.journal));
  }

  function odtwarzanie(x){
    return mapa(x, r => pola(r, ['position','ranges','notes','watched']) && sekundy(r.position) &&
      (r.watched === undefined || flaga(r.watched)) && Array.isArray(r.ranges) &&
      r.ranges.every((para,i) => Array.isArray(para) && para.length === 2 && para.every(sekundy) &&
        para[0] < para[1] && (!i || r.ranges[i-1][1] <= para[0])) &&
      lista(r.notes, n => pola(n, ['id','at','text']) && niepusty(n.id) && sekundy(n.at) && tekst(n.text)));
  }

  function odczytaj(tresc){
    if (!tekst(tresc)) throw new Error('Nie można odczytać kopii jako tekstu.');
    if (tresc.length > limit || new TextEncoder().encode(tresc).length > limit)
      throw new Error('Plik kopii jest zbyt duży (limit 20 MiB).');
    let dane;
    try { dane = JSON.parse(tresc); }
    catch { throw new Error('Plik nie jest poprawnym JSON-em.'); }
    if (!obiekt(dane) || dane.course !== 'IWS-2026') throw new Error('To nie jest kopia kursu Inner War Saga.');
    const {version, course, playback, ...reszta} = dane;
    const starsza = version === 1;
    if (!starsza && version !== 2) throw new Error('Nieobsługiwana wersja kopii.');
    if (!starsza && (!pola(reszta, ['model','createdAt']) || !tekst(reszta.createdAt) ||
        !Number.isFinite(Date.parse(reszta.createdAt)) || new Date(reszta.createdAt).toISOString() !== reszta.createdAt))
      throw new Error('Nieprawidłowy nagłówek kopii v2.');
    const stan = starsza ? reszta : reszta.model;
    if (!kurs(stan, starsza) || (stan.journal && !stan.learning))
      throw new Error('Kopia zawiera niekompletne lub niepoprawne dane nauki i dziennika.');
    // Eksport sprzed etapu 03 nie miał żadnej z trzech nowszych sekcji.
    if (!(starsza && !stan.learning && playback === undefined) && !odtwarzanie(playback))
      throw new Error('Kopia zawiera niekompletne lub niepoprawne dane odtwarzacza.');
    return {model:stan, playback, sourceVersion:version};
  }

  function utworz(stan, odtwarzacz, teraz = new Date()){
    const tresc = JSON.stringify({version:2, course:'IWS-2026', createdAt:teraz.toISOString(),
      model:stan, playback:odtwarzacz});
    odczytaj(tresc);
    return tresc;
  }
  return {parse:odczytaj, create:utworz, limit, odtwarzanie};
});
