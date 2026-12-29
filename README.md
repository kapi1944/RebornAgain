# RebornAgain
RebornAgain — osobista platforma rozwoju, nauki i wdrażania wiedzy.

## Odtwarzacz PRO (etap 03)

- Wybierz folder z klipami `IWS-01.mp4`–`IWS-28.mp4` lub pełne nagranie. Wideo pozostaje na urządzeniu.
- Odtwarzacz pamięta pozycję osobno dla każdej lekcji. Przewijanie nie zalicza czasu obejrzenia; oznaczenie „Obejrzano” po 90% rzeczywiście odtworzonych fragmentów jest niezależne od ręcznego ukończenia ćwiczenia.
- Automatyczne przejście do następnej lekcji jest opcjonalne i domyślnie wyłączone.
- Zakładki i notatki czasowe są lokalne i trafiają do eksportu dziennika.
- Transkrypcja jest dostępna po dostarczeniu pliku napisów `IWS-01.vtt` lub `IWS-01.srt` (analogicznie dla pozostałych lekcji); nie generuje automatycznie napisów z nagrania.
- Tryb kinowy, skróty klawiaturowe i Picture-in-Picture (gdy przeglądarka obsługuje tę funkcję).
- Stan odtwarzania i preferencje są lokalne dla bieżącej przeglądarki; nie są synchronizowane między urządzeniami.

### Testy
```sh
node skrypty/test-odtwarzacza.cjs
node skrypty/test-odtwarzacza-pro.cjs
```

Testy node sprawdzają logikę importu i postępu; fizyczne odtwarzanie, napisy, tryb kinowy, PiP i przywracanie uprawnień folderu należy zweryfikować w przeglądarce z rzeczywistymi klipami.

## Etap 04 — Moja nauka

Dashboard jest dostępny z górnej nawigacji. Pokazuje cztery niezależne wskaźniki: obejrzane lekcje, ukończone ćwiczenia, samodzielnie zaznaczone zrozumienie i wdrożenie. Odtwarzacz PRO nadal liczy faktycznie odtworzone przedziały.

- Rekomendacja lokalna (bez AI): najpierw powtórki, następnie bieżąca/następna lekcja lub ćwiczenie.
- Krótkie sesje 5/10/15/25 min z celem, orientacyjnym odliczaniem i ręcznym potwierdzeniem wykonania. Czas odliczania to czas kalendarzowy od startu, a nie zmierzony czas skupienia.
- Powtórki z przypominaniem własnymi słowami przed odkryciem podsumowania; samodzielna ocena i harmonogram 1/3/7/14/30 dni (ponowna próba następnego dnia).
- Zadania: można utworzyć konkretne działanie z lekcji, edytować treść przed dodaniem oraz oznaczać wykonanie niezależnie od wdrożenia całej lekcji.
- Dane są dodawane do istniejącego stanu IndexedDB i eksportu dziennika; brak backendu, synchronizacji z Ogarniaczem czy automatycznej oceny wiedzy.

```sh
node skrypty/test-nauki.cjs
```

## Etap 05 — Ćwiczenia i dziennik

- Każda lekcja zachowuje dotychczasowe pytanie i odpowiedzi. Opcjonalny plan wdrożenia obejmuje wniosek, konkretny krok, termin sprawdzenia i rezultat. Ukończenie ćwiczenia jest ręczne; możliwe jest pominięcie na później.
- Krok można przenieść do zadań w Mojej nauce (identyczne zadanie z tej samej lekcji nie jest dublowane). Terminy sprawdzenia bez wpisanego rezultatu pojawiają się w dashboardzie.
- Dziennik łączy ćwiczenia, prywatne wpisy, notatki wideo i zadania. Wpisy własne mają tytuł, treść, opcjonalną lekcję i tagi; są edytowalne i usuwalne. Filtry działają na wszystkich typach.
- Eksport JSON zawiera dotychczasowy stan i nowe wpisy; eksport Markdown udostępnia czytelny dziennik. Dane pozostają w tej samej bazie IndexedDB / pamięci lokalnej. Nie dodano importu kopii ani synchronizacji.

```sh
node skrypty/test-dziennika.cjs
```
