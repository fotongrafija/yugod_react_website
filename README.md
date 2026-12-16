# YU-GOD – sajt (Next.js)

Redizajniran sajt za **YU-GOD d.o.o.** (enterijeri po meri, Zemun).
Javni deo sajta, admin panel za izvedene projekte (`/admin`) i sve potrebne fajlove za hosting su u ovom folderu.

## Šta sadrži

| Putanja | Šta je |
| --- | --- |
| `/` | Početna strana sa motom „Vaš projekat je naša odgovornost“ |
| `/o-nama` | Priča i tim |
| `/izvedeni-projekti` | Lista projekata sa filterom po kategoriji |
| `/izvedeni-projekti/[slug]` | Detalj projekta sa galerijom |
| `/saradnici` | Firme sa kojima sarađujemo |
| `/proizvodni-pogon` | Proizvodni pogon |
| `/kontakt` | Kontakt podaci i pravna dokumenta (PDF) |
| `/admin` | Administracija projekata (zaštićeno lozinkom) |
| `/sitemap.xml`, `/robots.txt` | SEO |

## Zahtevi

- **Node.js 22 LTS** (verzija 20.9 ne radi sa Next.js 16 i `sharp`-om)
- npm (dolazi uz Node.js)
- VS Code (preporučeno)

## Pokretanje lokalno (VS Code)

1. Otvorite folder `YuGod_website_REACT` u VS Code-u.
2. Otvorite terminal (`Terminal → New Terminal`) i pokrenite:
   ```bash
   npm install
   npm run dev
   ```
3. Otvorite http://localhost:3000
4. Admin: http://localhost:3000/admin – lozinka je u fajlu `.env.local` (`ADMIN_PASSWORD`).

Probna produkcijska verzija lokalno:
```bash
npm run build
npm run cpanel        # pokreće server.js na http://localhost:3000
```

## Admin panel – dodavanje i izmena projekata

1. Otvorite `/admin` i prijavite se lozinkom.
2. **+ Novi projekat** → unesite naziv, kategoriju, godinu i opis → **Sačuvaj i nastavi na fotografije**.
3. U delu **Fotografije** otpremite jednu ili više slika (JPG, PNG, WebP, do 15 MB po slici). Slike se automatski smanjuju i optimizuju.
4. Za svaku fotografiju:
   - unesite **alt tekst** (opis slike za pretraživače i čitače ekrana),
   - **Postavi kao naslovnu** – naslovna slika se prikazuje na listi projekata,
   - **← Levo / Desno →** – promena redosleda,
   - **Ukloni** – brisanje fotografije.
5. Projekat označen kao „Prikaži na početnoj strani“ pojavljuje se u sekciji „Izdvojeni projekti“.
6. Izmene su odmah vidljive na sajtu.

Lozinku promenite u `.env` (na serveru) i `.env.local` (lokalno), pa restartujte aplikaciju.

## Podešavanja (`.env` / `.env.local`)

Kopirajte `.env.example` i popunite:

| Promenljiva | Značenje |
| --- | --- |
| `ADMIN_PASSWORD` | Lozinka za `/admin` |
| `SESSION_SECRET` | Tajni ključ za sesije, najmanje 32 karaktera (generišite komandom iz `.env.example`) |
| `NEXT_PUBLIC_SITE_URL` | Javna adresa sajta, npr. `https://yugod.rs` (**mora biti podešena pre `npm run build`**) |

Fajlovi `.env` i `.env.local` se **ne smeju** slati na GitHub.

## Struktura foldera

```
app/                    stranice i API rute
  (site)/               javne stranice (zaglavlje, podnožje, SEO)
  admin/                administracija (prijava, lista, forma, fotografije)
  api/admin/            API za prijavu i upravljanje projektima/fotografijama
  uploads/[...path]/    servira otpremljene fotografije
components/             zajedničke komponente (zaglavlje, podnožje, kartica projekta…)
lib/                    podaci o sajtu, projekti, prijava, obrada slika
data/projects.json      svi projekti (tekst i putanje do slika)
public/                 logo, fotografije tima, proizvodnog pogona, PDF dokumenta, stare fotografije projekata
storage/uploads/        fotografije koje dodaje administrator (ne brisati)
server.js               ulazna tačka za cPanel (Node.js App)
```

## Postavljanje na unlimited.rs (cPanel, `public_html`)

> Pre svega napravite **rezervnu kopiju starog sajta** (cPanel → Backup), jer ćemo zameniti sadržaj `public_html`.

1. **Proverite paket:** u cPanel-u mora postojati **„Setup Node.js App“**. Ako ga nema, javite se podršci unlimited.rs da omoguće Node.js za vaš paket.
2. **Pripremite fajl `.env`** u ovom folderu (kopirajte `.env.example`) i upišite:
   - `ADMIN_PASSWORD` – nova, jaka lozinka,
   - `SESSION_SECRET` – nasumičan tekst od najmanje 32 karaktera,
   - `NEXT_PUBLIC_SITE_URL=https://yugod.rs`.
3. **Obrišite stare fajlove iz `public_html`** (`index.html`, `about_us.html`, `style.css`, `images/`, `realized_projects/`… – sve što je bilo sa starog sajta). Ako ostane `index.html`, on može da ima prednost nad novim sajtom.
4. **Otpremite sadržaj ovog foldera u `public_html`** (File Manager ili FTP). Ne otpremajte `node_modules` i `.next` – nastaće na serveru.
5. U cPanel-u otvorite **Setup Node.js App → Create Application**:
   - **Node.js version:** 22.x
   - **Application mode:** Production
   - **Application root:** `public_html`
   - **Application URL:** `yugod.rs`
   - **Application startup file:** `server.js`
   - kliknite **Create**.
6. U istom meniju kliknite **Run NPM Install**, zatim otvorite **cPanel → Terminal** i pokrenite:
   ```bash
   cd public_html
   source /home/<VAŠ_NALOG>/nodevenv/public_html/22/bin/activate   # putanju prikazuje cPanel na vrhu stranice aplikacije
   npm run build
   ```
7. Vratite se u **Setup Node.js App** i kliknite **Restart**.
8. Proverite: https://yugod.rs i https://yugod.rs/admin.

Svaka izmena sadržaja na serveru (novi projekti, fotografije) čuva se u `data/projects.json` i `storage/uploads/`. **Redovno pravite rezervnu kopiju tih foldera** (ili koristite GitHub, vidi dole).

## SEO i semantika

- Jedan `h1` po stranici, semantični elementi (`header`, `nav`, `main`, `section`, `article`, `figure`, `address`), skip link i `lang="sr"`.
- Svaka fotografija ima alt tekst (admin ga unosi za svaku sliku); dekorativni elementi su skriveni od čitača ekrana.
- Meta naslovi i opisi po stranici, Open Graph, kanonske adrese, `sitemap.xml`, `robots.txt` i JSON-LD podaci (`HomeAndConstructionBusiness`, `BreadcrumbList`).
- Posle postavljanja dodajte sajt u **Google Search Console** i pošaljite `https://yugod.rs/sitemap.xml`.

## Git / backup

Kod je pod verzijom kontrole (Git). Vidi uputstvo koje je dato uz repozitorijum na GitHub-u.
