# Druskininkai Drift · testų rezultatai

## Alpha 9 · 2026-12-26

[Windows žurnalas](https://github.com/eisbet423-boop/druskininkai-drift/actions/runs/51925726197/job/160543603033) patvirtino arenos ir ankstesnių vietų užkrovimą EXE be grafinio lango. WebGL 2 patikroje išbandyti 1–7 ir N. Antro 720p matavimo FPS su procesoriumi POTATO 15,84, LOW 12,69, MEDIUM 7,20. Atitinkami RSS maksimumai 1 267,2, 1 357,0 ir 1 486,7 MiB. Langelio prijungimo mediana didesnė nei „Alpha 8“.

[Visos zonos auditas](TERRAIN_AUDIT.md) · [Pakeisti failai ir metodas](TERRAIN_FIXES.md) · [Testai](TERRAIN_VALIDATION.md)

## Alpha 8 · 2026-12-21

Godot 4.8, Compatibility, Linux, Mesa llvmpipe, Xvfb 1280 × 720, 3D mastelis 1,0. Grafinis testas skaičiuojamas procesoriumi. Duomenys neprognozuoja vartotojo nešiojamojo kompiuterio, „Windows“ ar „Web“ FPS. 30 FPS tikslas šiame teste nepasiektas.

Vienas naujas procesas kiekvienam režimui, tie patys 12 kadravimo taškų ta pačia eilės tvarka. Kiekvienoje vietoje sulaukiama langelių, paruošiami 5 kadrai, per 20 kadrų kamera juda skersai. Automobilis ir HUD paslėpti, fizika ir eismas sustabdyti, adaptyvi raiška išjungta. Tai trumpas grafikos bandymas. Įkėlimo strigimų ar važiavimo jis neapima. RSS iš /proc/self/status yra viso proceso rezidentinė atmintis po imties, įskaitant ankstesnių vietų podėlius. Ji nėra vieno pastato kaina ar absoliutus pikas.

| ID ir rakursas | POTATO FPS / MiB | LOW FPS / MiB | MEDIUM FPS / MiB |
|---|---:|---:|---:|
| 9 · Cerkvė | 11.3 / 808 | 13.7 / 940 | 5.8 / 1210 |
| 3 · Druskininkų tiltas | 12.5 / 919 | 13.3 / 1022 | 6.7 / 1234 |
| 4 · AQUA | 15.7 / 988 | 12.4 / 1120 | 6.7 / 1307 |
| 16 · AQUA takai | 15.3 / 988 | 12.1 / 1120 | 7.4 / 1300 |
| 8 · Bažnyčia | 19.7 / 1119 | 15.4 / 1153 | 8.6 / 1383 |
| 36 · Vila | 14.5 / 1171 | 11.7 / 1174 | 7.8 / 1383 |
| 1 · Druskonis | 22.0 / 1171 | 17.8 / 1176 | 8.8 / 1383 |
| 21 · Maxima XX | 15.7 / 1215 | 12.8 / 1331 | 6.8 / 1460 |
| 43 · V. Krėvės g. | 23.0 / 1218 | 18.1 / 1335 | 10.0 / 1463 |
| 0 · Trumpasis tiltas | 13.1 / 1218 | 11.6 / 1335 | 6.1 / 1480 |
| 6 · A4 | 13.5 / 1218 | 10.1 / 1335 | 5.6 / 1396 |
| 58 · Circle K | 11.8 / 1255 | 9.3 / 1386 | 5.6 / 1431 |
| **FPS mediana ir didžiausia RSS imtis** | 14.9 / 1255 | 12.6 / 1386 | 6.7 / 1480 |

## Funkcinės patikros

- Projekto importas, `Tests/Check.gd`, `Tests/AllSites.gd` ir `Tests/Quarter.gd` praėjo. 59 startai, 0 pradinio poslinkio dėl susidūrimo. `WalkCheck.gd` tikrino penkis klavišus bei 7 grupių aktyvių egzempliorių skaičių 4 kokybės režimais. Visi 28 deriniai praėjo.
- `BuildTools/check_data.py` patikrino 4935 langelius, 18 920 pastatų, 4 383 gatvės fasadų įrašus, EXE formatą su PCK ir Web failus. Eksportuoto Windows žaidimo PCK atidarytas Linux variklyje. Natyvaus Windows testo būseną rodo konkretaus pakeitimo „GitHub Actions“ žurnalas.
- „Chromium“ ir „SwiftShader“ vietiniame statiniame serveryje. Užsikrovė „Aidas“ bei visi klavišai nuo 1 iki 7, išsaugoti septyni žaidimo kadrai. Web eksporte išjungtas užstojamų objektų atmetimas. Garso paleidimui reikia vartotojo veiksmo. Vieša svetainė atnaujinta iki 8 versijos. Prijungtoje debesies naršyklėje trūksta WebGL 2, todėl joje tiesiogiai žaidimo patikrinti nepavyko.
- Prieš ir po poros yra 1280 × 720 MEDIUM vaizdai iš vienodų kamerų. Pagrindas „Alpha 7“, ankstesnė „godot-v9“ versija 259eca25246b131d6d2e8047aa3b40a913de7e36. Nauji vaizdai iš vietinės Godot scenos.

`DD_MODE=0 DD_BENCH=1 godot --path game -s res://Tests/Route.gd`. Pakeisti režimą į 1 arba 2. Kadrams vietoje DD_BENCH naudoti DD_CAPTURE su esamo katalogo absoliučiu keliu. Galima apriboti sąrašą su DD_SUBSET=9,3,4.

## Alpha 7 · 2026-12-21

[Veisiejų sankryža ir M. K. Čiurlionio kvartalas](game/Spots/CircleKEntrance/Quarter/README.md). Žaidime atverk meniu arba spausk 8, 9, 0, 6. Perkurti trys GIS pastatai, takai ir sankryžos konstrukcijos. Pašalinta 19 stovinčių automobilių kartu su susidūrimais. 20 starto ir judėjimo bandymų penkiais režimais, filtravimas bei langelių siūlių tęstinumas patikrinti. Programinis Mesa llvmpipe 1280 × 720, POTATO 10,12 FPS, LOW 8,53 FPS, MEDIUM 4,38 FPS. Aparatinis 30 FPS tikslas nepatvirtintas. Patikslinti reklaminius skydus, paviršių aukščius bei medžius vis dar reikia.

## Alpha 6 · 2026-12-21

[Įvažiavimo modulis, bandymo eiga ir rezultatai](game/Spots/CircleKEntrance/spot_validation.md). Atnaujintos tik M. K. Čiurlionio g. 113 ir A4 žiedo prieigos. Duomenų langeliai `2,1` ir `7,2`. Žaidime spauskite 6 ir 7. Abi vietos patikrintos Godot 4.8, WebGL 2 ir iš EXE išpakuotame žaidimo turinyje. 30 FPS tikslas nepatvirtintas. Reikia papildomos A4 žiedo panoramos ir aparatinių matavimų. Originalūs vaizdai neplatinami.

## Alpha 5 · 2026-12-21

[Žaidimo kodas 2772efa0](https://github.com/eisbet423-boop/druskininkai-drift/commit/2772efa09d45b6bd5bf3beaceed11377e62274ee) · [GitHub Actions Nr. 12](https://github.com/eisbet423-boop/druskininkai-drift/actions/runs/50757866645) · [vieša Web versija](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site). Godot 4.8 stable. Žaidėjas mato Alpha 5. CI versijos galūnė 12 reiškia darbo eigos numerį.

### M. K. Čiurlionio g. maršrutas

Trijų atskirų paleidimų medianos kiekvienai versijai ir režimui. Linux x86-64, Xvfb 1280 × 720, Compatibility, Mesa llvmpipe LLVM 19.1.7 programinė grafika. Nėra fizinio GPU testo. Dieną be eismo, HUD, garso, adaptacinės raiškos ir aktyvaus vairavimo. 4 apšilimo ir 24 matuoti kadrai, per juos pozicija stumiama išilgai trijų atkarpų. Žaidimo profiliai gali naudoti skirtingą vidinę 3D raišką. Spartą matavome iki paskutinio tik „Snow Arena“ rakurso pakeitimo, kuris neliečia šio maršruto.

| Versija | Režimas | FPS | Statinė MiB | Pikinis RSS MiB | Darbo mediana ms | Darbo pikas ms | Visa plytelė maks. ms | Baigta plytelių |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Alpha 4 | POTATO | 10,86 | 162,23 | 1109,21 | 71,43 | 331,52 | 331,52 | 6,00 |
| Alpha 5 | POTATO | 12,80 | 136,74 | 1086,83 | 7,43 | 53,89 | 122,14 | 4,00 |
| Alpha 4 | LOW | 8,50 | 164,80 | 1243,80 | 46,33 | 230,91 | 230,91 | 7,00 |
| Alpha 5 | LOW | 8,05 | 125,64 | 1202,62 | 8,02 | 49,56 | 158,59 | 6,00 |
| Alpha 4 | MEDIUM | 4,56 | 167,26 | 1379,02 | 35,33 | 256,82 | 256,82 | 11,00 |
| Alpha 5 | MEDIUM | 5,54 | 128,86 | 1392,41 | 7,17 | 47,12 | 116,97 | 11,00 |

Statinė atmintis yra `OS.get_static_memory_usage` matavimo pabaigoje. RSS yra viso proceso didžiausia rezidentinė atmintis, įskaitant paleidimą ir programinę grafiką. Rodmenų nesudėti. LOW FPS sumažėjo. MEDIUM statinė atmintis sumažėjo, o viso proceso pikas šiek tiek išaugo. Trumpų bandymų sklaida nemaža. 720p / 30 FPS tikslas nepatvirtintas.

Alpha 4 prijungdavo visą plytelę vienu `attach_tile` iškvietimu. Alpha 5 `attach_us` matuoja vieno `drain` darbą, `tile_us` kaupia visos plytelės CPU laiką. Statistika apima ir įkėlimą prieš matuojamus kadrus. Lentelės pikai yra trijų paleidimų pikų medianos. Pavyzdžiui, viename Alpha 5 POTATO paleidime darbo pikas siekė 103,46 ms. Užbaigtų plytelių skaičius per trumpą langą nevienodas, vėlyvi darbai gali likti už imties.

### Tarpiniai matavimai

Vienas to paties trumpo maršruto paleidimas kiekvienai eilutei bei profiliui. Langeliuose iš eilės pateikti FPS, Godot statinė atmintis MiB ir didžiausias proceso RSS MiB. Opt žymi tarpinę įkėlimo optimizaciją po D. Privataus audito `performance.csv` saugo 33 suvestines eilutes iš matavimų išvesties. Pasikeitus darbo aplinkai atkurta iš išvestų lentelių. Pirminės visų 33 paleidimų mikrosekundžių sekos neišliko.

| Etapas | POTATO | LOW | MEDIUM |
|---|---|---|---|
| A | 12,60 / 133,28 / 1035,70 | 10,31 / 122,48 / 1117,28 | 5,60 / 124,58 / 1281,22 |
| B | 10,67 / 133,58 / 1010,23 | 8,43 / 122,63 / 1120,48 | 6,31 / 125,07 / 1296,49 |
| C | 11,09 / 135,28 / 1009,37 | 8,89 / 125,04 / 1120,27 | 5,25 / 127,91 / 1313,62 |
| D | 11,68 / 135,38 / 1009,57 | 8,32 / 125,36 / 1121,60 | 6,22 / 128,06 / 1279,20 |
| Opt | 13,03 / 136,31 / 1045,84 | 10,79 / 124,95 / 1150,82 | 5,94 / 128,03 / 1342,88 |

### Patikros

- `BuildTools/check_data.py` patikrino 4 935 plyteles, 18 920 pastatų, 12 487 kelių įrašus, 1 571 stovintį automobilį, 1 039 tekstūras, nuorodas bei eksporto failus. 20 793 navigacijos briaunos tikrinamos atskirai.
- `Tests/AllSites.gd` įkėlė 59 iš 59 vietų POTATO režimu. Pritaikius koliziją nė vienas startas nepasislinko daugiau kaip 1 cm. `Tests/Tour.gd` išsaugoti visų vietų MEDIUM kadrai, keturių automobilių priekis ir galas. Šiuose kadruose nėra eismo ar HUD.
- `Tests/Check.gd` baigtas be nesėkmingų patikrų. Po 5 s greitis ant kelio ir žolės vienodas, 30,449 m/s. Slydimo balai skiriami ant dangos. Išbandytas judėjimas, atstatymas, keturių automobilių signalai ir stabdžiai, perėjimas tarp plytelių, meniu bei kokybės keitimas.
- Eksportuoti ir patikrinti Windows x64 PE su integruotu PCK, Web WASM bei PCK. Vietinio EXE duomenys paleisti su Linux Godot `--main-pack`. GitHub Windows aplinkoje iš to paties kodo surinktas EXE pasiekė `V9 READY` režimu be grafinio lango. Grafinis Windows seansas ir fizinis pultelis neišbandyti.
- Abu galutiniai Web variantai paleisti per vietinį HTTP su Chromium ir SwiftShader. Įkelta pradžios vieta, nuspaustas W ir atvertas Esc meniu. Padalinto paketo dalys sutikrintos su eksporto baitais. Viešoji penktoji publikacija sėkminga. Nuotolinės paslaugos FPS nematuoti. Web prieš paspaudimą riboja garsą ir nepalaiko occlusion culling.

### Pakartojimas iš projekto šaknies

```sh
godot --headless --path game --editor --import
python BuildTools/check_data.py
godot --headless --path game -s res://Tests/Check.gd
godot --headless --path game -s res://Tests/AllSites.gd
for mode in 0 1 2
do
  DD_MODE=$mode godot --audio-driver Dummy --path game -s res://Tests/Corridor.gd
done
DD_CAPTURE="$PWD/view" DD_VIEWS=13,21,4,8,36,3,5,100,101,102,103 godot --audio-driver Dummy --path game -s res://Tests/Tour.gd
```

Pastarosioms dviem patikroms reikia ekrano. Privačiame Windows ZIP esantis `FPS.cmd` be redaktoriaus pakartoja po 240 kadrų kiekvienu režimu. Rezultatai lieka `%APPDATA%/Godot/app_userdata/Druskininkai Drift V9`. Procesas duomenų nesiunčia. Pakartojus perrašomi tik to paties pavadinimo diagnostikos JSON. Ilgojo testo kodas išbandytas su POTATO per Linux Godot ir tarpinio EXE PCK. Pats CMD ir visi trys ilgi paleidimai fiziniame Windows kompiuteryje nepatikrinti.

---

## Ankstesnių versijų archyvas

Patikrintas žaidimo kodas [8f9d5c3b](https://github.com/eisbet423-boop/druskininkai-drift/commit/8f9d5c3bc758dfeaa2ae1154a5a133af379dbd06). Veikia [viešoji Web kopija](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site), trečia publikacija. Žaidimo versija privataus paketo viduje yra Alpha 4. [GitHub Actions vykdymas Nr. 5](https://github.com/eisbet423-boop/druskininkai-drift/actions/runs/50671751141) sukuria atskirus artefaktus su automatiškai įrašytu numeriu 9.0.0-alpha.5. Žaidimo kodo versija sutampa.

## Ką tikrinome

- Godot 4.8 stable importas be scenarijų klaidų. `Tests/Check.gd` baigėsi `RESULT []`. Išpakuotos 4 935 dalys, patikrinti 18 920 pastatų įrašų, 12 487 kelių įrašai, 1 571 stovintis automobilis ir 1 039 bendros tekstūros. Visiems 59 atvykimo taškams patikrinta projekcijos formulė ir 36 skirtingų dalių pakrovimas. Atskirai patikrinta viena dalių sandūra ir keli persikėlimai.
- Patikrinti 5 profiliai, kėbulai ir ratų mazgai, atstumo sluoksnio pašalinimas grįžus į POTATO, atskira 75 % riba, šešėlių išjungimas, tekstūrų parinktis, lietaus sukibimo koeficientas, kairysis posūkis, avarinės šviesos ir mirksėjimo periodas. Patikrinta kamera, meniu, R, atbulinė eiga. Po 2 s nuo starto nuvažiuota 17,37 m. Per 450 žingsnių po 1/90 s ant žolės ir kelio gauta 30,44914 m/s. Po posūkio su rankiniu stabdžiu gauta 510,06 ir 0 taškų atitinkamai kelyje ir ant žolės.
- Visą headless testų seką baigus, Godot paskirstyta statinė atmintis 326 452 629 B, pikas 353 082 047 B. Tai nėra viso proceso atminties matas.
- Vietinės Windows kopijos PE x64 ir įterpto PCK antraštės patikrintos. Iš EXE išteklių paketo Linux aplinkoje gautas `V9 READY`. Atskirai tikras CI EXE paleistas `windows-latest` be grafinio lango 120 kadrų. Užduotys `export` ir `windows` sėkmingos. Windows grafinė tvarkyklė, fizinis pultelis ir garso kokybė netestuoti.
- WebAssembly ir PCK antraštės teisingos. Pirmas bandymas perduoti didelį PCK per naršyklės testo užklausų perėmimą nutrūko. Įprastas HTTP testas Chromium su SwiftShader pasiekė `V9 READY`, matytas važiavimo ekranas, atidarytas Esc ir patikrintas važiavimas. Web praneša, kad uždengimo optimizacija šiame variklio rinkinyje nepasiekiama. Garsas laukia naudotojo įvesties. Viešinant patikrinta, kad 10 PCK ir 3 WASM dalių SHA-256 sutampa su išbandytais failais po sujungimo. Patvirtintas viešas diegimas, atskiras žaidimas viešoje svetainėje su realiu GPU netikrintas.

## Aštuoni palyginimo punktai

| Sritis | V8.0.1 HTML → V9 Alpha 4 | Būsena |
|---|---|---|
| Miestas | Ta pati Čiurlionio g. vieta. Atsirado želdiniai, daugiau gatvės baldų ir detalesnė aikštelė | Matoma kvartale. Likusiame mieste individualus apstatymas nebaigtas |
| Fasadai | V8 vitrinos ir pasikartojantys piešiniai → 3D įėjimas, stiklai, angokraščiai, stogas ir procedūrinės detalės | Matomas pokytis, reikia patikrinti realias angų vietas ir likusius statinius |
| Automobilis | V8 E36 → Alpha 3 pagrindas su nauju Alpha 4 komplektu, ratais, salono ir žibintų elementais | Patikrintas vienas automobilis. Dar trys laukia |
| Šviesa ir šešėliai | Keičiamos saulės ir dangaus spalvos, ilgesni šešėliai ir skirtingi profilių biudžetai | Dienos bei nakties kadrai patikrinti. SSAO ir Mobile dar netikrinti |
| Medžiagos ir atspindžiai | Naujas stiklo, dažų, metalų, mūro, šaligatvių ir balų atsakas į šviesą | Dalis atspindžių imituojama. Tikslūs dinaminiai miesto atspindžiai nebaigti |
| Fizika | Pasikeitė apkrova posūkyje, sugrįžimas po slydimo, kėbulo atsakas, oro įtaka ir kameros sekimas | Testai praeina. Geresnis pojūtis už V8 dar nepatvirtintas žaidėjų bandymais |
| Efektai | Naktis ir lietus su drėgna danga, purslai, dulkės, žibintai, posūkiai ir garsai | Nakties vaizdas patikrintas, visų efektų ir garso palyginimas nebaigtas |
| FPS ir atmintis | Žemiau atskirti grafinio variklio ir naršyklės bandymai | 4 GB RAM ir 720p / 30 FPS tikslas nepatvirtintas |

## Programinis atvaizdavimas

Fizinė GPU plokštė nebuvo prieinama. Linux Xvfb, Mesa llvmpipe Compatibility, 1 280 × 720, nejudantis automobilis, paslėpta sąsaja, išjungtas eismas. Matuota septynių paeiliui atvaizduotų kadrų atkarpa. Atnaujintoje Alpha 4 išjungta adaptyvioji raiška. Tai trumpas diagnostinis bandymas, jo metu galėjo vykti kitų debesijos darbų.

| Versija | 7 kadrai | Apytikris dažnis | Godot statinė atmintis | Piešimo komandos |
|---|---:|---:|---:|---:|
| Alpha 3 MEDIUM | 1 318 ms | 5,31 FPS | 154,5 MiB | 229 |
| Alpha 4 MEDIUM | 1 896 ms | 3,69 FPS | 166,4 MiB | 368 |
| Alpha 4 POTATO | 532 ms | 13,16 FPS | 162,7 MiB | 104 |

Padidėjus detalumui MEDIUM režimas šiame trumpame bandyme sulėtėjo. POTATO režimas ženkliai sumažino piešimo komandų skaičių. Iš šių duomenų nenustatome integruotos vaizdo plokštės rezultatų.


## V8 HTML ir V9 Web

Atskiri švarūs Chromium procesai tame pačiame debesijos kompiuteryje, SwiftShader, langas 1 280 × 720, vieta prie „Aido“. Po 14 s apšilimo matuota 12 `requestAnimationFrame` intervalų, tada nuskaitytas naršyklės procesų medžio Linux PSS (proporcingai priskirta rezidentinė atmintis). Nurodyta visa naršyklės procesų grupė, ne vien JS atmintis. Pirmame bandyme atminties nuskaitymas apėmė tik pirminį procesą, todėl pirmo matavimo atminties nenaudojame.

| Paketas | 12 intervalų | 1 bandymas | 2 bandymas | 2 bandymo PSS |
|---|---:|---:|---:|---:|
| V8.0.1 HTML | 10 701,5 ms antrame bandyme | 0,95 Hz | 1,12 Hz | 879,8 MiB, 6 procesai |
| V9 Alpha 4 Web | 6 391,3 ms antrame bandyme | 1,94 Hz | 1,88 Hz | 1 219,0 MiB, 7 procesai |

Naršyklės atnaujinimų dažnis nėra tikslus GPU pateiktų kadrų skaičius. V8 pirmojo `canvas` dydis 704 × 396, V9 1 280 × 720 su vidiniu adaptyviu masteliu ir POTATO. Tai numatytųjų režimų palyginimas. V9 Web atminties sąnaudos šiame mėginyje apie 339 MiB didesnės. Atminties optimizacija nebaigta. Po laiko bandymo abiejose versijose W klavišas pajudino automobilį.

## Pokalbio ZIP kontrolinės sumos

- Windows x64 SHA-256 `f6c9457ea36e2cad954ceb2f90844acbc27092082545d6af08bc99900e9b8d93`
- Web SHA-256 `f932e921cadf26f0658957dd31266994c9efdd898b35df394b5029f28c24d66a`

---


# V9 Alpha 3 patikros · 2026-12-20

Tikrinimo atskaitos taškas [167fabed](https://github.com/eisbet423-boop/druskininkai-drift/commit/167fabed3fcf803d3fa27a947ffe18d6f450536e). Godot 4.8.stable.official.6b1d9928d, Compatibility, viengijis Web. [GitHub Actions 50642129527](https://github.com/eisbet423-boop/druskininkai-drift/actions/runs/50642129527).

| Patikra | Išmatuota arba pastebėta |
|---|---|
| Importas ir paleidimas | Godot atpažino sceną, duomenis ir GDScript. Vėliausias Check.gd baigėsi `RESULT []` |
| Žemėlapis | Išpakuotos 4 935 dalys. 18 920 pastatų įrašų, 12 487 kelių įrašai, 1 571 automobilis aikštelėse, 1 039 bendros tekstūros. Patikrintos tekstūrų nuorodos, WebP antraštės ir viršūnių masyvų dydžiai. Kelių įrašai nėra unikalių gatvių skaičius |
| Vietos ir koordinatės | 59 vietų V8 projekcija atkartota su mažesniu nei 0,001 m formulės skirtumu, 36 skirtingos atvykimo dalys išpakuotos. Tikrinta viena reljefo riba. 30 tiltų įrašų, 20 793 eismo grafo briaunos |
| Fizika | 450 žingsnių po 1/90 s tiesiai davė 30,44914 m/s tiek ant dangos, tiek ant žolės. Tolimesnis slydimas davė atitinkamai 518,93 ir 0 taškų. Patikrinta atbulinė eiga bei atstatymas. Prie „Aido“ po 2 s įsibėgėjimo įveikta 17,37 m |
| Valdymas | 4 modeliai, stebulės ir suportai, 5 kokybės parinktys, 4 orai, kameros perjungimas, pauzė ir keli persikėlimai. Atskirai atvertas Web meniu. Neatlikta visų kombinacijų matrica |
| Atmintis | Alpha 3 Linux headless testui Godot pranešė 280 523 426 B statinės atminties ir 312 308 564 B piką. Tai apie 267,5 ir 297,8 MiB. Šie skaičiai neapima viso proceso, naršyklės ar GPU atminties |
| Windows x64 | Patikrinti MZ, PE, AMD64, integruoto PCK galinis žymuo. PCK tiesiogiai paleistas Linux Godot su --main-pack. GitHub Windows žingsnis tikrina EXE be grafinio lango 120 kadrų, V9 READY ir klaidų žurnalą. Vietinis Wine nebuvo tinkamas testas |
| Web | Patikrintos WASM ir PCK antraštės, PCK paleistas su --main-pack. Ankstesnė to paties projekto Web laida paleista Chromium per WebGL 2 su programine grafika, užfiksuoti automobilis, HUD, meniu. Galutinių hostingo dalių sujungimas patikrintas baitų lygyje. Atskiroje hostingo peržiūros naršyklėje WebGL 2 nepasiekiamas, todėl joje paskutinio Web kadro nepatvirtinome |
| Vaizdas | Mesa llvmpipe 25.0.7, OpenGL 4.5. Tikrinti „Aidas“, vandens parkas, bažnyčia ir Maxima XX. Po pirmų vaizdų sumažinta dienos ekspozicija. Atskirai patikrinti sniegas, rūkas, naktinis lietus ir pakoreguotas nakties apšvietimas |

Fizinė GPU, žaidimo vaizdas Windows darbalaukyje, 4 GB RAM kompiuteris, tikras pultelis, mobilusis lietimas ir FPS realioje įrangoje **neišmatuoti**. Paskirties vietų formulės patikra nepatvirtina pastatų geodezinio tikslumo.

## Atkūrimas

```sh
godot --headless --path game --editor --import
godot --headless --path game --script res://Tests/Check.gd
python BuildTools/check_data.py
mkdir -p captures
DD_CAPTURE="$PWD/captures" godot --path game --script res://Tests/Visual.gd
```

Paskutinei komandai reikalingas grafikos kontekstas. CI patikrina ir abu eksportus per `BuildTools/check_data.py out`.

## Atsisiuntimų SHA-256

| Failas | SHA-256 |
|---|---|
| Druskininkai-Drift-V9-Windows-x64.zip | `57c91180ab0453f3fccf02e58bf9798ffe5d7c55f6430549f830518d54f83e14` |
| Druskininkai-Drift-V9-Web.zip | `feafbf43a1771d42d3972700ccc2c1d570b89f728ca90dd3941c2ca9575f8ba5` |

Šios sumos skirtos pokalbio failams. CI ZIP archyvai turi kitokius laiko žymenis ir pagalbinius failus.
