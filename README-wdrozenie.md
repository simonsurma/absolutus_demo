# Absolutus — nowa strona, wersja do wdrożenia

Paczka statycznej strony (bez backendu): katalog główny do wgrania na hosting.

## Zawartość
- `index.html` — strona główna z asortymentem, filtrami, promocjami i salonem
- `produkt.html` — karta produktu (`produkt.html?id=1205`), otwierana w nowym oknie z listy
- `assets/css/fonts.css` — Archivo + Inter (osadzone, latin + latin-ext)
- `assets/css/site.css` — styl strony głównej
- `assets/css/product.css` — styl karty produktu
- `assets/js/data.js` — dane 968 produktów (nazwa, marka, typ, kaliber, ceny, dostępność, opis, dane techniczne, galeria)
- `assets/js/app.js` — filtry, wyszukiwarka, sortowanie, „pokaż więcej”
- `assets/js/product.js` — render karty produktu i galerii
- `pobierz-obrazki.py` — pobiera zdjęcia produktów i przepisuje `data.js` na pliki lokalne
- `README-wdrozenie.md` — ten plik

## Uruchomienie lokalne
```bash
cd wdrozenie
python3 -m http.server 8000
# http://localhost:8000
```

## Wdrożenie
1. Wgraj całą zawartość katalogu na hosting statyczny (nginx, Apache, Netlify, Cloudflare Pages, GitHub Pages).
2. `index.html` jako stronę główną, HTTPS włączone.
3. Przed publikacją uruchom `python3 pobierz-obrazki.py` — pobierze zdjęcia z obecnego sklepu do `assets/img/` i podmieni odwołania w `data.js`, żeby strona nie zależała od starego serwera.
4. Podmień dane kontaktowe/stopkę, jeśli się zmienią (są w `index.html` i `produkt.html`).

## Podłączenie pod obecny sklep (Shoper)
Obecny sklep ma własne szablony, więc wdrożenie robi się przez podmianę warstwy prezentacji:
- skopiuj `site.css`, `product.css` i `fonts.css` do skina sklepu,
- układ strony głównej i listy produktów odtwórz w szablonie kategorii, korzystając z klas z `site.css` (tabs, filters, grid, card),
- karta produktu: `product.css` + układ z `assets/js/product.js` (galeria, cena, dane techniczne, opis) — dane bierze z pól produktu,
- filtry po stronie JS wymagają listy produktów w JSON. Można ją generować z eksportu produktów/API i podmieniać `data.js` przy publikacji; przy dużym katalogu lepiej przenieść filtrowanie do API.

## Co podmienić przed startem
- **Rezerwacja**: teraz `tel:` i `mailto:` w `produkt.html`/`product.js` — można podłączyć formularz (np. Formspree) albo link do obecnego mechanizmu rezerwacji.
- **Ceny amunicji**: w obecnym sklepie ich nie ma, więc karta pokazuje „Cena w salonie”. Jeśli ceny mają być widoczne, uzupełnij je w `data.js`.
- **SEO**: `title`/`description` są statyczne; przy produkcji generuj je per produkt (SSR lub generator stron).
- **Dokumenty**: przenieś politykę prywatności i regulamin z obecnej strony — w tej paczce ich nie ma.
- **Zgody/cookies**: jeśli dojdzie analityka, dodaj panel zgód jak w obecnym sklepie.

## Dane
Stan na 2026-12-04: 968 produktów, 87 marek, 50 pozycji promocyjnych (do −38%). Ceny brutto. Dostępność: „W magazynie” / „Na zamówienie” / „do potwierdzenia”.
