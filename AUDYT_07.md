# Etap 07 — audyt ścieżki Inner War Saga

Punktem wyjścia jest statyczna wersja z `f98e3b1`. Zestawienie obejmuje stan zastany oraz weryfikację lokalnych poprawek 07.

## Zakres funkcji

| Obszar | Stan i wynik przeglądu |
| --- | --- |
| Lekcje | 28 kart zgodnych z pakietem, po trzy zakładki, pytania, zadania i odsyłacze. Nowy profil zaczyna od 01 zamiast demonstracyjnej 05. Zapisany wybór lekcji pozostaje bez zmian. Kolejność, nazwy plików i granice zgadzają się z manifestem i tabelą montażu. |
| Moja nauka | Cztery niezależne wskaźniki, sesje 5/10/15/25 min, powtórki i zadania. Rekomendacje uwzględniają zaległe ćwiczenia i respektują pominięcie. Powrót do trwającej sesji nie pozwala ponownie ocenić ukończonej powtórki. |
| Skupienie i dziennik | Klepsydra lub zegar, odpowiedzi, formularz 06, wniosek, krok, termin i rezultat. Ukończenie bez wpisu pozostaje dostępne z lekcji i jest widoczne w dzienniku. |
| Narzędzia i program | W lekcjach są m.in. lista kontrolna 09 i wykres 10. Kroki, terminy i zadania tworzą plan własny. Brak osobnego katalogu narzędzi, programu wdrożeniowego i opcjonalnej grywalizacji. Lekcje o ofercie prowadzącego opisują szkolenie. |
| Telefon i dostępność | Zwiększono pola dotykowe, poprawiono kontrast, opis stanów przycisków i dialogów oraz obsługę spisu klawiaturą. Zamknięcie spisu przez Escape przywraca fokus. |

MASTER PLAN nie był dostępny przy przeglądzie. Zakres osobnego programu, katalogu narzędzi i grywalizacji wymaga porównania z tym dokumentem.

## Materiały 09 i 13

| Klip | Przedział źródła | Różnica długości oryginalnego MP4 | Wynik odsłuchu |
| --- | --- | ---: | --- |
| 09 | 00:35:26,290–00:42:57,915 | +5 ms | Przejścia 08→09 i 09→10 wypadają między zdaniami. Oba są czytelne. |
| 13 | 00:58:41,620–01:02:24,010 | +30 ms | Na styku 12→13 słowa „nauczyć” i „chcę” są bardzo blisko. Początek 13 jest urwany. Przejście 13→14 wypada tuż po pytaniu, początek 14 jest zrozumiały. |

**Przy następnym montażu** poprawić początek 13 wraz z końcem 12 na podstawie źródła, odsłuchać oba połączenia 13 i sprawdzić zgodność wszystkich wariantów. Pliki MP4 i granice lekcji pozostawiono bez zmian. Lokalny odczyt slajdów wykazał, że tekst o pierwszym kroku pojawia się już przed 09, a nazwa bloku treningowego około 3,5 s po starcie 13. Zmiany slajdów nie wyznaczają granic zdań.

## Weryfikacja

- `node skrypty/test-sciezki.cjs` sprawdza 28 lekcji, ciągłość, treść, powiązania, rekomendacje, dziennik i pomijanie przerw w odtwarzaniu. Po połączeniu z etapem 06 przeszły także pozostałe pięć testów Node oraz testy kopii w Chrome i Edge.
- FFprobe potwierdził H.264 i AAC we wszystkich 84 plikach. Maksymalne odchylenia długości wyniosły 35 ms dla oryginałów i 50 ms dla 720p oraz 480p. SHA-256 źródła i 28 oryginałów zgadzają się z manifestem.
- Chrome 1440 × 900 i Edge w emulacji dotykowej 320 × 680 przeszły 28 lekcji z uruchomieniem każdego klipu, trzema zakładkami, ćwiczeniami i sprawdzeniem zapisu po przeładowaniu. Pomiary 11 szerokości od 320 do 1440 px nie wykazały poziomego przepełnienia w sprawdzonych widokach.
- Sprawdzono pełny film w 09, 13, 17 i 28 oraz przejście 17→18 z zakładką. Ciągła sesja 17–22 wymaga pełnego pliku. Test objął zmianę źródła i jakości, wznowienie, próbne VTT, tryb kinowy, automatyczne przejście, powtórkę i minutnik. Odtworzenie całego klipu 28 przy 2× osiągnęło 100% po poprawce obsługi przewijania. Próg 90% nie ukończył ćwiczenia.
- Próby powtórzono na lokalnej wersji z poprawkami 06 i 07. Brak próby na fizycznym telefonie i z czytnikiem ekranu. Odsłuch 09 i 13 nie obejmuje oceny całego szkolenia.
