# Druskininkai Drift V9 · būsena

## Alpha 9 · 2026-12-26

[Žaisti](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site/) · [15 palyginimų](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site/palyginimas.html) · [Windows ir Web](https://github.com/eisbet423-boop/druskininkai-drift/actions/runs/51925726197)

**Reljefo etapas atviras.** Tikrinti visi 4 935 langeliai, 9 678 bendros kraštinės ir 47 950 unikalių atkarpų. Žaidime N perkelia prie „Snow Arena“, 6 prie „Circle K“, 7 prie A4 žiedo, 3 ant Druskininkų tilto. A4 žiedas ir degalinė yra atskiros vietos. Visos 59 starto vietos išlaikytos.

Prieš ir po pakartotas 11,156 km maršrutas. 185 staigūs vertikalaus poslinkio pokyčiai virš 10 mm sumažėjo iki 0. Dar yra 4 261 stačių kelio žingsnių žyma, iš jų 648 naujos. Automatiškai sujungtų pamatų imtyje liko 93 galimi įsmigimai. Vienas naujas ID 493359352. 13 pastatų trūksta bendros pamatų patikros.

Pirmiausia taisyti likusius aukščių neatitikimus ir langelių prijungimo trukmę. Toliau nesiimti naujų fasadų, kol nepatikrintas reljefas. Standartinis POTATO matavimas su llvmpipe 15,84 FPS. Senesnio kompiuterio su 4 GB RAM bandymo dar nėra.

[Visos zonos auditas](TERRAIN_AUDIT.md) · [Pakeisti failai ir metodas](TERRAIN_FIXES.md) · [Testai](TERRAIN_VALIDATION.md)

## Alpha 8 · 2026-12-21

[Kurorto maršrutas](MAP_PROGRESS.md) · [59 vietos](LOCATION_INVENTORY.md) · [Šaltiniai](SOURCE_USAGE.md) · [Patikros](TEST_RESULTS.md).

Atnaujinta 12 rakursų. Klavišai 1–5 atveria Laisvės aikštę, AQUA, Druskininkų tiltą, vilą „Linksma“ ir bažnyčią. Klavišai 6–9 bei 0 palikti ankstesnėms vietoms. Cerkvės apdaila, tilto žibintai, terasos įranga ir bažnyčios stogas turi atskirus modelius. Pašalinta dalis senų dubliuotų detalių. Nepakeisti bendrieji GIS duomenys ir vairavimo fizika.

Toliau tikrinti 27 ir 25 vietas. Nepriskirti AQUA vaizdo 52687943 gydyklai. Naudoti Tests/Route.gd vienodų kamerų patikrai ir Tests/WalkCheck.gd LOD testams. Visas miestas dar nepatikrintas.

## Alpha 7 · 2026-12-21

[Veisiejų sankryža ir M. K. Čiurlionio kvartalas](game/Spots/CircleKEntrance/Quarter/README.md). Žaidime atverk meniu arba spausk 8, 9, 0, 6. Perkurti trys GIS pastatai, takai ir sankryžos konstrukcijos. Pašalinta 19 stovinčių automobilių kartu su susidūrimais. 20 starto ir judėjimo bandymų penkiais režimais, filtravimas bei langelių siūlių tęstinumas patikrinti. Programinis Mesa llvmpipe 1280 × 720, POTATO 10,12 FPS, LOW 8,53 FPS, MEDIUM 4,38 FPS. Aparatinis 30 FPS tikslas nepatvirtintas. Patikslinti reklaminius skydus, paviršių aukščius bei medžius vis dar reikia.

## Alpha 6 · 2026-12-21

[Įvažiavimo modulis, bandymo eiga ir rezultatai](game/Spots/CircleKEntrance/spot_validation.md). Atnaujintos tik M. K. Čiurlionio g. 113 ir A4 žiedo prieigos. Duomenų langeliai `2,1` ir `7,2`. Žaidime spauskite 6 ir 7. Abi vietos patikrintos Godot 4.8, WebGL 2 ir iš EXE išpakuotame žaidimo turinyje. 30 FPS tikslas nepatvirtintas. Reikia papildomos A4 žiedo panoramos ir aparatinių matavimų. Originalūs vaizdai neplatinami.

## Alpha 5 · 2026-12-21

Godot 4.8 stable · Compatibility · [kodas 2772efa0](https://github.com/eisbet423-boop/druskininkai-drift/commit/2772efa09d45b6bd5bf3beaceed11377e62274ee) · `godot-v9`. `main` nepakeista. V9 tebėra bandomoji versija. Startas prie „Aido“. Esc atveria 59 vietų ir keturių automobilių pasirinkimą. Patikros maršrutas aprašytas `TEST_RESULTS.md`.

- Funkcinė migracija. Išlaikyta V8.2 zona, originalūs automobilių modeliai, keliai, valdymas ir žolės greitis. Sutvarkytas startas prie „Europa Royale“ ir pasirinkti kamerų kampai. Visa V8 funkcijų atitiktis lieka atvira.
- Grafika. Išplėstas M. K. Čiurlionio g. ruožas ir keli centro orientyrai. 47 aukšto prioriteto pastatai yra darbo sąrašas. Individualų naują sluoksnį gavo 11 iš jų bei anksčiau modeliuotas „Aidas“. Detalės pateiktos `GRAPHICS.md` ir `DATA_INVENTORY.md`.
- Iš viešos saugyklos naudok `V9/game`, iš privataus šaltinių ZIP naudok `game`. Surinkti GIS paketai jau įtraukti. Šaltinių ZIP turi originalų V8.0.1 HTML, V8.2 šaltinius bei privatų inventorių. Šių trijų įrašų ir nuotraukų koordinačių neviešinti.
- Toliau skaityti `NEXT_TASKS.md` ir privatų `V9-Alpha5-Auditas.zip`. Tikro 4 GB kompiuterio, integruotos vaizdo plokštės bei maršruto su eismu bandymų dar nėra.

---

## Ankstesnių versijų archyvas

2026-12-20 • 9.0.0-alpha.4 • Godot 4.8 stable • šaka `godot-v9`. Paskutinis žaidimo kodo commit `8f9d5c3bc758dfeaa2ae1154a5a133af379dbd06`. `main` nepakeista. GitHub versijoje projekto šaknis yra `V9`. Vietiniame šaltinių ZIP žaidimo šaknis yra `game`. Pirmiausia patikrinti naujausią saugyklos būseną. Nekelti privataus archyvo į viešą šaką.

Žaidimo pradžia `game/Core/Main.tscn`. Žaidėjas atsiranda prie „Aido“ pasirinkus BMW M3 E36. Važiuojama visoje V8 zonoje, ne vien demonstracinėje vietoje. Pakeitus elgseną testuoti pagal `TEST_RESULTS.md`. Nekonvertuoti visų duomenų keičiant fiziką, UI ar nustatymus. V8.0.1 reikalavimai dėl žolės ir kameros išlaikomi. Grafikos etapo techninė ataskaita yra `GRAPHICS.md`. Kontroliniai taškai yra `ARCHITECTURE.md`, `MIGRATION_STATUS.md`, `DATA_INVENTORY.md`, `CHANGELOG.md`, `TEST_RESULTS.md` ir `NEXT_TASKS.md`.

## Privatūs originalai

Privačiame šaltinių ZIP yra `backups/Druskininkai-Drift-V8.0.1.html` (SHA-256 `5d3e377229674ed9826210c41ec756e7d5f5640011f31bf07d5e6025dee623b0`) ir `backups/Druskininkai-Drift-V8.2-source.zip` (SHA-256 `93d3d4494a23a42f07fbacbfc43d7770acd89cdfdc2130f6cff6fe4e22f0a86a`). Viešoje saugykloje šių kopijų ir privačios `inventory.ndjson.gz` išklotinės nėra. Žali GIS archyvai liko originalioje Library. Jie būtini naujam pilnam auditui, bet parengti `game/GIS` duomenys pakankami visam žaidimui surinkti.

Nauja versija yra bandomoji. Reikia papildomai išbandyti sukibimą, eismą, kamerų matomumą bei įrangos našumą. Naujausios žalių archyvų detalės turi būti sutikrintos su V8 modeliais, kol kas jos automatiškai nepakeičia kiekvieno fasado. Žaidimas išlaiko atskirą web ir native pakrovimo strategiją. Vieša statinė kopija atnaujinama atskirai. `DRIFT_V9_PAGES` keisti tik sutarus dėl esamos saugyklos Pages paskirties.


Viešas Alpha 4 testas https://druskininkai-drift-v9.viridpenguin32.chatgpt.site • Sites projektas appgprj_6b27ee29f2f08191af3db8c96743f2ce. Aktyvi vieša trečia versija. Naujam publikavimui naudoti esamą projektą, šaltinius sinchronizuoti dalimis pagal serverio 64 MiB vieno Git įkėlimo ribą. Žaidimo Web eksportą išskaido BuildTools/web_host.py. Šaltinių archyve esantys žaidimo vaizdai paimti iš programinio atvaizdavimo bandymų, dalis iš ankstesnės tos pačios alfa iteracijos.
