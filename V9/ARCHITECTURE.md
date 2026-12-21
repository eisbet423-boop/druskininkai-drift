# Projekto sandara

## Alpha 5 · 2026-12-21

- `BuildTools/survey.py` sukuria `game/GIS/survey5.dat`, atskirus privačius CSV ir nuotraukų autorystės sąrašą. UID sudaro 384 m plytelės raktas ir vietinis pastato numeris. Perskaičiavus V8 plyteles būtina peržiūrėti UID, pastato ID ir sienos indeksą kartu.
- `BuildTools/lazy_assets.py` generuoja `GIS/ranges.json` iš `common.dat`. `GIS/Store.gd` išskleidžia visą gzip į baitų masyvą. Iš pradžių nuskaito tik formų skiltį, tekstūros dekoduojamos intervalais pagal poreikį. Silpnos nuorodos leidžia paleisti nenaudojamas tekstūras. Desktop naudoja darbuotojų gijas, Web dirba vienoje gijoje. Web vis tiek siunčiasi visą paketą.
- `World/Stream.gd` paruošia reljefą, iki šešių miesto tinklų per žingsnį, augmeniją po vieną rūšį, automobilius, „Aidą“, orientyrus, gatves ir tik tada prijungia parengtą plytelę. `drain` po darbo vieneto tikrina 3,5 ms biudžetą. Vienetas gali viršyti biudžetą. Nukeliavus kitur nebereikalingi daliniai mazgai pašalinami.
- `Detail/Resort.gd` ir `Detail/Aidas.gd` kuria sluoksnius iš konkrečios GIS sienos galų bei išorinės normalės. `Frontages.gd` ir `Streets.gd` naudoja 96 m grupes ir skirtingus įkėlimo bei pašalinimo atstumus. `Kit.gd` skirsto MultiMesh pagal formą, paviršių ir LOD. `Clubsport.gd` jungiamas prie esamo automobilio ratų ir kėbulo.
- `Optimization/Corridor.gd` aptarnauja `Tests/Corridor.gd` ir Windows `-- bench=0`, `1` arba `2`. `Tests/Tour.gd` išsaugo kadrus, `Tests/AllSites.gd` aptinka pradinę koliziją. `QA/sites.py` sutikrina UID, pastatų kontūrus ir sienų kryptis.

GIS sluoksnio atkūrimas iš privataus rinkinio, vykdant iš V9 su NumPy, SciPy, Shapely 2 ir OpenCV. `../gis` laikyti 11 DRUSKININKAI archyvų ir `Druskininkai-V8-auditas.zip`. `../private` lieka už Git ribų.

```sh
python BuildTools/lazy_assets.py
python BuildTools/survey.py ../gis ../private
python QA/sites.py ../gis ../private
python BuildTools/check_data.py
```

---

## Ankstesnių versijų archyvas

## Alpha 4 · atskiras grafikos sluoksnis

Srautas `World/Stream.gd` prijungia `Detail/Aidas.tscn` prie vieno rajono, o `Detail/Frontages.gd` kitur pagal atstumą formuoja 96 m grupes. Iškraunant 384 m dalį atlaisvinamos ir jos detalės. Keisti GIS arba paleisti JS nebūtina. `Vehicles/Rig.gd` valdo pagrindinę važiuoklę, `Detail/Clubsport.gd` prideda detales po `exterior` ir `spinGroup`. `Tests/Block.gd` leidžia palyginti vienodos kameros kadrus. Visa failų paskirtis ir ribos aprašytos [GRAPHICS.md](GRAPHICS.md).

## Pagrindas

V9 naudoja Godot 4.8 stable 6b1d9928d, GDScript, metrus ir sekundes. X didėja į rytus, Z į pietus, Y aukštyn. Automobilio priekis nukreiptas vietine +Z kryptimi. WGS84 → X = (lon − 23.98) × 65490, Z = (54.015 − lat) × 111315. Tai V8 lokali projekcija. Jos tęstinumas patikrintas, geodezinė absoliuti paklaida neišmatuota.

| Failas po game/ | Atsakomybė |
|---|---|
| Core/Main.tscn, Main.gd | Valdymas, perėjimas į vietą, atskiras 90 Hz fizikos žingsnis, vaizdo atnaujinimas |
| GIS/Store.gd | Paketų skaitymas, tinklelių ir tekstūrų dekodavimas |
| World/Stream.gd | Artimiausių dalių eilė, du WorkerThreadPool darbai, scenos objektų pakartotinis naudojimas, kelio ir vandens testai |
| Buildings/City.gd | Sienų, stogų ir fasadų tinklai, šviesoforai, pastatų kontūrai ir stovinčių automobilių kontaktai |
| Roads/Terrain.gd | 25 × 25 taškų reljefas, trikampių interpoliacija ir tiltų aukščiai |
| Vegetation/Batch.gd | Medžių, gatvės elementų, parkavimo MultiMesh ir matomumo atstumai |
| Physics/Drift.gd | Dviejų ašių slydimas, trauka, rankinis, taškai |
| Vehicles/Rig.gd | Kėbulas, keturios nepriklausomos stebulės, suportai, ratų sukimasis, PBR ir signalai |
| Traffic/Flow.gd | Kryptinis eismo grafas, juostų poslinkis, šviesoforų fazė |
| Rendering/Follow.gd, Tracks.gd, asphalt.gdshader | Kameros, dūmai, žymės, dangų mišinys, šlapumas |
| Weather/Atmosphere.gd | Procedūrinis dangus, saulė, rūkas, krituliai ir 8 pakartotinai naudojami žibintai |
| Settings/Preferences.gd | `user://v9.cfg`, įskaitant keturias atskiras kėbulo spalvas |
| Optimization/Budget.gd | FPS mėginys, raiška, MSAA, atminties rodikliai |
| UI/Hud.gd, Audio/EngineSound.gd | Lietuviška sąsaja, žemėlapis, lietimas ir sintezuoti WAV ciklai |
| Tests/Check.gd, Visual.gd | Funkciniai testai ir keturių vietų atvaizdavimas |

