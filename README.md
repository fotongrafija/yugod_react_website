# YU-GOD – sajt

Sajt za **YU-GOD d.o.o.** (enterijeri po meri, Zemun).

Sajt radi na **običnom (starter) hostingu**, bez Node.js-a. Javne stranice su statičke HTML stranice
(Next.js izvoz). Admin panel i čuvanje podataka rade preko **PHP-a**, koji ima svaki cPanel paket.

## Kako je složeno

| Deo | Gde je | Šta radi |
| --- | --- | --- |
| Javni sajt | `app/`, `components/` (Next.js) | Gradi se u `out/` |
| Admin | `app/admin/` (Next.js, u pregledaču) | Poziva PHP API |
| PHP API | `public/api/*.php` | Prijava, projekti, fotografije |
| Podaci projekata | `/home/<nalog>/yugod-data/projects.json` | **Van** `public_html`, ne briše se pri uploadu |
| Fotografije admina | `public_html/uploads/` | Servira ih Apache |
| Početni podaci | `public/api/seed/projects.json` | Koristi se kad nema podataka na serveru |

Na serveru ostaje samo folder `out/` (sadržaj se kopira u `public_html`).

## Pokretanje lokalno (VS Code)

Potreban je **Node.js 22** i **PHP 8.x** (za admin).

```bash
npm install
cp .env.example .env.local       # zatim u .env.local proverite NEXT_PUBLIC_SITE_URL
npm run build                    # pravi statički sajt u folderu out/
npm run serve                    # pokreće http://localhost:8000 (PHP server)
```

- Sajt: http://localhost:8000
- Admin: http://localhost:8000/admin/
- Lokalni podaci admina idu u `yugod-data/` (nije na GitHub-u).

Na macOS-u PHP možete instalirati sa `brew install php`.
`npm run dev` prikazuje sajt, ali admin i lista projekata zahtevaju PHP, pa koristite `npm run serve`.

## Lozinka za admin

Lozinka se čuva kao heš u `public/api/config.php`. Novu lozinku napravite komandom:

```bash
php -r "echo password_hash('nova-lozinka', PASSWORD_DEFAULT);"
```

Dobijeni tekst zamenite u `ADMIN_PASSWORD_HASH` i ponovo pokrenite `npm run build`
(ili izmenite fajl direktno na serveru, bez build-a). **Promenite podrazumevanu lozinku pre prve prijave na serveru.**

## Admin – dodavanje i izmena projekata

1. Prijavite se na `/admin/`.
2. **+ Novi projekat** → naziv, kategorija, godina, opis → **Sačuvaj i nastavi na fotografije**.
3. Tab **Fotografije**: otpremite JPG, PNG ili WebP (do 15 MB). Slike se automatski smanjuju (do 1400 px).
4. Za svaku fotografiju: alt tekst, **Postavi kao naslovnu**, **← Levo / Desno →**, **Ukloni**.
5. „Prikaži na početnoj“ izdvaja projekat na početnoj strani.

Izmene su odmah vidljive na sajtu.

## Postavljanje na unlimited.rs (starter paket)

> Pre svega napravite **rezervnu kopiju starog sajta** (cPanel → Backup).

1. **PHP:** cPanel → *Select PHP Version*: izaberite PHP 8.1 ili noviji i uključite ekstenziju **gd**
   (i **exif**, ako je dostupna). Ako GD nije uključen, otpremanje fotografija neće raditi.
2. **Lozinka:** promenite lozinku (vidi gore).
3. **Build:** u `.env.local` postavite `NEXT_PUBLIC_SITE_URL=https://yugod.rs`, zatim `npm run build`.
4. **Obrišite stari sajt** iz `public_html` (`index.html`, `about_us.html`, `images/`, `realized_projects/`…).
5. **Otpremite sadržaj foldera `out/`** u `public_html` (File Manager → Upload, ili FTP).
   Folder `out/` sadrži i `api/`, `uploads/` i `.htaccess`. Ne otpremajte `node_modules`, `app/`, `components/`.
6. Folder `/home/<nalog>/yugod-data` PHP sam napravi pri prvoj prijavi. Ako upload ne može da napravi folder,
   napravite ga ručno sa dozvolama 755 u `/home/<nalog>/`.
7. **Dozvole:** `public_html/uploads/` i `/home/<nalog>/yugod-data/` moraju da budu upisivi za PHP (755 je obično dovoljno).
8. **HTTPS:** cPanel → *SSL/TLS Status* (AutoSSL / Let's Encrypt). Zatim u `public_html/.htaccess`
   otkomentarišite dva reda za preusmeravanje na HTTPS.
9. Proverite: https://yugod.rs i https://yugod.rs/admin/.

**Ponovni upload pri izmeni sajta:** otpremite ponovo samo novi `out/` sadržaj. Podaci (`yugod-data/`) i fotografije
admina (`uploads/`) ostaju, jer su van izvoza ili se ne prepisuju.

## Backup

- Kod: GitHub (repozitorijum).
- **Sadržaj sa servera** (izmene admina): redovno preuzmite `/home/<nalog>/yugod-data/projects.json`
  i folder `public_html/uploads/` (File Manager). Bez toga, izgubljeni podaci na serveru se ne mogu vratiti iz GitHub-a.

## Poznata ograničenja statičkog izvoza

- Lista i stranice projekata učitavaju se u pregledaču (`/api/projects.php`), pa su nove izmene odmah vidljive.
- Meta podaci (naslov, opis) i sitemap za projekte nastaju pri build-u. Novi projekti se u sitemap-u pojavljuju
  posle sledećeg build-a. Stranice novih projekata prosleđuje `.htaccess` na stranicu `_`, koja učitava projekat u pregledaču.
- Google indeksira sadržaj koji se učitava u pregledaču, ali sa manjom pouzdanošću nego statički HTML.
  Za maksimalan SEO, nakon većih izmena pokrenite build i ponovo otpremite `out/`.

## Struktura

```
app/                 stranice (Next.js), admin u app/admin/
components/          zajedničke komponente
lib/                 podaci o sajtu, tipovi projekata, učitavanje podataka
public/              statički fajlovi (logo, fotografije, PDF, stari projekti)
public/api/          PHP API (config.php, _bootstrap.php, login.php, projects.php, images.php…)
public/api/seed/     početni podaci projekata
public/.htaccess     Apache pravila (404, fallback za nove projekte, keš)
out/                 generisani sajt (upload na server)
yugod-data/          lokalni podaci admina (samo lokalno)
```

## Git

Repozitorijum: https://github.com/fotongrafija/yugod_react_website
