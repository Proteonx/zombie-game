ZOMBIE RUNDY – MULTIPLAYER (INTERNET PRZEZ RENDER.COM LUB SIEĆ LOKALNA)
=====================================================================

PLIKI
  index.html, server.js, three.min.js, package.json   ← te 4 pliki wrzucasz na GitHuba
  start-windows.bat, start-mac-linux.sh               ← tylko do gry w sieci lokalnej

---------------------------------------------------------------------
A) GRA PRZEZ INTERNET – RENDER.COM (za darmo)
---------------------------------------------------------------------
1. Konto GitHub: załóż je na https://github.com (darmowe).
2. Nowe repozytorium: kliknij "+" (prawy górny róg) → "New repository".
   Nazwa np. zombie-rundy. Wybierz "Private" (w grze jest Twoje zdjęcie).
   Kliknij "Create repository".
3. Wgraj pliki: na stronie repozytorium kliknij "uploading an existing file"
   (albo "Add file" → "Upload files"). Przeciągnij 4 pliki:
   index.html, server.js, three.min.js, package.json.
   Pliki mają leżeć bezpośrednio w repozytorium, nie w podfolderze.
   Kliknij "Commit changes".
4. Konto Render: wejdź na https://render.com → "Get Started" →
   zaloguj się przez GitHuba (najprościej).
5. Nowa usługa: w panelu Render kliknij "New" → "Web Service".
   Połącz GitHuba i daj Renderowi dostęp do repozytorium zombie-rundy
   (wystarczy tylko to jedno). Wybierz je z listy.
6. Ustawienia:
     Name:            zombie-rundy (to będzie część adresu)
     Region:          Frankfurt (EU Central) – najbliżej Polski
     Branch:          main
     Runtime/Language: Node
     Build Command:   npm install
     Start Command:   node server.js
     Instance Type:   Free
7. Kliknij "Deploy Web Service" (lub "Create Web Service").
   Poczekaj 1–3 minuty, aż status zmieni się na "Live".
8. Adres gry jest u góry, np. https://zombie-rundy.onrender.com
   Wyślij go znajomym.

Dobrze wiedzieć o darmowym planie:
  - Po 15 minutach bez graczy serwer zasypia. Pierwsze wejście potem
    trwa ok. minuty – odczekaj i odśwież stronę.
  - Masz 750 darmowych godzin miesięcznie; uśpiony serwer ich nie zużywa.
  - Zmiana gry: podmień plik na GitHubie ("Add file" → "Upload files"),
    Render sam wdroży nową wersję w 1–3 minuty.

---------------------------------------------------------------------
B) GRA W SIECI LOKALNEJ (LAN)
---------------------------------------------------------------------
1. Zainstaluj Node.js (wersja LTS) z https://nodejs.org – tylko na
   komputerze, który będzie serwerem.
2. Windows: kliknij dwa razy start-windows.bat.
   Mac / Linux: w terminalu w tym folderze:  node server.js
3. Jeśli Windows zapyta o zaporę: zaznacz "Sieci prywatne" → "Zezwól".
4. Na serwerze otwórz http://localhost:3000, a inni otwierają adres
   z linii "Inni gracze w sieci", np. http://192.168.1.10:3000

---------------------------------------------------------------------
JAK SIĘ GRA RAZEM
---------------------------------------------------------------------
  - Każdy wpisuje login i klika "Dołącz". Potem wybiera wygląd postaci
    (6 strojów, odcień skóry, kolor dodatków) i klika "Gotowy".
  - Host (pierwszy gracz) widzi, kto jest gotowy, i klika "Rozpocznij grę".
    Następuje odliczanie 3-2-1 i start. Tak samo przed każdą rundą
    (po zakupach w sklepie).
  - Minimapa (prawy górny róg) pokazuje Ciebie, drużynę i działka – bez zombie.
  - Snajperka (klawisz 5 po zakupie): prawy przycisk myszy = luneta.
  - Bunnyhop: trzymaj Spację (skaczesz bez utraty prędkości), a w powietrzu
    trzymaj A lub D i płynnie skręcaj myszą w tę samą stronę – przyspieszasz.
    Można go wyłączyć w lobby lub w pauzie (Esc).
  - Trzymaj Tab, żeby zobaczyć tabelę wyników (zabite zombie każdego gracza).
  - Host może wstrzymać grę wszystkim: klawisz P (albo Esc i przycisk
    "Pauza dla wszystkich"). Wznowienie też z odliczaniem 3-2-1.
  - Po starcie rundy kliknij w grę, żeby sterować myszą. Esc zwalnia kursor
    i otwiera pauzę (gra u innych trwa dalej).
  - Każdy ma własne pieniądze, bronie, granaty, działko i drony.
    Zombie są wspólne; pieniądze dostaje ten, kto dobił zombie.
  - Kto zginie, wraca w następnej rundzie. Koniec gry, gdy polegną wszyscy.
  - Przeglądarka pierwszego gracza ("host") steruje zombie – niech jego
    okno gry będzie widoczne, nie zminimalizowane. Gdy host wyjdzie,
    rolę automatycznie przejmuje inny gracz.
