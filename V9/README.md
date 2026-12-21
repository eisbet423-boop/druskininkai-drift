# Druskininkai Drift V9 · Godot 4.8

[Žaisti naršyklėje](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site) · WebGL 2 · pirmas įkėlimas apie 155 MB.

**Alpha 8** · [Kurorto maršrutas](MAP_PROGRESS.md) · [59 vietos](LOCATION_INVENTORY.md) · [Šaltiniai](SOURCE_USAGE.md) · [Patikros](TEST_RESULTS.md).

Atnaujinta 12 rakursų. Klavišai 1–5 atveria Laisvės aikštę, AQUA, Druskininkų tiltą, vilą „Linksma“ ir bažnyčią. Klavišai 6–9 bei 0 palikti ankstesnėms vietoms. Cerkvės apdaila, tilto žibintai, terasos įranga ir bažnyčios stogas turi atskirus modelius. Pašalinta dalis senų dubliuotų detalių. Nepakeisti bendrieji GIS duomenys ir vairavimo fizika.

**Alpha 7** · [„Senukai“, IKI, mokykla ir sankryža](game/Spots/CircleKEntrance/Quarter/README.md). Atverk meniu ir spausk vietos mygtuką apačioje. Klaviatūra – 8, 9 ir 0.

**Alpha 6** · [Įvažiavimo patikra ir matavimai](game/Spots/CircleKEntrance/spot_validation.md) · 6 arba F6 atveria „Circle K“, 7 arba F7 atveria A4 žiedą.

Bandomoji 9.0.0 Alpha 8 versija. Startas prie „Aido“ M. K. Čiurlionio gatvėje. Projektas apima V8.2 žaidimo 15 km spindulio zoną. Žemėlapis, 3D automobiliai ir fizika veikia vietoje. Žaidimui nereikia „Node“, „Godot“ redaktoriaus ar API rakto.

[Grafikos darbai, nustatymai ir palyginimo metodika](GRAPHICS.md) · [Testų rezultatai](TEST_RESULTS.md) · [CI, Windows ir Web](https://github.com/eisbet423-boop/druskininkai-drift/actions/workflows/godot-v9.yml?query=branch%3Agodot-v9)

Palyginimui iš eilės apžiūrėk „Aidą“, „Maxima XX“, AQUA, bažnyčią, vilą „Linksma“, Druskininkų tiltą ir „Snow Arena“. Trys sienų paletės paremtos istoriniais kadrais. Daugelis fasadų tebėra stilizuoti. `FPS.cmd` yra tiesiogiai pateikto Windows ZIP ir `BuildTools` aplanke.

## Žaidėjui

„Windows“ pakete išskleisk ZIP ir paleisk `Druskininkai-Drift-V9.exe`. Duomenys jau viduje. EXE nėra pasirašytas. Pirmam bandymui su integruota grafika rinkis **Esc → Grafika → POTATO**. Jei trūksta spartos, išjunk eismą. POTATO orientuotas į 720p ir 30 FPS. Tikros 4 GB sistemos rezultato dar nėra.

| Valdymas | Funkcija |
|---|---|
| WASD, rodyklės | Važiavimas, stabdymas, atbulinė eiga |
| Tarpas | Rankinis stabdis |
| C, pelė, ratukas | Vaizdo režimas, pasukimas, priartinimas |
| R, L, M | Grįžimas į kelią, žibintai, nutildymas |
| Z / X / H | Visų automobilių kairysis, dešinysis ir avarinis signalas |
| Q / E | Rankinės pavaros pasirinkus jas meniu |
| Esc arba mažasis žemėlapis | Pauzė, 59 vietos, kėbulai ir kiti nustatymai |
| F3 / F11 | Diagnostika / visas ekranas |
| Pultelis | Svirtys, RT / LT, A rankinis, B grįžimas, Y kamera, LB / RB pavaros, Start meniu |

„Web“ eksportui reikia HTTP(S) ir WebGL 2. Pirmam užkrovimui naršyklė parsisiunčia visą paketą. Dėl garso automatinio paleidimo apribojimų pradžioje spustelėk žaidimo langą.

## Vystymas debesyje

Darbinė [godot-v9 šaka](https://github.com/eisbet423-boop/druskininkai-drift/tree/godot-v9/V9). Joje žaidimas yra `V9/game`, o darbo eiga laikoma saugyklos `.github/workflows/godot-v9.yml`. Šaltinio ZIP šio katalogo turinys yra projekto šaknyje. V8 yra atskiroje pagrindinėje šakoje. Šiame kataloge jau yra surinkti žemėlapio paketai. Tolesni GDScript pakeitimai nereikalauja GIS konvertavimo.

[Windows ir Web patikra](https://github.com/eisbet423-boop/druskininkai-drift/actions/workflows/godot-v9.yml?query=branch%3Agodot-v9) išleidžia numeruotus paketus. Pakeitus žaidimo kodą ar įrankius šakoje, Actions surenka naują numeruotą paketą. Atsisiunčiamas leidimas šiame archyve remiasi tais pačiais žaidimo šaltiniais. Vietiniame eksporte `config/version` žymė yra `9.0.0-alpha.7`, CI paskutinį skaičių keičia paleidimo numeriu.

## Šaltiniai

Attribution ir licencijos yra `game/NOTICES.txt` bei `game/GODOT.txt`. Žemėlapio duomenų bazėje panaudota © OpenStreetMap contributors, ODbL 1.0, GRPK, SSVA, NŽT, Copernicus ir kiti nurodyti šaltiniai. Nuotraukų iškarpoms galioja jų licencijos. Asmeninės nuotraukos bei žali vaizdo archyvai neplatinami. Automobilių modeliai yra ankstesnio žaidimo darbai. Projektas nesusijęs su automobilių gamintojais.

Prieš tęsiant darbą perskaityk `PROJECT_STATE.md`, `MIGRATION_STATUS.md` ir `NEXT_TASKS.md`.
