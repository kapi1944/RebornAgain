# Kryteria wydania i wycofania V1

To scenariusze odbioru z [planu wdrożeń](PLAN_WDROZEN.md). Wersje v1 i v2 pliku kopii są niezależne od wersji aplikacji. Brak wdrożenia, decyzji lub urządzenia oznacza **blokadę** danego sprawdzenia. Wybór [wariantu hostingu i ochrony dostępu](WARIANTY_08_09.md) pozostaje otwarty.

## Jak odnotować wynik

Dla tego samego identyfikatora wersji zapisz datę, system, urządzenie, wersję przeglądarki, scenariusz, wynik (zaliczony / błąd / blokada) i dowód bez prywatnych danych. Wykonaj próby na Windows w Edge i Chrome oraz w Chrome na fizycznym telefonie z Androidem. Sprawdź pusty profil i aktualizację profilu z danymi testowymi. Używaj syntetycznych wpisów i własnych kont testowych. Do odsłuchu użyj uprawnionej kopii materiałów poza repozytorium.

## Scenariusze odbioru

| Etap | Próba i oczekiwany wynik |
| --- | --- |
| 03 · Odtwarzanie | Wybierz pojedynczy klip, folder tam, gdzie jest obsługiwany, i pełny film. Przełącz lekcje, zamknij kartę, wróć i w razie potrzeby ponownie wskaż plik. Każda lekcja wznawia się z własnej pozycji. Odmowa dostępu lub brak kolejnego klipu pozwala wrócić do wyboru źródła. |
| 03 · Postęp | Przewiń blisko końca, odtwórz ponownie ten sam fragment, potem obejrzyj 90% różnych fragmentów. Tylko ostatnia próba daje automatyczne „Obejrzano”. Ćwiczenie pozostaje niezależne. Sprawdź domyślnie wyłączone i ręcznie włączone przejście dalej, zakładkę, notatkę, VTT/SRT, wyszukiwanie i skok z transkrypcji, tryb kinowy i obsługiwany tryb obrazu w obrazie. |
| 04 · Moja nauka | Zmieniaj osobno obejrzenie, ćwiczenie, zrozumienie i wdrożenie. Liczniki zmieniają się niezależnie. Należna powtórka ma pierwszeństwo, odpowiedź pozostaje ukryta do odkrycia. Sprawdź odstępy 1/3/7/14/30 dni i ponowną próbę nazajutrz. Dla sesji 5/10/15/25 min sprawdź powrót z tła, anulowanie i ręczne zaliczenie. Sam upływ czasu nie zalicza sesji. |
| 05 · Ćwiczenia | Zapisz szkic, pomiń i wróć po odświeżeniu. Uzupełnij wniosek, krok i termin. Dodanie tego samego kroku dwukrotnie daje jedno zadanie. Po wpisaniu rezultatu znika przypomnienie. Ukończenie ćwiczenia i wykonanie zadania pozostają niezależne od wdrożenia. |
| 05 · Dziennik | Dodaj, edytuj i usuń wpis z polskimi znakami i tagami. Sprawdź filtry tekstu, rodzaju i lekcji na wpisie ogólnym, ćwiczeniu, zadaniu i notatce wideo. Markdown jest czytelny, JSON pozwala odtworzyć pełny stan. |
| 06 · Kopie | Wyeksportuj JSON na komputerze i odtwórz go na telefonie, następnie w odwrotnym kierunku. Sprawdź podgląd konfliktu, anulowanie i osobne potwierdzenie zastąpienia. Po ponownym otwarciu porównaj lekcję, odpowiedzi, postęp, powtórki, sesje, zadania, wpisy, pozycje i notatki wideo. Sprawdź v2, v1 oraz zachowanie istniejących sekcji pominiętych w starszej v1. Wideo i uprawnienia do folderu podłącz osobno. |
| 06 · Odmowa zapisu | Sprawdź uszkodzony JSON, brak wymaganej sekcji, obcy kurs, nieobsługiwaną wersję, przekroczenie limitu pliku, drugą kartę, brak miejsca w localStorage oraz przerwanie zapisu IndexedDB i zamknięcie karty między zapisami. Po odświeżeniu oba magazyny zawierają poprzednie dane. Jeśli odzyskanie się nie powiedzie, dalszy zapis pozostaje zablokowany. Użytkownik widzi przyczynę i może ponowić próbę. |
| 07 · Kurs | Dla każdej lekcji 01–28 porównaj numer, tytuł, zakres, klip, treść, ćwiczenie i zapamiętany postęp. Odsłuchaj obie granice 09 i 13 w porównaniu z pełnym filmem. Sprawdź pięć odpowiedzi 06, trzy pola wyboru 09, ciągłość 17–22 w pełnym filmie, pominięcie do 23 i powrót z 28 na początek. Zweryfikuj wyszukiwanie, powiązania, pisanie z minutnikiem i bez niego. Uzgodnij zakres narzędzi, programu wdrożeniowego i opcjonalnej grywalizacji z MASTER PLANEM. |
| 07 · Dostępność | Przejdź kurs, zapis i import klawiaturą oraz dotykiem. Sprawdź czytnik ekranu, widoczny fokus, zamykanie okien i powrót fokusu, komunikaty błędów, powiększenie 200%, obrót telefonu i klawiaturę ekranową. Wszystkie istotne przyciski i treści pozostają osiągalne. |
| 08 · Zdalne wideo | Po potwierdzeniu praw, hostingu, kontroli dostępu i kosztów odtwórz i wznów materiał na drugim urządzeniu przy wyłączonym domowym komputerze. Utrata sieci i wygaśnięcie dostępu pozostawiają postęp. Sprawdź odmowę wydania linku osobie bez uprawnień oraz rzeczywisty czas działania skopiowanego linku po wylogowaniu. Porównaj z uzgodnionym limitem, uwzględniając pamięć podręczną. W publicznej wersji nie ma MP4 ani prywatnych danych. |
| 09 · Konta i domena | Na docelowej domenie sprawdź logowanie, wylogowanie, wygaśnięcie sesji oraz zmianę konta na tym samym urządzeniu. Drugie konto nie widzi danych ani materiałów pierwszego bez własnego uprawnienia. Odmowa migracji zachowuje dane lokalnie. Po zgodzie i ponowieniu przerwanej migracji każdy wpis trafia raz do właściwego konta. |
| 09 · Synchronizacja | Na dwóch urządzeniach edytuj ten sam wpis bez sieci, osobno sprawdź edycję i usunięcie. Po połączeniu rozwiąż konflikt według uzgodnionych reguł. Oba urządzenia pokazują ten sam wynik, bez cichej utraty zmian i duplikatów. Odtwórz kopię na czystym profilu i sprawdź kolejną synchronizację. |

