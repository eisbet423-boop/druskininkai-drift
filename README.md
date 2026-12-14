# Druskininkai Drift V6 — Digital Twin release candidate

Naršyklinis 3D vairavimo žaidimas su galiniais ratais varomu kupė ir 15 km spindulio žemėlapiu. Startuosi M. K. Čiurlionio gatvėje prie „Aido“. Nuvilk vaizdą į šoną, kad apžiūrėtum pastatus. Automobiliui pajudėjus kamera vėl seka važiavimo kryptį.


## V6 — skaitmeninio miesto integracija (2026-12-14)

- **Tikra geometrija:** 18 920 esamų OSM / GRPK pastatų kontūrų, suderintų su paketu. 18 916 kontūrų eilučių susietos su nauju katalogu. 6 632 kontūrų įrašai gavo vienareikšmį registruotą aukštų skaičių; 1 418 pataisyti, 454 anksčiau įvertinti aukščiai perskaičiuoti, o LiDAR aukščiai nepakeisti. 708 nesusieti RC taškai neturi patvirtinto kontūro, todėl jų vietoje nekurti fiktyvūs pastatai.
- **Keliai:** 23 nauji OSM keliai ir 2 aiškūs GRPK ruožai (~1,518 km), neperdengiami su esamu kelių ir takų tinklu. Išsaugoti 13 šviesoforų, 30 tilto denių, AI eismas, 197 perėjos bei ženklai. Istoriniai 2017 m. vaizdai naudojami kaip nuorodos, ne kaip dabartinio ženklinimo įrodymas.
- **Reljefas:** visas 15 km regionas remiasi 20 m apskaičiuotu DTM (1 766 365 galiojančių langelių), pereinant į SRTM už patikimų ribų. Tikrinimo MAE ~1,16 m kontroliniuose taškuose. DEM pirminė skiriamoji geba apie 30 m; tai nėra geodezinė nuotrauka.
- **Ortofoto žaidime:** 290 1,536 × 1,536 km blokų (25 centro 1,5 m/px ir 265 regiono 4 m/px), su aiškiai skaidriomis nepadengtomis vietomis. Naudojami licencijuoto ORT10LT 2024–2026 mozaikos duomenys. Virš jų piešiami kelių, šaligatvių, vandens, pastatų ir aikštelių sluoksniai. Už Lietuvoje padengtos zonos naudojama procedūrinė danga. Atmintyje laikomi daugiausia 8 dekoduoti ortofoto blokai; vietinės tekstūros atlaisvinamos su chunk'u.
- **Fasadai:** 29 įvesties foto profiliai peržiūrėti + 10 papildomų identifikuotų istorinių eksterjerų. Pataisyta Maxima / IKI katalogo tapatybė (Maxima XX nr. 99, IKI nr. 107); V6 naujos nuotraukų rekonstrukcijos apima Vynoteką, Norfa XL, Liškiavos bažnyčią, Leipalingio dvarą ir bažnyčią, varpinę, Švendubrės koplyčią, Ratnyčios parapijos namus bei septynis mokyklų / prekybos pastatus. Fasadų medžiagų atlasas ir tikros kontūrų formos, atskiri stogai, langai, portalai bei individualios iškabos. Penki originalių licencijuotų Wikimedia nuotraukų perspektyviškai ištiesinti elementai panaudoti Vynotekos, Norfa XL ir Atgimimo mokyklos fasaduose ([autorystė](src/assets/facades/LICENSES.md)). Kiti fasadai tebėra pagal OSM žymas ir aukštų duomenis procedūriškai interpretuoti; tai nėra visų fasadų fotogrametrinis 1:1 skenas.
- **Atkūrimo atsekamumas:** [pastatų katalogas](research/v6/building-integration.csv.gz), [pagrindinės foto pastabos](research/v6/facade_observations.csv), [papildomi eksterjerai](research/v6/extra-facade-observations.csv), [keliai](research/v6/added-roads.csv), [aukščio profiliai](research/v6/ROAD_PROFILES_summary.csv.gz), [licencijos](research/v6/LICENSES.md). Žemėlapio generatorius: `PYTHONPATH=<GIS dependencies> python scripts/upgrade_v6.py /path/to/digital-twin/output` (pradžiai atkurti V5 public/zone*.bin; V6 atsisako pakartotinai modifikuoti savo duomenis).

