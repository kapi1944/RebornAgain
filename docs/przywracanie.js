/* Stan kursu jest w IndexedDB, a postęp odtwarzacza w localStorage.
   Przed zmianą drugiego magazynu zapisujemy w pierwszym dane do cofnięcia. */
const przywracanie = (() => {
  'use strict';
  const odtwarzacz = 'RebornAgain_playback_v1';
  const cofanie = 'cofanie-iws';
  const karty = 'RebornAgain-karty';
  const blokada = 'RebornAgain-odtwarzanie-kopii';
  const konflikt = 'Dane zmieniły się w innej karcie. Wyeksportuj bieżące wpisy i odśwież stronę.';
  let ostatniKurs, ostatniOdtwarzacz, zablokowane = false;

  function otworz(){
    return new Promise((sukces, blad) => {
      const zadanie = indexedDB.open('RebornAgain_AC1', 1);
      zadanie.onupgradeneeded = () => zadanie.result.createObjectStore('state');
      zadanie.onsuccess = () => sukces(zadanie.result);
      zadanie.onerror = () => blad(zadanie.error);
    });
  }

  function transakcja(baza, tryb, wykonaj){
    return new Promise((sukces, blad) => {
      const zapis = baza.transaction('state', tryb);
      const magazyn = zapis.objectStore('state');
      let wynik, powod;
      zapis.oncomplete = () => sukces(wynik);
      zapis.onabort = () => blad(powod || zapis.error || new Error('Zapis przerwany.'));
      // Odczyt i ewentualny zapis muszą należeć do tej samej transakcji.
      const kurs = magazyn.get('iws');
      const znacznik = magazyn.get(cofanie);
      znacznik.onsuccess = () => {
        try { wynik = wykonaj(magazyn, kurs.result, znacznik.result); }
        catch (bladZapisu) { powod = bladZapisu; zapis.abort(); }
      };
    });
  }

  function cofnij(baza){
    return transakcja(baza, 'readwrite', (magazyn, kurs, zapis) => {
      if (zapis) {
        if (localStorage.getItem(odtwarzacz) !== zapis.poprzedni) {
          if (zapis.poprzedni === null) localStorage.removeItem(odtwarzacz);
          else localStorage.setItem(odtwarzacz, zapis.poprzedni);
        }
        magazyn.delete(cofanie);
      }
      return kurs;
    });
  }

  function zatrzymaj(){
    zablokowane = true;
    document.getElementById('bladOdzyskiwania').showModal();
  }

  async function wczytaj(){
    const baza = await otworz().catch(() => null);
    let kurs;
    if (baza) {
      try { kurs = await cofnij(baza); }
      catch { zatrzymaj(); return; }
    }
    ostatniKurs = JSON.stringify(kurs);
    let postep = {};
    try {
      ostatniOdtwarzacz = localStorage.getItem(odtwarzacz);
      if (ostatniOdtwarzacz !== null) {
        const dane = JSON.parse(ostatniOdtwarzacz);
        if (!RebornBackup.odtwarzanie(dane)) throw new Error();
        postep = dane;
      }
    } catch { ostatniOdtwarzacz = undefined; }
    return {baza, kurs, postep};
  }

  function rozpocznij(){
    if (!navigator.locks) return wczytaj();
    // Karta dołącza przed odczytem. Nowe karty czekają na koniec przywracania.
    return new Promise((sukces, blad) => {
      navigator.locks.request(karty, {mode:'shared'}, async () => {
        const koniec = new Promise(zakoncz => window.addEventListener('pagehide', zakoncz, {once:true}));
        sukces(await navigator.locks.request(blokada, wczytaj));
        await koniec;
      }).catch(blad);
    });
  }

  function sprawdz(kurs, zapis){
    if (zapis || JSON.stringify(kurs) !== ostatniKurs) throw new Error(konflikt);
  }

  function sprawdzZapis(baza){
    return transakcja(baza, 'readonly', (_, kurs, zapis) => {
      sprawdz(kurs, zapis);
      if (localStorage.getItem(odtwarzacz) !== ostatniOdtwarzacz) throw new Error(konflikt);
    });
  }

  async function zapiszKurs(baza, stan){
    const kopia = structuredClone(stan);
    await transakcja(baza, 'readwrite', (magazyn, kurs, zapis) => {
      sprawdz(kurs, zapis);
      magazyn.put(kopia, 'iws');
    });
    ostatniKurs = JSON.stringify(kopia);
  }

  function zapiszOdtwarzacz(postep){
    if (zablokowane) return;
    if (ostatniOdtwarzacz === undefined) throw new Error('Pamięć odtwarzacza jest niedostępna lub uszkodzona.');
    const tekst = JSON.stringify(postep);
    if (tekst === (ostatniOdtwarzacz ?? '{}')) return;
    if (localStorage.getItem(odtwarzacz) !== ostatniOdtwarzacz) throw new Error(konflikt);
    localStorage.setItem(odtwarzacz, tekst);
    ostatniOdtwarzacz = tekst;
  }

  async function zastap(baza, stan, postep){
    if (!baza || !navigator.locks || ostatniOdtwarzacz === undefined || zablokowane)
      throw new Error('Przywracanie wymaga dostępu do pamięci przeglądarki i blokady kart (HTTPS lub localhost).');
    await navigator.locks.request(blokada, async () => {
      const {held} = await navigator.locks.query();
      if (held.filter(wpis => wpis.name === karty).length !== 1)
        throw new Error('Zamknij pozostałe karty RebornAgain i spróbuj ponownie.');
      const tekst = JSON.stringify(postep);
      let przygotowano = false;
      try {
        await transakcja(baza, 'readwrite', (magazyn, kurs, zapis) => {
          sprawdz(kurs, zapis);
          if (localStorage.getItem(odtwarzacz) !== ostatniOdtwarzacz) throw new Error(konflikt);
          magazyn.put({poprzedni:ostatniOdtwarzacz}, cofanie);
        });
        przygotowano = true;
        localStorage.setItem(odtwarzacz, tekst);
        await transakcja(baza, 'readwrite', (magazyn, kurs, zapis) => {
          if (!zapis || JSON.stringify(kurs) !== ostatniKurs) throw new Error(konflikt);
          magazyn.put(stan, 'iws');
          magazyn.delete(cofanie);
        });
        ostatniKurs = JSON.stringify(stan);
        ostatniOdtwarzacz = tekst;
      } catch (blad) {
        if (przygotowano) {
          try { await cofnij(baza); }
          catch { zatrzymaj(); throw new Error('Odśwież stronę, aby dokończyć odzyskiwanie.'); }
        }
        if (blad.message === konflikt) throw blad;
        throw new Error('Nie udało się zapisać kopii. Zachowano poprzednie dane.');
      }
    });
  }
  return {rozpocznij, zapiszKurs, zapiszOdtwarzacz, zastap, sprawdzZapis,
    get zablokowane(){ return zablokowane; },
    get brakOdtwarzacza(){ return ostatniOdtwarzacz === undefined; }};
})();
