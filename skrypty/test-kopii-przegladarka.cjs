const sprawdz = require('node:assert/strict');
const pliki = require('node:fs');
const sciezka = require('node:path');
const http = require('node:http');
const { chromium: silnik } = require('playwright');

const katalog = process.argv[2] || sciezka.join(__dirname, '../docs');
const kanal = process.argv[3] || 'chrome';
const klucz = 'RebornAgain_playback_v1';

function uruchomSerwer() {
  const zasoby = new Map();
  for (const nazwa of ['index.html', 'media.json', 'player-pro.js', 'learning.js', 'journal.js', 'backup.js', 'przywracanie.js']) {
    zasoby.set('/' + nazwa, pliki.readFileSync(sciezka.join(katalog, nazwa)));
  }
  return http.createServer((zadanie, odpowiedz) => {
    const adres = zadanie.url === '/' ? '/index.html' : zadanie.url;
    if (zadanie.method !== 'GET' || !zasoby.has(adres)) return odpowiedz.writeHead(404).end();
    const typ = adres.endsWith('.html') ? 'text/html' : adres.endsWith('.js') ? 'text/javascript' : 'application/json';
    odpowiedz.writeHead(200, { 'Content-Type': typ + '; charset=utf-8' }).end(zasoby.get(adres));
  }).listen(0, '127.0.0.1');
}

async function stan(karta, przerwijZapis = false) {
  return karta.evaluate(async ({ klucz, przerwijZapis }) => {
    const wynik = zadanie => new Promise((zwroc, odrzuc) => {
      zadanie.onsuccess = () => zwroc(zadanie.result);
      zadanie.onerror = () => odrzuc(zadanie.error);
    });
    const baza = await wynik(indexedDB.open('RebornAgain_AC1'));
    try {
      const magazyn = baza.transaction('state', przerwijZapis ? 'readwrite' : 'readonly').objectStore('state');
      const tekst = localStorage.getItem(klucz);
      if (przerwijZapis) {
        await wynik(magazyn.put({ poprzedni: tekst }, 'cofanie-iws'));
        localStorage.setItem(klucz, '{}');
        return;
      }
      const [dane, cofanie] = await Promise.all([wynik(magazyn.get('iws')), wynik(magazyn.get('cofanie-iws'))]);
      return { dane, odtwarzanie: JSON.parse(tekst), cofanie };
    } finally { baza.close(); }
  }, { klucz, przerwijZapis });
}

function zablokujZapis({ klucz, rodzaj }) {
  if (rodzaj === 'IndexedDB') {
    const zapisz = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (dane, nazwa) {
      const wynik = zapisz.apply(this, arguments);
      if (this.name === 'state' && nazwa === 'iws') wynik.onsuccess = () => this.transaction.abort();
      return wynik;
    };
  } else {
    const zapisz = Storage.prototype.setItem;
    Storage.prototype.setItem = function (nazwa, tekst) {
      if (nazwa === klucz) throw new DOMException('Brak miejsca', 'QuotaExceededError');
      zapisz.call(this, nazwa, tekst);
    };
  }
}