**Greitas paleidimas:** parsisiųsk savarankišką V6 HTML ir atidaryk Chrome, Edge arba Firefox naršyklėje; serverio nereikia. V6 vieno failo versija ~23 MB. Low rekomenduojamas silpnesniems kompiuteriams ir mobiliesiems. Žr. [V6 testus](research/validation-v6.md).

## Kur pradėti

Spustelėk mažąjį žemėlapį ir pasirink **Vieta**. Visoje zonoje yra 49 pasirinkimai (8 V6 orientyrų peržiūros vietos). Siūlomas trumpas maršrutas nuo „Aido“ veda M. K. Čiurlionio gatve vakarų kryptimi pro „The House“ ir bažnyčią iki Druskonio. Norėdamas išbandyti slydimą pasirink A4 žiedą.

| Vieta | Ką verta apžiūrėti |
| --- | --- |
| Aidas | Stiklo segmentai, atspindžiai, trys pagrindinės iškabos, aikštelė, stotelė ir perėja |
| The House | Šlaitinis stogas, mediniai turėklai, lauko stalai ir dengta terasa |
| Pušynas | Banguojantys balkonai, viršutiniai apvalūs langai ir stiklinis apatinis aukštas |
| Vandens parkas ir AQUA | Du apžvalgos taškai prie stiklinių korpusų, kupolų ir čiuožyklų |
| Druskonis ir Laisvės aikštė | Muziejaus kolonos ir bokštelis, cerkvės kupolai |
| Grand SPA Lietuva ir autobusų stotis | Viešbučių fasadai bei medinės stoginės interpretacija |

### Kiek tikslus atkūrimas

Žaidimo horizontalioje plokštumoje viena koordinatės atkarpa atitinka maždaug vieną metrą. Naudojama vietinė geografinė projekcija. Pastatų sienos, stogų pagrindai, kiemai, susidūrimų ribos ir mažasis žemėlapis remiasi tais pačiais OSM ir GRPK kontūrais, suapvalintais iki 0,5 m. Kai kuriuose pastatuose vizualinė geometrija atsikiša už kontūro arba yra kiek įtraukta, pavyzdžiui, po balkonais.

Aukščiai daugiausia paremti GRPK ir LiDAR statistika, o OSM height/levels bei roof:shape žymos naudojamos, kai pateiktos. Nežinomi fasadai, aukštų skaičiai ir stogo tipai vertinami procedūriškai; jie nėra išmatuoti. Išskirtinių statinių detalės sumodeliuotos atskirai pagal nuotraukas, likusios sienos ir langai generuojami. Parduotuvių pavadinimai atitinka turėto duomenų rinkinio arba nuotraukos laikotarpį. Vitrinų vietos, medžiai, automobilių išdėstymas aikštelėse ir modernios stoties stoginė yra apytiksliai. Visos teritorijos fasadai nėra fotogrametriškai išmatuoti.


## V5 – pastatai, miško kadastras, eismas ir BMW

