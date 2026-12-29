# Etapy 08–09 — wideo, konta i synchronizacja

Materiał do decyzji właściciela według [planu wdrożeń](PLAN_WDROZEN.md). Warianty nie wymagają włączonego komputera w domu. Wybór i uruchomienie usług pozostają otwarte.

**Przed wysłaniem nagrań** potwierdzić zakres praw do kopii w chmurze, konwersji, kopii zapasowych i odtwarzania przez zamierzonych odbiorców ([prawo autorskie, art. 17 i 50](https://eli.gov.pl/api/acts/DU/2025/24/text/O/D20250024.pdf)). Do wyjaśnienia praw korzystać z importu lokalnego. Próby zdalne wykonywać na własnym materiale testowym.

## 08 — prywatne wideo

Pomiar lokalny obejmuje 28 lekcji, łącznie około 125 min. Oryginały zajmują 1,518 GB, wersje 720p i 480p odpowiednio 0,348 i 0,209 GB. Razem to 2,075 GB. Przykład miesięczny zakłada 10 pełnych odtworzeń, czyli ok. 1250 min lub 15,18 GB oryginałów bez powtórek i buforowania.

Cenniki sprawdzono 29.12.2026 UTC. Kwoty w USD miesięcznie, bez podatków, domeny, poczty, dodatkowych kopii i pracy administratora. To szacunki przy małym ruchu. Transfer wideo biegnie bezpośrednio od dostawcy do odtwarzacza.

| Wariant | Koszt w przykładzie | Ograniczenia |
| --- | --- | --- |
| [Cloudflare R2 Standard](https://developers.cloudflare.com/r2/pricing/) z gotowymi MP4 | **0** w puli 10 GB, 1 mln operacji klasy A i 10 mln klasy B. Transfer wychodzący bez opłat. | Jakość wybiera odtwarzacz lub użytkownik. [Podpisane adresy](https://developers.cloudflare.com/r2/api/s3/presigned-urls/) wymagają domeny S3 dostawcy. Dla aplikacji na własnej domenie skonfigurować [CORS](https://developers.cloudflare.com/r2/buckets/cors/). |
| [Supabase Storage](https://supabase.com/docs/guides/storage/buckets/fundamentals) z MP4 | **0 dodatkowo** przy Pro z etapu 09. [Pakiet](https://supabase.com/pricing) obejmuje 100 GB plików i 250 GB transferu bez pamięci podręcznej, potem 0,09 USD/GB tego transferu. | Prywatny zasobnik. [Smart CDN](https://supabase.com/docs/guides/storage/cdn/smart-cdn) może zwracać plik po wygaśnięciu linku do końca ważności kopii w pamięci podręcznej. Free ma 1 GB i [limit 50 MB na plik](https://supabase.com/docs/guides/storage/uploads/file-limits). |
| [Cloudflare Stream](https://developers.cloudflare.com/stream/pricing/) | **ok. 6,25**. Pakiet 1000 min pojemności za 5 i 0,001 za każdą dostarczoną minutę. Buforowanie też jest płatne. | Wysyła się tylko oryginały. [Automatyczna jakość](https://developers.cloudflare.com/stream/) na słabszych łączach. Wymusić [podpisane tokeny](https://developers.cloudflare.com/stream/viewing-videos/securing-your-stream/) i sprawdzić obsługę HLS w odtwarzaczu PRO. |

## 09 — aplikacja na własnej domenie

| Wariant | Koszt przed dodaniem wideo | Odpowiedzialność |
| --- | --- | --- |
| Zarządzany Next.js na Vercel oraz [Supabase Pro](https://supabase.com/pricing) | **25** za jeden projekt Micro z [Vercel Hobby](https://vercel.com/pricing) przy osobistym, niekomercyjnym użyciu zgodnym z [regulaminem](https://vercel.com/legal/terms). Z [Vercel Pro](https://vercel.com/docs/plans/pro-plan) od **45**. | Supabase Auth, PostgreSQL, [reguły dostępu do wierszy](https://supabase.com/docs/guides/database/postgres/row-level-security) według konta, codzienne kopie bazy przez 7 dni. Potrzebna [poczta do obsługi kont](https://supabase.com/docs/guides/auth/auth-smtp). Supabase Free do prób może zostać wstrzymany po tygodniu bezczynności. |
| Własny serwer w chmurze z Next.js, PostgreSQL i [Better Auth](https://better-auth.com/docs/adapters/postgresql) | Przykładowy [DigitalOcean Droplet](https://www.digitalocean.com/pricing/droplets) 2 GiB, 1 vCPU za 12 oraz [tygodniowa kopia serwera](https://www.digitalocean.com/pricing/backups) za 20% ceny, razem **14,40**. | Jeden punkt awarii. Administrator odpowiada za [serwer pośredniczący](https://nextjs.org/docs/app/guides/self-hosting), aktualizacje, pocztę, monitoring i osobne kopie bazy. Wydajność wymaga próby. |

**Rekomendacja warunkowa.** Przy małej grupie i braku administratora rozważyć wariant zarządzany z prywatnym Storage, jeśli testy potwierdzą, że czas odebrania dostępu mieści się w ustalonym limicie. Przy niższym budżecie i zapewnionej administracji rozważyć serwer z R2. Gdy problemem okaże się płynność na telefonie, porównać Stream na tym samym łączu. Z wariantem zarządzanym koszt wyniesie wtedy ok. 31,25 lub 51,25 USD.

## Kolejność prac niezależna od dostawcy

1. **Zachować wersję roboczą.** Na publicznym [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) zostawić tylko publiczne treści i dane przykładowe. Bez MP4, kopii, sekretów i prywatnych adresów w repozytorium lub `docs/media.json`. Po sprawdzeniu kopii z etapu 06 i funkcji z 07 przenosić widoki pojedynczo do równoległej aplikacji Next.js + React + TypeScript. Porównywać postęp, dziennik i odtwarzanie wszystkich 28 lekcji z wersją roboczą.
2. **Chronić dostęp już w pilocie 08.** Najpierw minimalne logowanie z 09, własna domena z HTTPS i [bezpieczna sesja](https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/Cookies). [Serwer sprawdza uprawnienia](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) do wpisu i lekcji przy każdym żądaniu danych oraz przed wydaniem czasowego linku do nagrania. Link można przekazać dalej. Jeśli trzeba od razu blokować kolejne pobrania, sprawdzać sesję i prawa do każdego fragmentu oraz ponownie wycenić transfer. [Nie zapisywać](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) tokenów ani treści dziennika w logach.
3. **Przenieść dane za zgodą.** Nowa domena [nie odczyta pamięci poprzedniej](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy). Sprawdzić, czy kopia ze starej przeglądarki obejmuje stan z IndexedDB i postęp z `localStorage`. Pominąć uprawnienia do lokalnego folderu. Po walidacji pokazać konto, zakres i konflikty. Import lokalny oraz wysłanie na serwer zatwierdzać osobno. Zachować oryginał. Dziennik domyślnie lokalny.
4. **Zapisywać najpierw lokalnie.** W IndexedDB rozdzielić dane i kolejki według kont. Po powrocie sieci pobierać zmiany i ponawiać zapisy z tym samym identyfikatorem oraz wersją bazową. Serwer odrzuca duplikaty. Scalać obejrzane przedziały tej samej wersji lekcji bez podwójnego liczenia. Przy równoczesnej edycji lub usunięciu wpisu zachować obie wersje do decyzji użytkownika. Pokazać liczbę oczekujących zmian.
5. **Przed uruchomieniem sprawdzić dostęp i odzyskiwanie.** Na Windows i Androidzie sprawdzić dwa konta, odmowę dostępu do cudzego wpisu, wylogowanie i [odzyskanie konta](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) z unieważnieniem sesji. Przetestować przewijanie MP4 ([Range i 206](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Range_requests)), odnowienie linku i wznowienie z zapisanej pozycji po utracie sieci. Przy niedostępnym nagraniu zaoferować ponowienie i import lokalny. Odtworzyć bazę oraz osobno pliki z szyfrowanych kopii poza serwerem ([kopia bazy nie obejmuje Storage](https://supabase.com/docs/guides/platform/backups)). W razie błędu zatrzymać synchronizację, zachować kolejki i wrócić do ostatniej sprawdzonej wersji.

## Decyzje właściciela przed wdrożeniem

- Kto może oglądać nagrania, na jakiej podstawie i jak szybko trzeba odbierać dostęp?
- Jaki jest miesięczny limit kosztów, próg alarmu i kto odpowiada za utrzymanie?
- Jaką domenę ma mieć aplikacja i czy pliki też muszą być na własnej domenie?
- Co wolno synchronizować, w jakim regionie przechowywać dane, jak długo trzymać kopie i ile ostatnich zmian można utracić?