async function testuj(profil, adres) {
  const bledy = [];
  profil.on('weberror', zdarzenie => bledy.push(zdarzenie.error().message));
  await profil.route('**/*', trasa => trasa.request().url().startsWith(adres) ? trasa.continue() : trasa.abort());
  const karta = await profil.newPage();
  const lekcja = strona => strona.locator('#list [aria-current="page"]');
  async function otworz(strona = karta) {
    await strona.goto(adres);
    await lekcja(strona).waitFor({ state: 'attached' });
  }
  const rozwinKopie = () => karta.click('#kopie summary');
  async function wpis(tresc) {
    await karta.click('#journalB');
    await karta.click('#newEntry');
    await karta.fill('#entryBody', tresc);
    await karta.click('#saveEntry');
    await karta.locator('#entries').getByText(tresc, { exact: true }).waitFor();
    await rozwinKopie();
  }
  const wybierz = tekst => karta.setInputFiles('#plikKopii', {
    name: 'proba.json', mimeType: 'application/json', buffer: Buffer.from(tekst)
  });
  const komunikat = wzorzec => karta.locator('#stanKopii').filter({ hasText: wzorzec }).waitFor();
  async function podglad(tekst) {
    await wybierz(tekst);
    await karta.locator('#podgladKopii').waitFor();
    sprawdz.equal(await karta.isChecked('#potwierdzenieKopii'), false);
    sprawdz.equal(await karta.isDisabled('#przywrocKopie'), true);
  }
  async function potwierdz(wzorzec) {
    await karta.check('#potwierdzenieKopii');
    await karta.click('#przywrocKopie');
    await komunikat(wzorzec);
  }
  async function sprawdzPoOdswiezeniu(oczekiwany) {
    sprawdz.deepEqual(await stan(karta), oczekiwany);
    await karta.reload();
    await lekcja(karta).waitFor({ state: 'attached' });
    sprawdz.deepEqual(await stan(karta), oczekiwany);
    sprawdz.equal(Number(await lekcja(karta).getAttribute('data-id')), oczekiwany.dane.current);
    await karta.click('#journalB');
    await rozwinKopie();
  }

  await otworz();
  const numer = Number(await lekcja(karta).getAttribute('data-id'));
  const odtwarzanie = { [numer]: { position: 12, ranges: [[0, 12]], notes: [{ id: 'znacznik', at: 7, text: 'Notatka testowa' }] } };
  // Na tej samej domenie, poza aplikacją, aby zapis przy zamknięciu karty nie nadpisał próbki.
  await karta.goto(adres + 'media.json');
  await karta.evaluate(({ klucz, odtwarzanie }) => localStorage.setItem(klucz, JSON.stringify(odtwarzanie)), { klucz, odtwarzanie });
  await otworz();
  await karta.check('#understood');
  await wpis('Zażółć gęślą jaźń');
  const zrodlo = await stan(karta);
  sprawdz.deepEqual(zrodlo.odtwarzanie, odtwarzanie);
  const pobieranie = karta.waitForEvent('download');
  await karta.click('#export');
  const tekst = pliki.readFileSync(await (await pobieranie).path(), 'utf8');
  const kopia = JSON.parse(tekst);
  sprawdz.equal(kopia.version, 2);
  sprawdz.equal(kopia.course, 'IWS-2026');
  sprawdz.ok(Number.isFinite(Date.parse(kopia.createdAt)));
  sprawdz.deepEqual(kopia.model, zrodlo.dane);
  sprawdz.deepEqual(kopia.playback, odtwarzanie);

  await karta.goto(adres + 'media.json');
  await karta.evaluate(klucz => localStorage.setItem(klucz, '{}'), klucz);
  await otworz();
  await karta.click('#next');
  await wpis('Nowszy wpis');
  await podglad(tekst);
  await karta.locator('#entries .journalEntry').filter({ hasText: 'Nowszy wpis' }).getByRole('button', { name: 'Edytuj' }).click();
  await karta.fill('#entryTitle', 'Zmiana po podglądzie');
  await karta.click('#saveEntry');
  await potwierdz(/zmieniły się od podglądu/);
  const miejscowy = await stan(karta);
  sprawdz.ok(miejscowy.dane.journal.entries.some(wpis => wpis.title === 'Zmiana po podglądzie'));
  sprawdz.notEqual(miejscowy.dane.current, numer);
  sprawdz.deepEqual(miejscowy.odtwarzanie, {});
  await wybierz('{');
  await komunikat(/poprawnym JSON/);
  sprawdz.equal(await karta.isVisible('#podgladKopii'), false);
  await podglad(tekst);
  await karta.check('#potwierdzenieKopii');
  await wybierz(JSON.stringify({ ...kopia, playback: null }));
  await komunikat(/niekompletne lub niepoprawne dane odtwarzacza/);
  sprawdz.equal(await karta.isDisabled('#przywrocKopie'), true);
  sprawdz.equal(await karta.isVisible('#podgladKopii'), false);
  sprawdz.deepEqual(await stan(karta), miejscowy);
  await podglad(tekst);
  sprawdz.deepEqual(await stan(karta), miejscowy);
  sprawdz.match(await karta.innerText('#przedKopia'), /wpisy 2/);
  sprawdz.match(await karta.innerText('#poKopii'), /wpisy 1/);
  await karta.click('#anulujKopie');
  sprawdz.equal(await karta.isVisible('#podgladKopii'), false);
  await sprawdzPoOdswiezeniu(miejscowy);

  const druga = await profil.newPage();
  await otworz(druga);
  await podglad(tekst);
  await potwierdz(/Zamknij pozostałe karty/);
  sprawdz.deepEqual(await stan(druga), miejscowy);
  await druga.close();
  await sprawdzPoOdswiezeniu(miejscowy);
  for (const rodzaj of ['localStorage', 'IndexedDB']) {
    await podglad(tekst);
    await karta.evaluate(zablokujZapis, { klucz, rodzaj });
    await potwierdz(/Zachowano poprzednie dane/);
    await sprawdzPoOdswiezeniu(miejscowy);
  }

  await podglad(tekst);
  await potwierdz(/Przywrócono/);
  await sprawdzPoOdswiezeniu(zrodlo);
  const wpisy = await karta.innerText('#entries');
  sprawdz.match(wpisy, /Zażółć gęślą jaźń/);
  sprawdz.match(wpisy, /Notatka testowa/);
  sprawdz.doesNotMatch(wpisy, /Nowszy wpis/);

  const dawne = { current: miejscowy.dane.current, done: [numer], notes: { [numer]: 'Starsza odpowiedź' }, form: {}, checks: [true, false, false] };
  await podglad(JSON.stringify({ version: 1, course: kopia.course, ...dawne }));
  sprawdz.match(await karta.innerText('#zakresKopii'), /Pozostaną bez zmian.*Moja nauka.*wpisy.*wideo/);
  await potwierdz(/Przywrócono/);
  const zachowane = { ...zrodlo, dane: { ...zrodlo.dane, ...dawne } };
  await sprawdzPoOdswiezeniu(zachowane);

  await karta.goto(adres + 'media.json');
  await stan(karta, true);
  const zablokowana = await profil.newPage();
  await zablokowana.addInitScript(zablokujZapis, { klucz, rodzaj: 'localStorage' });
  await zablokowana.goto(adres);
  await zablokowana.locator('#bladOdzyskiwania[open]').waitFor();
  await zablokowana.keyboard.press('Escape');
  sprawdz.equal(await zablokowana.isVisible('#bladOdzyskiwania'), true);
  sprawdz.equal((await stan(karta)).cofanie.poprzedni, JSON.stringify(odtwarzanie));
  await zablokowana.close();
  await otworz();
  await sprawdzPoOdswiezeniu(zachowane);

  await podglad(JSON.stringify({ version: 1, course: kopia.course, ...miejscowy.dane, playback: {} }));
  await potwierdz(/Przywrócono/);
  await sprawdzPoOdswiezeniu(miejscowy);

  // Po zamknięciu drugiej karty jej nowszych wpisów nie wolno po cichu zastąpić.
  const nowsza = await profil.newPage();
  await otworz(nowsza);
  await nowsza.click('#next');
  const aktualny = await stan(nowsza);
  await nowsza.close();
  sprawdz.notEqual(aktualny.dane.current, miejscowy.dane.current);
  await podglad(tekst);
  await potwierdz(/innej karcie/);
  const pytanie = karta.waitForEvent('dialog');
  const eksport = karta.click('#export');
  const ostrzezenie = await pytanie;
  sprawdz.match(ostrzezenie.message(), /kopię ratunkową/);
  await ostrzezenie.dismiss();
  await eksport;
  await karta.keyboard.press('Escape');
  await karta.click('#learnB');
  await karta.fill('#taskText', 'Zadanie z nieaktualnej karty');
  await karta.click('#addTask');
  await karta.locator('#learnDash [role="alert"]').filter({ hasText: /Nie zapisano zmian/ }).waitFor();
  sprawdz.deepEqual(await stan(karta), aktualny);
  sprawdz.deepEqual(bledy, []);
}

(async () => {
  const serwer = uruchomSerwer();
  let przegladarka;
  try {
    await require('node:events').once(serwer, 'listening');
    przegladarka = await silnik.launch({ channel: kanal });
    const profil = await przegladarka.newContext();
    profil.setDefaultTimeout(7000);
    await testuj(profil, 'http://127.0.0.1:' + serwer.address().port + '/');
    console.log('OK (' + kanal + ') — eksport i import v2/v1, anulowanie, błędny plik, dwie karty, awarie zapisu i odzyskanie danych.');
  } finally {
    serwer.close();
    await przegladarka?.close();
  }
})().catch(blad => { console.error(blad); process.exitCode = 1; });