- 1 140 papildomų GRPK pastatų kontūrų, iš viso 18 920. 541 papildomo statinio aukštis paremtas LiDAR, 599 – įvertintas. 5 826 OSM adresų žymos; namų numeriai rodomi prie artimų pastatų. Fasadai individualizuojami pagal geometriją, paskirtį, turimus architektūrinius atributus ir deterministinį variantą, tačiau ne visi patikrinti nuotraukose.
- Šv. Jokūbo g. 17 istorinė vila ir Ateities g. 9 daugiabutis patikslinti pagal viešus restauravimo / renovavimo šaltinius. Žaidime yra 41 greito perkėlimo vieta.
- 22 859 miškų sklypų atributai iš oficialaus miškų kadastro, 3 649 medžių duomenų chunk'ai. Atskiri pušų, eglių, beržų ir kitų lapuočių modeliai; sklypo vyraujanti rūšis ir vidutinis aukštis naudojami kartu su V4 ortofoto išvestiniais lajų centrais. Želdiniai nėra kiekvieno realaus medžio inventorizacija.
- 16 588 DTM aukščio statistikos taškai, interpoliuojami 16 m žingsniu centrinėje 8,192 km pločio srityje, toliau – ankstesnis SRTM. 30 tiltų kelio linijų aukščio profilių, atskira pakelta važiuojamoji dalis, turėklai ir atramos. Tilto konstrukcija bei kelių nuolydis yra interpretacija, ne inžinerinis matavimas.
- 12 447 atkarpų ir 321 gatvės auditavimo katalogas. Tik 55 atkarpose yra tiesioginiai OSM ženklinimo atributai; likusios 12 392 interpretuojamos pagal kelių klasę, juostų skaičių ir papildomas žymas.
- 13 veikiančių šviesoforų taškų, AI eismo grafas (20 761 kryptinė briauna), eismo kryptys, sustojimai ir praleidimas, reakcija į žaidėją. Eismo tankis pagal grafikos režimą 7 / 13 / 22, galima išjungti. Tik žaidimo šviesoforų ciklai, ne realių sankryžų valdiklių duomenys.
- Garaže – BMW M3 E30, E36 ir E46 originalūs stilizuoti modeliai bei ankstesnis automobilis; keičiama spalva. Išsaugota ankstesnė bendra drifto fizika, kameros ir valdymas. Modeliai nėra gamintojo skenuoti ar licencijuoti modeliai, o jų fizika nėra individualaus BMW simuliacija.
- Automatinis Low silpniems / mobiliems įrenginiams, kintamas DPR, ribotas aktyvių chunk'ų ir AI automobilių skaičius. Diagnostika pauzės lange.
- V5 audito duomenys: [added buildings](research/added-buildings-v5.csv), [road marking audit](research/road-marking-audit-v5.csv), [validation](research/validation-v5.md). V5 atnaujinimas vykdomas ant V4 duomenų (atkūrus V4 zone failus); su pirminiais V4 geoduomenų cache failais ir Python priklausomybėmis paleisti `python scripts/forest_fetch.py ../data/forest-v5`, tada `python scripts/upgrade_v5.py ../data`. Pirmiau atsisiųsti išrašus kaip aprašyta ankstesnių etapų skyriuje.

## V4 – miesto gatvių ir želdinių tikslinimas

- 12 447 chunk kelių atkarpų susietos su 4 058 OSM kelio linijomis; 1 524 atkarpose išsaugotas greičio limitas, 693 – juostų skaičius, 138 – šaligatvių atributai. Fiziniai kelio pločiai ir važiavimo logika išsaugoti.
- 9 oficialaus ORT10LT klodai (36 km², 0,5 m eksporto pikselis) panaudoti vietinei paviršiaus analizei. Išvestiniai duomenys: 4 352 stogų RGB įverčiai, 10 760 galimų medžių lajų centrų, 274 3 m paviršiaus klasių chunk'ai. V5 originalios ortofoto nuotraukos nebuvo pakuojamos; V6 prideda optimizuotą vaizdo dangą. Vieši duomenys pagal CC BY 4.0, © NŽT / SSVA.
- 134 pagal tikras kelių sankryžas išvestos gatvių pavadinimų lentelės; 153 Give Way, 24 Stop, 13 šviesoforų taškų iš OSM; papildomi dviračių stovai, šiukšliadėžės, fontanai, stulpai, informacinės vietos, medžių eilės, gyvatvorės. Mapped points are retained even where a physical model is not yet possible. V4 ženklai buvo tik vizualūs; V5 pridėtas eismas.
- 73 OSM pavadinimų įrašai fasadų kataloge (21 papildymas nuo V3). M. K. Čiurlionio g. 71, 99 ir prekybos centras 107 tikrinti 2026 m. rugpjūčio Google Street View panoramomis (tik vizualinė peržiūra). Atkurti dekoratyvūs tiltelio turėklai, Maxima XX plytų fasadas, IKI tamsaus fasado juosta, iškabos, papildoma parkavimo aikštelė, gatvės detalės; Ratnyčios bažnyčia, Eglė+, ligoninė, Lidl gavo atskirus profilius. 4 naujos greito perkėlimo vietos.
- Šaltinių ir pastabų sąrašas: [research/validation-v4.md](research/validation-v4.md). Tyrimų katalogai: [street inventory](research/street-inventory-v4.csv), [stogų spalvos](research/roof-colors-v4.csv.gz). Atkurti duomenis po V3 generavimo nuosekliai: `python scripts/street_inventory.py ../data/lt.pbf ../data/by.pbf`, `python scripts/ortho_fetch.py ../data/ortho-v4`, `python scripts/ortho_enrich.py ../data/ortho-v4`, `python scripts/ground_inventory.py ../data/ortho-v4`. Nevykdyti dviejų zone generatorių lygiagrečiai.
- Tai ne geodeziškai patvirtinta 1:1 fotogrametrija: stogų spalvos, lajų centrai ir dangos klasės yra ortofoto interpretacija (galimos šešėlių/žolės klasifikavimo klaidos), fasadų modeliai – originalios rekonstrukcijos, o ne realių nuotraukų tekstūros. Kiti pastatai ir miškai iš V3 geometrijos šaltinių. Tiksli kiekvieno privataus pastato architektūra ir medžio rūšis dar nėra žinomos. 

