# Korekta przejścia 12 → 13

**Nowa granica to 00:58:39,240 (3 519 240 ms).** W porównaniu z wersją opisaną w [audycie 07](AUDYT_07.md) rozdział 13 zaczyna się o 2,380 s wcześniej. Poprzednie cięcie o 00:58:41,620 wypadało przy początku słowa „chcę”. Nowe trafia w pauzę po „jednostki składowe”, przed oddechem i pełnym zdaniem „I teraz nie chodzi o to…”. W źródle odcinek poniżej −43 dB trwa od 00:58:39,144 do 00:58:39,355. Cięcie pokrywa się z początkiem klatki.

| Lekcja | Początek w filmie | Koniec wyłączny | Dźwięk | MP4 | Klatki |
| --- | --- | --- | ---: | ---: | ---: |
| 12 · Pętla działania | 00:53:42,310 | 00:58:39,240 | 296,930 s | 296,930 s | 7423 |
| 13 · Bloki treningowe | 00:58:39,240 | 01:02:24,010 | 224,770 s | 224,800 s | 5620 |

Obie lekcje obejmują łącznie 521,700 s źródła bez luki i powtórzenia. W 12 pierwsza klatka zaczyna się 10 ms po początku dźwięku, zgodnie z osią filmu. W 13 oba strumienie zaczynają się razem. Ostatnia klatka trwa do 30 ms po końcu dźwięku. Do obliczeń na osi filmu służy koniec 01:02:24,010. Nie przesuwa się początku lekcji 14.

## Kontrola lokalna z 30.12.2026

- Windows 11, FFmpeg i FFprobe 9.1. Powstało sześć osobnych plików poza repozytorium, łącznie 103 241 216 B. Nazwy to `IWS-12.mp4` i `IWS-13.mp4` oraz warianty z końcówkami `_720p.mp4` i `_480p.mp4`. Sumy SHA-256 źródła i dwóch dotychczasowych klipów 1080p zgadzają się z manifestem. Dotychczasowy komplet, manifest i tabela montażu zachowują poprzednie zakresy. Potwierdzona lekcja 09 pozostaje bez zmian.
- Każdy wariant zakodowano bezpośrednio z pełnego filmu. Wersja „Oryginał” zachowuje rozdzielczość 1920 × 1080 i ustawienia dotychczasowych klipów (NVENC p6, CQ 20). To ponowne kodowanie stratne. Pozostałe wersje mają 1280 × 720 i 854 × 480. Wszystkie używają H.264, 25 kl./s, AAC LC stereo 44,1 kHz i nagłówka MP4 przed danymi.
- Wszystkie pliki zdekodowano bez błędów. Sprawdzono czasy wszystkich klatek i porównano 39 129 klatek z odpowiednimi klatkami źródła po dopasowaniu rozdzielczości. Najniższy PSNR pojedynczej klatki wyniósł 42,04 dB.
- Porównano oba kanały z jednym ciągłym odcinkiem filmu. Korelacja każdego pełnego kanału przekroczyła 0,99993. W 36 pomiarach na początku, w środku i na końcu przesunięcie wyniosło 0 próbek. Odsłuch źródła i 12 → 13 we wszystkich jakościach potwierdził pełny początek wypowiedzi. Sprawdzono też połączenia 11 → 12 i 13 → 14 w 1080p.
- W wersji `18b3dc0` przeszły testy Node odtwarzacza, odtwarzacza PRO, ścieżki i kopii. Dodatkowa próba na danych syntetycznych objęła zmianę zakresów, zapisane momenty, próg 90% i rozpoznawanie sześciu nazw. Nie migrowano danych użytkownika.

## Bezpieczne użycie i powrót

W `18b3dc0` pełny film korzysta z granic lekcji, a samodzielny klip z długości pliku. Stare MP4 trwają 299,320 s w 12 oraz 222,420 s (1080p) lub 222,440 s (720p i 480p) w 13. Różnice względem nowych zakresów są mniejsze niż próg ostrzeżenia 3 s. Format kopii v1/v2 nie rozróżnia montaży. Po samej podmianie stara pozycja 298 s w 12 wznawia od początku, a zakładki z 13 prowadzą o 2,380 s za wcześnie.

1. Przed zmianą wyeksportować [kopię JSON](README.md#etap-06--kopia-i-przywracanie-danych). Zachować poprzednią parę i jej mapę. Próby prowadzić w oddzielnym profilu. Przełączać razem wszystkie jakości 12 i 13 oraz granice pełnego filmu (`12.end`, `13.start`, `13.marker` równe `3519.24`). Nie mieszać montaży. Pełnego filmu nie trzeba przerabiać.
2. Przeliczać tylko dane o potwierdzonym starym montażu, po zgodzie i tylko raz. Pozycje, zakładki i notatki czasowe w 12 przed 296,930 s pozostają na miejscu. Od tej granicy do dawnego końca 299,310 s trafiają do 13 po odjęciu 296,930 s. Do dawnych czasów w 13 dodać 2,380 s. Punkty w nadmiarowych milisekundach kontenera sprawdzić osobno. Tak samo jak zakładki przeliczyć napisy i opisy przypisane do klipów. Czasy bezwzględne pełnego filmu pozostają bez zmian.
3. Pozycje 298 s w 12 oraz 10 s w 13 trafiają do 13 na 1,070 s i 12,380 s. Odtwarzacz przechowuje jedną pozycję na lekcję. W razie kolizji pozwolić wybrać punkt wznowienia, a drugi zachować jako zakładkę. Domyślnego zera bez zapisu nie przesuwać, by nie pominąć odzyskanego początku. Oryginalne identyfikatory i treść notatek zachować, konflikty zgłosić.
4. Przedziały oglądania ograniczyć do dawnego zakresu źródła, podzielić na nowej granicy i scalić bez dublowania. Przeliczyć procenty. W próbie 268 s od początku 12 zmieniło wynik z 89,54% na 90,26%, a 200,2 s w 13 z 90,02% na 89,07%. Flaga „Obejrzano” nie cofa się samoczynnie. Pokazać zmianę przed zatwierdzeniem, zachować dotychczasowe zaliczenia i oddzielić je od ręcznego ukończenia ćwiczeń.
5. Bez pewności co do wersji zachować poprzedni zestaw i stan. Przy wycofaniu najpierw wyeksportować nowsze dane oddzielnie, potem przywrócić zgodną wersję aplikacji, klipy i odpowiadającą im kopię. Sprawdzić wznowienie, zakładki i postęp w obu lekcjach.

Ten dokument opisuje pomiary i zalecenia. Sam nie zmienia mapy kursu ani zapisów przeglądarki.