## Duomenų sutartis

`GIS/index.json` sieja `i,j` su `[paketo vardas, pradžia, ilgis, nesuspaustas ilgis]`. Kiekvieną 384 m dalį atitinka nepriklausoma gzip JSON seka `sNNNN.bin` faile. `h` yra centimetrai, `im` yra WebP atlasas, `parts` yra jau perorientuoti trikampiai, `batch` yra objektų transformacijos, `r` keliai, `b` pastatų ID ir žiedai, `park` stovėjimas, `lots` aikštelės, `water` vanduo. `.dat` turi 4 baitų little-endian dydį ir gzip JSON. `common.dat` turi bendras formas ir tekstūras. `routes.dat` saugo vietas, tiltus, sankryžų signalus ir grafą. `labels.dat` saugo vietovardžius ir nuolydžio mėginius. `survey.json` skirtas F3.

Native darbinės gijos skaito duomenis ir išpakuoja vaizdus, pagrindinė gija kuria Godot išteklius ir mazgus. Viengijame Web eksporte per vieną kadrą paruošiama daugiausia viena dalis. Staigus perkėlimas gali trumpam pristabdyti vaizdą. Gzip, WebP ir MultiMesh mažina duomenų kiekį. Žemėlapio failai nereikalauja tinklo važiuojant.

## Pakartotinis konvertavimas

1. Į atskirą katalogą išskleisk V8.2 šaltinį su `package-lock.json`. Vykdyk `npm ci` ir į jį nukopijuok `BuildTools/export.mjs`. Naudota Node 24, Vite 8 ir Chromium. Nustatyk `CHROME_PATH`. Paleisk `node export.mjs`. Vite transformacijos taikomos tik atmintyje. Originalus `loadZone()`, gzip ir GIS susiejimas lieka V8 pusėje. Išvestis yra `cache/`.
2. V9 šaknyje naudok Python 3.11+ su numpy, Pillow ir imageio-ffmpeg. Vykdyk `python BuildTools/pack.py /kelias/V82/cache` ir `python BuildTools/localities.py /kelias/V82`. Naujas konvertavimas gali šiek tiek skirtis dėl V8 drobių ir atsitiktinio triukšmo. Prieš įkeliant pakeitimus išvalyk pasenusius `s*.bin` tik naujoje tarpinėje kopijoje.
3. `python BuildTools/inventory.py /kelias/archyvai` patikrina ZIP įrašus, nuskaito nuotraukas, vaizdo kadrus, GLB antraštes, CSV ir JSON, sukuria inventorių bei vietinę aprėptį. Norint atkurti visą auditą reikia originalių archyvų. Įprastam eksportui jų nereikia.
4. `python BuildTools/check_data.py` ir `godot --headless --path game --editor --import`, paskui `godot --headless --path game --script res://Tests/Check.gd`. Eksporto vardai yra `Windows Desktop` ir `Web`. Atskirame statiniame serveryje galima naudoti `python BuildTools/web_host.py katalogas-su-web-eksportu tuscias-dist`. Jis suskaido tik pateikimo failus ir patikrina atstatytus baitus.

## Kokybės ribos

| Profilis | Atstumas m | FPS riba | Eismo riba | Medžių dalis arti |
|---|---:|---:|---:|---:|
| POTATO | 225 | 30 | 4 | 36 % |
| LOW | 310 | 40 | 7 | 55 % |
| MEDIUM | 425 | 60 | 12 | 72 % |
| HIGH | 600 | 60 | 17 | 92 % |
| ULTRA | 830 | 90 | 24 | 100 % |

Visi profiliai naudoja Compatibility. Profilio keitimas variklio neperjungia. Pirmos dvi pakopos išjungia saulės šešėlius. POTATO dar išjungia dūmus ir vietinius žibintų šviesos šaltinius. HIGH ir ULTRA įjungia MSAA ir švytėjimą. Pasirinkus Forward+ atskiru paleidimu aukštuose profiliuose įjungiami SSAO ir occlusion culling. Atskirų occluder geometrijų kepimas dar neatliktas. Mobile ir Forward+ palikti palyginamiesiems bandymams. Compatibility naudoja kėbulo kontaktinį šešėlį, dangaus atspindžius ir į atlasą įkeptus šešėlius.