## V3 – duomenimis paremta architektūra

- Atsisiųsti 22 471 oficialūs GRPK objektai aplink miestą; apskritime rasta 17 946 poligonų dalių. Susiejimas atliktas geometriniu persidengimu, vengiant artimiausio taško klaidų.
- 14 633 OSM kontūrų susieti su GRPK, 12 288 anoniminių kontūrų pakeisti tikslesniais GRPK kontūrais, pridėti 1 494 papildomi objektai, kurių OSM žemėlapyje nebuvo. Galutinis skaičius 17 780 (V2: 16 286).
- 15 539 modelių aukščiai apskaičiuoti pagal LiDAR aukščių kvantilius, 4 turi OSM aukštį, 16 remiasi OSM aukštų skaičiumi; 2 221 liko su apytiksliu aukščiu. Tikras stogo tipas iš OSM žinomas 79 įrašams; likę tipai įvertinti pagal aukščių sklaidą, formą ir foto profilius. GRPK apima Lietuvos teritoriją, ne Baltarusiją.
- 19 papildomų foto profilių (18 skirtingų pastatų pavadinimų, du „Galia“ korpusai) aprašyti [photo-profiles.json](research/photo-profiles.json). Tai rekonstruoti architektūros bruožai, o ne fotogrametriniai modeliai. Biblioteka turi išlenktą stogą ir stoglangius, vilos individualius frontonus, gydyklos kolonų ritmą ir sanatorijos balkonų juostas. Nuotraukų tekstūros nekopijuotos.
- 2K bendras fasadų atlasas su 64 skirtingais langų, durų, medienos, betono, vitrinų ir balkonų variantais; stogo geometrija kerpama pagal pastato poligoną, o ne pastato stačiakampį. Specialios V2 skulptūrinės detalės išsaugotos.
- Poly Haven CC0 fotografinių asfalto, šaligatvių ir grunto medžiagų mažos WebP versijos, filmic spalvų atvaizdavimas ir atnaujintos medžių siluetų tekstūros. InstancedMesh ir chunk LOD išsaugoti.
- Įkelti 42 OSM pažymėtų oro elektros linijų objektai ir 613 pažymėtų stulpų bei bokštų. Laidų aukštis, įlinkis ir stulpo forma apytiksliai.
- Pilną įrašų katalogą galima rekonstruoti: `cat research/catalog/buildings-v3.csv.gz.part-* > buildings-v3.csv.gz`. Kataloge saugomi vidiniai identifikatoriai, originalūs OSM way/relation ID ir nuorodos, GRPK identifikatoriai, centroidai ir LiDAR statistika, V3 bazinis modelis bei atskiri vaizdinio profilio laukai. Foto profilio rankinės pataisos nėra geodeziniai matavimai.

### Papildomi šaltiniai

