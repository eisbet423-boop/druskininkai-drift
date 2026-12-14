# Druskininkai Drift V2

Naršyklinis 3D vairavimo žaidimas su galiniais ratais varomu kupė ir 15 km spindulio žemėlapiu. Startuosi M. K. Čiurlionio gatvėje prie „Aido“. Nuvilk vaizdą į šoną, kad apžiūrėtum pastatus. Automobiliui pajudėjus kamera vėl seka važiavimo kryptį.

## Kur pradėti

Spustelėk mažąjį žemėlapį ir pasirink **Vieta**. Visoje zonoje yra 22 pasirinkimai. Siūlomas trumpas maršrutas nuo „Aido“ veda M. K. Čiurlionio gatve vakarų kryptimi pro „The House“ ir bažnyčią iki Druskonio. Norėdamas išbandyti slydimą pasirink A4 žiedą.

| Vieta | Ką verta apžiūrėti |
| --- | --- |
| Aidas | Stiklo segmentai, atspindžiai, trys pagrindinės iškabos, aikštelė, stotelė ir perėja |
| The House | Šlaitinis stogas, mediniai turėklai, lauko stalai ir dengta terasa |
| Pušynas | Banguojantys balkonai, viršutiniai apvalūs langai ir stiklinis apatinis aukštas |
| Vandens parkas ir AQUA | Du apžvalgos taškai prie stiklinių korpusų, kupolų ir čiuožyklų |
| Druskonis ir Laisvės aikštė | Muziejaus kolonos ir bokštelis, cerkvės kupolai |
| Grand SPA Lietuva ir autobusų stotis | Viešbučių fasadai bei medinės stoginės interpretacija |

### Kiek tikslus atkūrimas

Žaidimo horizontalioje plokštumoje viena koordinatės atkarpa atitinka maždaug vieną metrą. Naudojama vietinė geografinė projekcija. Pastatų sienos, stogų pagrindai, kiemai, susidūrimų ribos ir mažasis žemėlapis remiasi tais pačiais OSM kontūrais, suapvalintais iki 0,5 m. Kai kuriuose pastatuose vizualinė geometrija atsikiša už kontūro arba yra kiek įtraukta, pavyzdžiui, po balkonais.

Aukštai, medžiagos ir stogai remiasi OSM, kai žymos pateiktos. Trūkstamos reikšmės apskaičiuojamos. Išskirtinių statinių detalės sumodeliuotos atskirai pagal nuotraukas, likusios sienos ir langai generuojami. Parduotuvių pavadinimai atitinka turėto duomenų rinkinio arba nuotraukos laikotarpį. Vitrinų vietos, medžiai, automobilių išdėstymas aikštelėse ir modernios stoties stoginė yra apytiksliai. Visos teritorijos fasadai nėra fotogrametriškai išmatuoti.

## Paleidimas

Jei jau turi paruoštą **Druskininkai-Drift.html**, atsisiųsk ir atidaryk šį failą šiuolaikinėje naršyklėje su WebGL 2, WebAssembly ir DecompressionStream. Jame yra visi žemėlapio duomenys, šriftai ir variklis. Telefono failų peržiūros programa gali blokuoti scenarijus. Tokiu atveju naudok toliau aprašytą vietinio tinklo būdą.

### Iš kodo kompiuteryje

Patikrinta su Node.js 24 ir npm 11. Reikia prieigos prie šios saugyklos. Atsisiuntus ZIP archyvą pakanka išskleisti jį, atverti terminalą projekto aplanke ir pradėti nuo `npm ci`.

```sh
git clone https://github.com/eisbet423-boop/druskininkai-drift.git
cd druskininkai-drift
npm ci
npm run dev
```

