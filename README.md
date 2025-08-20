# BIT AI Chatbot

Šis projektas sukuria pilnai veikiantį AI chatbotą, kuris gali atsakyti tik į klausimus apie BIT (bit.lt) kursus, padėti išsirinkti tinkamiausius mokymus ir pravesti kompetencijų testą. Sistema naudoja Next.js (App Router) tiek UI, tiek API sluoksniui ir integruoja hibridinę paiešką (BM25 + vektorines paieškas) bei RAG (Retrieval‑Augmented Generation) modelį.

## Failų struktūra

```
├── app/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/route.ts         – pokalbio API endpointas
│   │   │   ├── search/route.ts       – hibridinės paieškos API
│   │   │   ├── courses/route.ts      – kursų sąrašo filtravimas
│   │   │   ├── scrape/route.ts       – kursų scrapinimo inicijavimas
│   │   │   ├── test/submit/route.ts  – kompetencijų testo pateikimas
│   │   │   └── lead/route.ts         – kontaktų surinkimas ir laiško siuntimas
│   │   ├── components/               – React komponentai (Chat, TestWizard, CourseCard, ResultsPanel, LeadForm)
│   │   ├── lib/                      – bendros bibliotekos (scraper, bm25, embeddings, rag, match, mailer, logger, store)
│   │   ├── styles/                   – globalūs CSS (Tailwind)
│   │   ├── layout.tsx               – pagrindinis puslapio „layout“
│   │   └── page.tsx                 – pradinio puslapio vaizdas
│   ├── data/
│   │   ├── courses.json             – į „JSON“ normalizuotu formatu saugomi kursų duomenys
│   │   └── bit_urls.txt             – kursų URL seed'ai scrapinimui (galima papildyti rankiniu būdu)
│   └── scripts/
│       └── build-index.ts           – CLI skriptas scrapinimui ir indeksų generavimui
├── tests/                            – Playwright e2e testai
├── Dockerfile
├── docker-compose.yml
├── .env.example                      – aplinkos kintamųjų pavyzdys
├── package.json
├── README.md
└── pnpm-lock.yaml
```

## Greitas startas

1. **Priklausomybių instaliavimas**

```bash
pnpm install
```

2. **Aplinkos konfigūracija**

Sukurkite `.env` failą pagal pateiktą `.env.example` ir įrašykite reikiamas reikšmes:

- `ADMIN_API_KEY` – slaptažodis, kuriuo apsaugosite scrapinimo endpointą.
- `MODEL_PROVIDER` – `openai`, `gemini` arba `local`. Naudojant `local` nebus kreipiamasi į išorinį LLM, atsakymai bus suformuoti iš paieškos rezultatų.
- `EMBEDDINGS` – `miniLM` (vietinis) arba `openai`.
- SMTP parametrus el. laiškų siuntimui ir pardavimų el. pašto adresą.

3. **Duomenų surinkimas**

Prieš pirmą startą reikia parsisiųsti kursų duomenis ir sugeneruoti indeksus:

```bash
pnpm run scrape
```

Šis skriptas:

1. Perskaitys adresus iš `data/bit_urls.txt` (arba naudodamas `seedUrls` JSON argumentą `/api/scrape` endpointui).
2. Atsisiųs kiekvieno puslapio HTML ir ištrauks pavadinimą, aprašą, trukmę, kainą, formatą, miestą, kalbą, žymas ir kt.
3. Išsaugos duomenis `data/courses.json` ir sugeneruos vidinius BM25 bei vektorinius indeksus hibridinei paieškai.

Jei bit.lt neleis scrapinti (robots.txt ar panašiai), galima rankiniu būdu užpildyti `data/bit_urls.txt` su konkrečiomis kursų nuorodomis.

4. **Paleidimas lokaliai (dev režimas)**

```bash
pnpm dev
```

Po poros sekundžių atsidarys Next.js dev serveris `http://localhost:3000`. Kairėje pusėje matysite pokalbio langą, dešinėje – kompetencijų testą ir rekomendacijų panelę.

5. **Testai**

Projektas turi minimalų Playwright e2e testą. Paleiskite:

```bash
pnpm test
```

Testai patikrins, kad pagrindinis puslapis užsikrauna, kad chat botas pateikia atsakymą, ir kad kompetencijų testas pasileidžia.

## Docker naudojimas

Failuose pateiktas `Dockerfile` ir `docker-compose.yml` leidžia paleisti aplikaciją konteineryje.

```bash
docker compose up --build
```

Aplikacija bus pasiekiama `http://localhost:3000`. Indeksai ir `courses.json` failas bus saugomi `./data` kataloge, kuris yra „mount“’inamas į konteinerį.

## Deploy į Vercel

Next.js projektą galima lengvai diegti į Vercel. Pagrindiniai žingsniai:

1. Susikurkite projektą Vercel ir prijunkite šį repo.
2. Nustatykite aplinkos kintamuosius (`ADMIN_API_KEY`, `MODEL_PROVIDER`, `EMBEDDINGS`, SMTP ir kt.) per Vercel „Environment Variables“.
3. Vercel automatiškai build’ins projektą. Kadangi duomenų scrapinimas vykdomas server‑side, rekomenduojama kursų JSON failą įkelti į repo ar kitą saugyklą ir periodiškai atnaujinti.

## Veikimo principas

### Scrapingas

Serverio pusėje (`lib/scraper.ts`) naudojamas `got` ir `cheerio` paketas, kad būtų atsisiunčiamas kiekvienas kursų puslapis ir ištraukiami tokie duomenys kaip pavadinimas, aprašas, trukmė, kaina, formatas (online/onsite), miestas, kalba, žymos, reikalavimai ir t.t. Rezultatai saugomi `data/courses.json`.

### Paieška ir RAG

- **BM25 (TF‑IDF)**: paprasta paieškos implementacija (`lib/bm25.ts`) skaičiuoja TF‑IDF svorius ir leidžia rikiuoti dokumentus pagal raktažodžius.
- **Vektorinė paieška**: naudojamas `@xenova/transformers` lokaliai (arba `openai` API), kad kiekvienas kursas ir užklausos būtų paversti į vektorius. Skaičiuojamas kosinusinis panašumas.
- **Reciprocal Rank Fusion**: abu sąrašai (BM25 ir vektorinės paieškos) apjungiami pagal 1/(rango) sumą (`lib/rag.ts`), kad būtų gautas galutinis rezultatų sąrašas su konfidencijos koeficientu.

### Chatbotas

API `POST /api/chat` gauna pokalbio istoriją, iš paskutinio vartotojo klausimo atlieka RAG paiešką ir įterpia rezultatus į sisteminį promptą. Pagal pasirinktą `MODEL_PROVIDER` LLM gali būti OpenAI, Gemini arba vietinis „stub“ – pastaruoju atveju atsakymas suformuojamas remiantis paieškos rezultatais. Chat UI (`components/Chat.tsx`) palaiko realaus laiko pokalbio srautą.

### Kompetencijų testas

Komponentas `TestWizard` parodo 12 klausimų keliuose žingsniuose. Atsakymai naudojami sudaryti profilį (programavimas, duomenys, DevOps, dizainas, projektų valdymas, marketingas) ir atrinkti kursus (`lib/match.ts`). Rekomendacijos rodomos dešinėje panelėje kartu su paaiškinimu, kodėl kursas tinkamas. Vartotojas gali praleisti klausimus – tuomet rekomendacijos bus mažiau tikslios.

### Lead generavimas

Po testo ar pokalbio bot’as siūlo palikti kontaktus. Formoje (`LeadForm.tsx`) surinkta informacija ir pokalbio santrauka siunčiama į `POST /api/lead`, kuris naudodamas `nodemailer` perduoda laišką pardavimų komandai (`lib/mailer.ts`).

### Saugumas ir ribojimai

- **Sistema atsako tik apie BIT kursus**. Jei vartotojas klausia apie kitus dalykus, chatbotas mandagiai atsisako.
- API `/api/scrape` apsaugotas per `ADMIN_API_KEY`.
- El. laiškų siuntimui naudojamas SMTP per `.env` nurodytus parametrus.
- Pokalbio ir testo duomenys log’ginami naudojant `pino`, tačiau be asmeninės informacijos.

## Atnaujinimas ir priežiūra

Norėdami atnaujinti kursų duomenis (pavyzdžiui, pasikeitus bit.lt turiniui), paleiskite skriptą:

```bash
pnpm run scrape
```

arba išsiųskite `POST` užklausą į `/api/scrape` su `x-api-key` headeriu. Failą `data/bit_urls.txt` galite papildyti naujomis kursų nuorodomis.

### Klausimų banko keitimas

Testo klausimai aprašyti `components/TestWizard.tsx`. Pridėkite naujų arba koreguokite esamus, priskirdami jiems kategorijas (programming, data, devops, design, pm, marketing), kad „match“ logika galėtų juos naudoti.

### Naujų modelių tiekėjų pridėjimas

Failas `lib/llm.ts` turi adapterį skirtingiems tiekėjams. Norėdami integruoti kitą LLM API, pridėkite naują „provider“ ir atitinkamą API skambutį.

## Limitacijos

- Vietinis „embeddings“ režimas („miniLM“) generuoja vektorius naršyklėje, todėl didesniems korpusams gali būti lėtas. Jei turite OpenAI raktą, nustatykite `EMBEDDINGS=openai`.
- Vietinis LLM režimas nesugeba generuoti sudėtingų atsakymų, todėl rekomenduojama naudoti OpenAI arba Gemini API.
- RAG paieška remiasi `courses.json`; jei šis failas nėra atnaujintas, atsakymai gali būti pasenę.

## Licencija

Šis projektas skirtas edukaciniams tikslams ir nėra oficialus BIT produktas. Naudokite atsakingai, gerbdami bit.lt naudojimo sąlygas ir robots.txt.