Valstybės duomenų agentūra ir SSVA: [GRPK pastatų aukščiai ir tūriai](https://www.arcgis.com/home/item.html?id=0e060a133ea847558125bfb5d8f31d72), CC BY 4.0. GRPK kontūrai 2026 m. vasario mėn., Lidar_DR_LT 2019–2022 m. Objektų rekonstrukcija, geometrijos supaprastinimas ir duomenų sujungimas yra šio projekto darbas. Kombinuotas OSM išvestinis žemėlapis – ODbL 1.0; pirminis GRPK – CC BY 4.0.

Vaizdinė informacija: [Druskininkų turizmo katalogas](https://druskininkai.lt/apgyvendinimas/), [medinė architektūra](https://druskininkai.lt/poilsio-zemelapiai/medine-architektura/), [istorinės gydyklos](https://pastataikalba.lt/druskininkai/pastatas/viesbutis-europa-royale-druskininkai-buv-senosios-gydyklos/), [bibliotekos apdaila](https://www.etexfibrecement.com/lt-lt/igyvendinti-objektai/druskininku-savivaldybes-viesoji-biblioteka/). Detalūs nuotraukų URL pateikti foto profilių kataloge.

[Poly Haven Asphalt 02](https://polyhaven.com/a/asphalt_02), [Pavement 02](https://polyhaven.com/a/pavement_02), [Grass Path 2](https://polyhaven.com/a/grass_path_2), CC0. 
Nė vienas Hoodas.lt žaidimo modelis, tekstūra ar sąsaja nekopijuota.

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

Statiniam talpinimui nukopijuok visą `dist/` turinį. Vienam savarankiškam failui paleisk `npm run offline` ir pasiimk `dist/Druskininkai-Drift.html`. Kiekvienas naujas surinkimas išvalo ankstesnį dist katalogą. Dėl įterpto Rapier WASM Vite įspėja apie didesnį nei 500 kB JS paketą. V6 savarankiškas HTML užima apie 23 MB (V5 buvo apie 7,6 MB).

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
| Užpildytos erdvinės dalys | 4 934 |
| OSM kelių objektai | 4 058 |
| Kelių, privažiavimų ir miško keliukų ašių ilgis prieš mastelio pakeitimą | apie 1 974 km |
| Pastatų kontūrų įrašai | 18 920 |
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

Skriptas parsisiunčia naujausius PBF ir HGT failus bei GRPK geometriją ir aukščių statistiką, todėl rezultatas gali skirtis. `extract.py` atrenka linijas ir daugiakampius, `map.py` sujungia išrašus, iškerpa spindulį, skaičiuoja pastatų orientaciją, sukuria reljefą ir suspaudžia atlasą. `zone*.bin` yra vieno gzip srauto dalys, jungiamos skaitine tvarka. `crossings.py` atskirai paruošia sankryžų perėjas. `paths.py` atrenka Lietuvos pusės takus ir gatvės objektus. `shopfronts.py` pagal taško patekimą į poligoną susieja OSM įstaigas su pastatais 4,75 km spinduliu ir įrašo [venues.json](src/venues.json).

Pridėdamas savitą pastatą, surask jo vidinį Osmium Area ID (way × 2, relation × 2 + 1; kataloge yra ir originalus OSM ID), patikrink kontūrą ir įrašyk apdailos logiką į [buildings.ts](src/buildings.ts) arba [storefronts.ts](src/storefronts.ts). Gatvės pusės briaunos nurodomos nesumažintais vietiniais metrais iš kairės į dešinę, žiūrint iš lauko. Apžvalgos vietas keisk [map.ts](src/map.ts). Atnaujinus PBF patikrink, ar individualių modelių ID ir briaunos tebeatitinka pastatus.

## Patikra ir ribos

Paleidęs Vite kūrimo serverį atverk [physics.html](http://localhost:5173/physics.html). Šis testas pereina per visas 41 vietą, atlieka 470 fiksuotų fizikos žingsnių, tikrina pastatų poligonus, vidinius kiemus, devynis orientyrus, aikštelės susidūrimų zonas, įsibėgėjimą, taškus ir grįžimą į kelią. Paskutinė eilutė turi būti **PASS**.

Rapier 3D skaičiuoja kėbulo judėjimą horizontalioje plokštumoje su 90 Hz žingsniu, padangų impulsais ties ašimis ir pastatų sienomis bei stovinčių automobilių kliūtimis. Vaizduojamas automobilio aukštis ir pasvirimas seka reljefą. Vandenyje automobilis grąžinamas į kelią. Medžiai, atitvarai ir žibintai yra dekoratyvūs. V5 AI eismas veikia ir atsižvelgia į šviesoforus, tačiau nėra nepriklausomos pakabos, tikslių daugiaaukščių sankryžų fizikos ar pilnos kiekvieno pastato foto rekonstrukcijos. Miškų tankis, fasadai, perėjų ženklai ir apšvietimas stilizuoti. Galimi ženklinimo persidengimai.

Tikrinant naudota „Chromium“ ir jutiklinio ekrano emuliacija. Realių telefonų FPS neišmatuotas. V5 testų rezultatai ir neišspręstos ribos aprašyti [research/validation-v5.md](research/validation-v5.md).
