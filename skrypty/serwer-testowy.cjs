const pliki = require('node:fs');
const sciezka = require('node:path');
const http = require('node:http');

function uruchomSerwer(katalog) {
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

module.exports = uruchomSerwer;
