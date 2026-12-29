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