## Decyzja o wydaniu · etap 10

- Zapisz wyniki testów z [README](README.md) oraz powyższych prób. Symulacja telefonu i testy logiki nie zastępują odsłuchu ani próby na urządzeniu.
- Przed pomiarami ustal dopuszczalny czas otwarcia kursu, startu odtwarzania i przywracania kopii oraz limit kosztów. Zmierz je w porównywalnych warunkach, uwzględniając wolną sieć i większy dziennik. Odnotuj obciążenie i przewidywane koszty hostingu, transferu i kopii.
- Wydanie wymaga zaliczenia przypadków wymaganych na obu platformach, zatwierdzenia treści, praw i kosztów oraz sprawdzenia instrukcji obsługi, odzyskiwania i procedury wycofania. Wskaż osobę odpowiedzialną za utrzymanie. Nierozstrzygnięte zależności etapów 08–09 blokują pełną V1.

## Próba wycofania i postępowanie w razie awarii

1. Przed publikacją zapisz poprzednią sprawdzoną wersję aplikacji, konfigurację i zgodne wersje danych. Na odizolowanej kopii sprawdź odczyt danych po powrocie oraz odzyskanie zmian wykonanych po aktualizacji.
2. Przy utracie lub ujawnieniu danych, błędnej migracji, naruszeniu uprawnień albo niedostępności głównej ścieżki wstrzymaj publikację i operacje powodujące szkodę. Ogranicz dostęp do zagrożonych zasobów. Zachowaj stan sprzed naprawy i historię zmian poza publicznym repozytorium.
3. Przywróć sprawdzoną wersję i konfigurację, jeśli obsługują bieżący format. Przy niezgodności zatrzymaj zapisy, sprawdź odzyskanie na osobnej kopii i uzgodnij nowsze zmiany przed przełączeniem. Nie czyść pamięci przeglądarki ani nie nadpisuj jedynej kopii użytkownika.
4. Przed wznowieniem zapisów zweryfikuj konta i izolację danych, odtworzenie wpisów, odtwarzanie, eksport i import oraz synchronizację na dwóch urządzeniach. Zapisz wynik, zakres awarii i sposób odzyskania. Ponów wydanie po usunięciu przyczyny i powtórzeniu nieudanych prób oraz regresji.