Atverk terminale pateiktą adresą, įprastai [localhost:5173](http://localhost:5173). Tiesiogiai atidarytas projekto `index.html` neveiks, nes jam reikia Vite. Jei reikia tik vietinės prieigos, naudok `npx vite --host 127.0.0.1`.

### Telefone per namų tinklą

1. Prijunk telefoną ir kompiuterį prie to paties patikimo „Wi-Fi“ tinklo.
2. Kompiuteryje paleisk `npm run dev` ir palik terminalą atidarytą.
3. Telefono naršyklėje įvesk visą Vite nurodytą **Network** adresą su prievadu. Telefone „localhost“ nurodo patį telefoną.
4. Jei kompiuteris prašo leidimo, suteik prieigą tik privačiame tinkle. Baigęs sustabdyk serverį su Ctrl+C.

### Surinkimas

```sh
npx tsc --noEmit
npm run build
npm run preview
```

Statiniam talpinimui nukopijuok visą `dist/` turinį. Vienam savarankiškam failui paleisk `npm run offline` ir pasiimk `dist/Druskininkai-Drift.html`. Kiekvienas naujas surinkimas išvalo ankstesnį dist katalogą. Dėl įterpto Rapier WASM Vite įspėja apie didesnį nei 500 kB JS paketą. Visas savarankiškas HTML užima apie 7,6 MB.

## Valdymas

| Veiksmas | Klaviatūra ir pelė | Telefonas |
| --- | --- | --- |
| Greitėti | W arba ↑ | ▲ |
| Stabdyti, paskui važiuoti atbulomis | S arba ↓ | ▼ |
| Vairuoti | A ir D arba ← ir → | Kairieji mygtukai |
| Rankinis stabdys | Space | DRIFT |
| Keisti kamerą | C | Kameros piktograma |
| Apsižvalgyti iš galo ar vairuotojo vietos | Vilkti pele | Vilkti pirštu |
| Grįžti ant kelio | R | Apskrita rodyklė |
| Pauzė, grafika, paros metas, garsas | Esc arba slankiklių mygtukas | Slankiklių mygtukas |
| Keisti vietą | Spustelėti mini žemėlapį ir pasirinkti vietą | Paliesti mini žemėlapį ir pasirinkti vietą |

Garsas pradedamas po pirmo veiksmo. Kamerų seka yra „Drift Chase“, vairuotojo akių lygis (1,6 m), kapotas. Perkėlus automobilį prie orientyro, sekimo kamera pasisuka į pastatą. Spausk R, jei iškart nori žiūrėti tiesiai.

**Pirmas slydimas žaidime.** Įsibėgėk iki maždaug 50–65 km/h, trumpam pasuk ir paspausk rankinį. Atleisk rankinį, reguliuok gazą ir trumpai vairuok prieš slydimą. Daugiklis kyla iki ×5. Nutrūkus slydimui, kitam posūkiui turi 1,65 s. Taškai saugomi tik iki puslapio perkrovimo.

## Mastelis ir našumas

Redaguok [src/mapConfig.ts](src/mapConfig.ts), po to atnaujink naršyklę arba pakartok surinkimą.

- `worldScale = 1` išlaiko apytikslį 15 km spindulį. Pasirinkus `0.65` žaidimo spindulys bus apie 9,75 km. Automobilio matmenys nesikeičia.
- `roadWidth = 1.09` praplatina kelius 9 % driftui. Bazinis plotis gaunamas pagal OSM plotį, juostų skaičių arba kelio klasę.
- `activeZone = 'center'` apriboja važiavimą iki 3 km ir paslepia tolimesnes perkėlimo vietas. `'full'` leidžia visą zoną. Skiltyje `radius` galima ribą mažinti. Didesniam nei 15 km spinduliui reikia išplėsti duomenų atranką, DEM tinklelį ir generuoti naują rinkinį.
- `terrainStrength` keičia aukščių skirtumus. `origin` ir `tileMeters` turi sutapti su generatoriaus parametrais.

| Režimas | Didžiausias DPR | Matomumo nustatymas | Šešėlių tekstūra | Dūmų dalelės |
| --- | ---: | ---: | ---: | ---: |
| Low | 1 | 290 m | išjungta | 16 |
| Medium | 1,35 | 450 m | 1024² | 32 |
| High | 1,8 | 640 m | 2048² | 56 |

Jutikliniams įrenginiams parenkamas Low. Jeigu vaizdas trūkčioja, pirmiausia sumažink grafikos kokybę. Visas suspaustas duomenų rinkinys įkeliamas vieną kartą. 3D geometrija, tekstūros ir detalumo lygiai kuriami aplink automobilį, tolimų dalių ištekliai atlaisvinami. Kiekviena dalis apima 384 × 384 realius metrus. Pasikartojantys objektai naudoja InstancedMesh. Automobilio detalės sujungtos pagal medžiagas. Vienu metu saugoma iki 440 padangų žymių atkarpų.

## Žemėlapis ir šaltiniai

Centras 54.015, 23.980. Pateiktas rinkinys sudarytas iš 2026-12-13 [Lietuvos](https://download.geofabrik.de/europe/lithuania.html) ir [Baltarusijos](https://download.geofabrik.de/europe/belarus.html) „Geofabrik“ išrašų. Apskritimas kerta sieną. Skaičiai pateikti [zone.json](public/zone.json).

| Duomenys | Kiekis |
| --- | ---: |
| Užpildytos erdvinės dalys | 4 933 |
| OSM kelių objektai | 4 058 |
| Kelių, privažiavimų ir miško keliukų ašių ilgis prieš mastelio pakeitimą | apie 1 974 km |
| Pastatų kontūrų įrašai | 16 286 |
| Takų ir pėsčiųjų zonų objektai | 1 126 |
| Stotelių taškai / suolai / tvoros | 169 / 87 / 149 |
| Stovėjimo aikštelių objektai | 131 |
| Papildomi įstaigų taškai / jiems priskirti pastatai | 52 / 41 |
| Vandens geometrijų įrašai | 1 075 |
| Miško geometrijų įrašai | 725 |
| Tiltų / žiedų kelių atkarpos | 16 / 9 |
| Lietuvos pusės perėjų kandidatai | 172 |

Objektai skaičiuojami prieš išskirstymą į dalis. Vieną ežerą, tiltą ar žiedą gali sudaryti keli objektai. Įtraukti Nemuno, Druskonio, Vijūnėlės tvenkinio ir Ratnyčėlės duomenys. Geometrija supaprastinta, dalis smulkių pastatų, siaurų perėjų ir trumpų keliukų praleista. Kelių žymos ir greičio ribojimai nėra navigaciniai duomenys.

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Išvestiniams žemėlapio duomenims taikoma [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). OSM MCP naudotas gyvenvietei, tiltams, žiedams ir perėjoms tikrinti.
- Aukščiai iš [AWS atvirų reljefo duomenų](https://registry.opendata.aws/terrain-tiles/) „Skadi“ HGT išklotinių N53E023, N53E024, N54E023, N54E024. Aukščiai glodinami ir išsaugomi 64 m tinkleliu.
- [Google Maps gatvės panorama](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=54.014902,23.979948) prie M. K. Čiurlionio g. 71 padėjo parinkti takų atspalvius, želdynus ir gėlynus. [Druskininkų medinė architektūra](https://druskininkai.lt/takai-marsrutai/medine-architektura/) įkvėpė šlaitinius stogus, pastelines sienas ir verandų detales. Žaidime nėra „Google“ panoramų ar jų tekstūrų.
- [SSVA ortofotografija](https://www.geoportal.lt/) padėjo vertinti aplinkos išdėstymą. [„Aido“ fasadas](https://www.newsec.lt/nt/lt/parduodami-investiciniai-projektai-druskininkuose-m-k-ciurlionio-g-50-882), [„Pušynas“](https://pusynas-spa.druskininkai-hotels.com/en/), [„The House“](https://welovelithuania.com/kur-pavalgyti-druskininkuose/), [vandens parkas](https://www.tv3.lt/naujiena/gyvenimas/kur-keliauti-su-vaikais-10-sauniausiu-vietu-lietuvoje-n913069) ir [stoties architektūrinis projektas](https://www.lrytas.lt/bustas/architektura/2026/04/28/news/naujovemis-stebinanciame-kurorte-isskirtiniu-ikurtuviu-laukimo-metas-42170324) buvo vaizdiniai orientyrai. Pačios nuotraukos į žaidimą neįtrauktos.
- „Three.js Resources“ [instancijų](https://threejsresources.com/guides/instancing), [apšvietimo](https://threejsresources.com/guides/lighting) ir [našumo](https://threejsresources.com/guides/performance-optimization) gairės. „Context7“ naudotas tikrinant Rapier.js, Vite ir TypeScript API. Priklausomybių licencijos pateiktos [NOTICES.txt](public/NOTICES.txt).

### Duomenų atkūrimas

Žaidimui pakanka į saugyklą įtrauktų duomenų. Atnaujinimui reikės Bash, curl, Python 3.12 ir kelių GB laisvos vietos. Paleisk projekto šaknyje.

```sh
python -m venv .venv
source .venv/bin/activate
pip install -r scripts/requirements.txt
bash scripts/download.sh
npm run offline
```

Skriptas parsisiunčia naujausius PBF ir HGT failus, todėl rezultatas gali skirtis. `extract.py` atrenka linijas ir daugiakampius, `map.py` sujungia išrašus, iškerpa spindulį, skaičiuoja pastatų orientaciją, sukuria reljefą ir suspaudžia atlasą. `zone*.bin` yra vieno gzip srauto dalys, jungiamos skaitine tvarka. `crossings.py` atskirai paruošia sankryžų perėjas. `paths.py` atrenka Lietuvos pusės takus ir gatvės objektus. `shopfronts.py` pagal taško patekimą į poligoną susieja OSM įstaigas su pastatais 4,75 km spinduliu ir įrašo [venues.json](src/venues.json).

Pridėdamas savitą pastatą, surask jo OSM ID, patikrink kontūrą ir įrašyk apdailos logiką į [buildings.ts](src/buildings.ts) arba [storefronts.ts](src/storefronts.ts). Gatvės pusės briaunos nurodomos nesumažintais vietiniais metrais iš kairės į dešinę, žiūrint iš lauko. Apžvalgos vietas keisk [map.ts](src/map.ts). Atnaujinus PBF patikrink, ar individualių modelių ID ir briaunos tebeatitinka pastatus.

## Patikra ir ribos

Paleidęs Vite kūrimo serverį atverk [physics.html](http://localhost:5173/physics.html). Šis testas pereina per visas 22 vietas, atlieka 470 fiksuotų fizikos žingsnių, tikrina pastatų poligonus, vidinius kiemus, devynis orientyrus, aikštelės susidūrimų zonas, įsibėgėjimą, taškus ir grįžimą į kelią. Paskutinė eilutė turi būti **PASS**.

Rapier 3D skaičiuoja kėbulo judėjimą horizontalioje plokštumoje su 90 Hz žingsniu, padangų impulsais ties ašimis ir pastatų sienomis bei stovinčių automobilių kliūtimis. Vaizduojamas automobilio aukštis ir pasvirimas seka reljefą. Vandenyje automobilis grąžinamas į kelią. Medžiai, atitvarai ir žibintai yra dekoratyvūs. Nėra eismo, nepriklausomos pakabos, tikslių daugiaaukščių sankryžų ar pilnos kiekvieno pastato rekonstrukcijos. Miškų tankis, fasadai, perėjų ženklai ir apšvietimas stilizuoti. Galimi ženklinimo persidengimai.

Tikrinant naudota „Chromium“ ir jutiklinio ekrano emuliacija. Realių telefonų FPS neišmatuotas. Tolesni darbai pagal svarbą būtų fizinių telefonų profiliavimas su renderer.info, ratų kontaktų ir tiltų aukščio modeliavimas, paskui tikslesni fasadai pagal originalius eskizus.
