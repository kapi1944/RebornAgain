# Plan wdrożeń RebornAgain — aktualizacja 29.12.2026

## Decyzja
Integracja lokalnego modelu AI zostaje wycofana z aktualnego planu. Nie jest wymagana do żadnego etapu V1 ani do działania aplikacji; ewentualny powrót wymaga osobnej decyzji. Nie zastępujemy jej automatycznie usługą AI w chmurze. Rekomendacje nauki pozostają oparte na regułach.

## Punkt wyjścia
Według README na main etapy 03–05 obejmują odtwarzacz PRO, Moją naukę oraz ćwiczenia i dziennik. Dane są lokalne; istnieje eksport, ale nie ma importu kopii ani synchronizacji. Odtwarzanie korzysta z lokalnie wybranych materiałów. Repozytorium zawiera obecnie stronę statyczną w docs, a nie aplikację Next.js. To opis stanu na podstawie repozytorium, nie pełny audyt wszystkich funkcji.

## Kolejność dalszych prac

### 06 — Bezpieczeństwo danych i odtwarzanie kopii
- Import i eksport wersjonowanych kopii danych, walidacja przed zapisem, czytelna informacja o konflikcie danych i świadomy wybór sposobu odtworzenia.
- Testy pełnego cyklu eksport–import, błędnych i niekompletnych kopii oraz zgodności istniejących danych. Instrukcja tworzenia kopii.
- Wynik: użytkownik może przenieść i odtworzyć swoje dane bez polegania na jednym urządzeniu. Plik kopii może zawierać prywatny dziennik.

### 07 — Pełna ścieżka kursu i użyteczność
- Przegląd wszystkich 28 lekcji, treści, ćwiczeń, postępu i nawigacji; weryfikacja granic materiałów 09 i 13.
- Doprowadzenie do spójności dashboardu, trybu skupienia, narzędzi, programu wdrożeniowego i opcjonalnej grywalizacji zgodnie z MASTER PLANEM; najpierw ustalić braki względem działającej wersji.
- Testy na telefonie i komputerze, dostępność oraz testy podstawowych scenariuszy z rzeczywistymi materiałami.

### 08 — Materiały dostępne niezależnie od domowego komputera
- Wybrać uprawniony hosting wideo, sposób kontroli dostępu i budżet; zweryfikować prawa do hostowania oraz udostępniania materiałów.
- Przygotować bezpieczne odtwarzanie w przeglądarce i na telefonie, wznowienie oraz obsługę niedostępnego źródła. Nie umieszczać plików MP4 w publicznym repozytorium.
- Lokalny import może pozostać opcją, ale dostęp zdalny nie może zależeć od włączonego komputera w domu. Statyczny GitHub Pages nie zabezpiecza prywatnych materiałów.

### 09 — Konta, synchronizacja i domena docelowa
- Zaprojektować i wdrożyć autoryzowany backend w hostingu dostępnym niezależnie od domowego komputera, logowanie i ochronę danych użytkownika oraz materiałów.
- Synchronizacja danych między urządzeniami: rozwiązywanie konfliktów, migracja danych lokalnych za zgodą użytkownika, kopie i odzyskiwanie. Zweryfikować prywatność wpisów, uprawnienia, sesje oraz działanie przy utracie sieci.
- Domena docelowa i dostęp po zalogowaniu; publiczny GitHub Pages pozostaje środowiskiem roboczym bez prywatnych danych i chronionych plików.

### 10 — Stabilna V1
- Testy całości na Windows, w przeglądarce i na Androidzie, w tym odtwarzania, migracji, kopii, logowania i synchronizacji.
- Kontrola treści, wydajności, dostępności, dokumentacji, utrzymania i kosztów. Przygotowanie publikacji oraz planu wycofania zmian w razie awarii.

### Po V1
- Kolejne paczki kursowe i rozwój w kierunku KOMODROP ACADEMY.
- Model AI: poza bieżącym zakresem; wrócić tylko po osobnej decyzji i określeniu realnego zastosowania.

## Architektura i zależności
- Nie wdrażać Ollamy, lokalnego serwera modelu, wag, pobierania modeli ani interfejsu czatu na potrzeby obecnego planu.
- Next.js + React + TypeScript pozostaje kierunkiem docelowym z wcześniejszych ustaleń, ale repozytorium aktualnie jest statyczne. Migrację zaplanować po inwentaryzacji funkcji, przed lub wraz z etapem backendu; nie uzależniać etapu kopii od migracji.
- Hosting wideo i konta wymagają wyboru usług oraz kosztów; szczegóły pozostają do ustalenia. Wcześniejsze etapy nie wymagają uruchomionego domowego komputera, choć lokalne klipy muszą znajdować się na używanym urządzeniu.
- Numery 06–10 są nową propozycją kolejności, a nie potwierdzeniem wykonania poprzednio omawianych etapów.
