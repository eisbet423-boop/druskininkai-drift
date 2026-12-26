# Patikros · Alpha 9

2026-12-26 · [Žaisti](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site/) · [15 palyginimų](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site/palyginimas.html) · [Windows ir Web eksportas](https://github.com/eisbet423-boop/druskininkai-drift/actions/runs/51925726197)

**Rezultatas.** Godot 4.8 Compatibility paleidimo, susidūrimų, duomenų ir eksporto patikros praėjo. Atviras viso žemėlapio kokybės ir našumo etapas. [Prieš ir po](TERRAIN_AUDIT.md) · [Pakeitimų aprašymas](TERRAIN_FIXES.md)

## Važiavimo palyginimas

`GradePath.gd` abiem versijoms kartoja tą pačią 11 156,02 m poliliniją 15 m/s greičiu. 90 Hz, 66 936 žingsniai, 35 perėjimai į kitą langelį. Automobilio XZ ir kryptis nustatomi pagal maršrutą, Y ir pasvirimą skaičiuoja tikras žaidimo ratų mechanizmas. Tikrinamas kontaktas su keliu. Vairuotojo manevrai, eismo susidūrimai ir įkėlimo vėlavimas šiame bandyme nedalyvauja.

A4 žiedas → Circle K → Veisiejų sankryža → Aidas → Čiurlionio g. tiltelis ir centras → bažnyčia → Druskonis → vandens parkas → Druskininkų tiltas → Nemuno kelias ir „Snow Arena“ privažiavimai. Maršrutas apima abu šlaito ženklus. Linija sudaryta iš pravažiuojamų polilinijų be vienpusio eismo ribojimo, sujungiant iki 0,76 m nuo gretimos atkarpos esančius galus. Tai diagnostinė trasa.

| 90 Hz matas | Alpha 8 | Alpha 9 |
|---|---:|---:|
| Vieno žingsnio didžiausias absoliutus ΔY | 165,40 mm | 38,39 mm |
| Didžiausias absoliutus Δ²Y | 165,40 mm | 9,52 mm |
| Žingsniai su absoliučiu Δ²Y >10 mm | 185 | 0 |
| Absoliutaus Δ²Y P99 | 4,532 mm | 0,911 mm |
| Δ²Y kvadratinis vidurkis (RMS) | 2,035 mm | 0,276 mm |
| Didžiausias išilginis pasvirimas | 19,46° | 11,27° |
| Mažiausias / didžiausias automobilio Y | −12,57 / 25,15 m | −11,44 / 24,94 m |

Δ²Y yra dviejų iš eilės einančių vertikalių poslinkių skirtumas. 10 mm riba yra projekto diagnostinis kriterijus. Tai nėra 10 mm kelio nelygumas ar išmatuotas keleivio pagreitis. Didžiausia nauja reikšmė ties X −660,036, Z −961,578. Maršrute yra staigių krypties pokyčių. Trumpajame miesto tilte atskiroje tiesioje atkarpoje didžiausias ΔY sumažėjo nuo 164,90 iki 14,47 mm. Druskininkų tilte nuo 60,96 iki 30,60 mm.

## Funkciniai bandymai

| Patikra | Išmatuota arba patvirtinta |
|---|---|
| `Check.gd` | `RESULT []`. Per 2 s automobilis pajudėjo 17,37 m. Per 5 s greitis ant žolės ir asfalto po 30,449 m/s. Taškai ant žolės nesumuojami. |
| `AllSites.gd` | 59 startai, 36 skirtingi starto langeliai. Pradinio susidūrimo poslinkių 0. |
| `WalkCheck.gd`, `Quarter.gd`, `Entrance.gd` | 28 vietų patikra, ankstesnis kvartalas, degalinė ir A4 žiedas praėjo. Patikra pritaikyta 49 taškų kraštinei. |
| `SurfaceAudit.gd` | 4 935 langeliai, 9 678 sutampančios poros. 1 620 pakloto viršūnių ir 48 atramų kontaktų be nustatyto nuokrypio. |
| `RoadSurvey.gd` | 1 192 667 žingsniai. 0 be aukščio. 4 261 pažymėtas tolesnei peržiūrai. |
| `Passage.gd` | 2 važiavimo kryptys apačioje ir 2 viršuje prie Maironio g. 0 ryšio su klaidingu lygiu atvejų. Didžiausias ΔY apačioje 14,41 mm, viršuje 30,20 mm. |
| `HallCheck.gd` | POTATO. 33 kontaktai, po vieną visoms kolonoms ir laiptinei. Keturios atskiros 240 žingsnių atkarpos su varikliu, akceleratoriumi ir kliūčių tikrinimu, po 29,52 m. Didžiausias ΔY 15,23 mm. |
| Stogo kontrolė kas 0,5 m | Pagrindinės salės 96 772 taškai, mažiausias stogo ir žemės skirtumas 14,063 m. Gretimo korpuso 18 125 taškai, mažiausias skirtumas 10,522 m. Tarpas matuotas iki stogo, ne iki pamato. |
| „Windows x64“ | [GitHub Windows vykdyklė](https://github.com/eisbet423-boop/druskininkai-drift/actions/runs/51925726197/job/160543603033) paleido eksportuotą EXE be grafinio lango. Patvirtino Aido, Circle K, A4, IKI, centro ir arenos įkėlimą. `PACKED SNOW OK 32 columns`. |
| „Web“ | Vietiniame statiniame serveryje Chromium, WebGL 2 su SwiftShader. Užkrautas startas, klavišai 1–7 bei N. Arenoje po W kadre matyti 41 km/h. Įspėjimai dėl garso iki pirmos sąveikos ir Web occlusion culling. Viešoje svetainėje paskelbta versija 10. |
| Palyginimų galerija | Patikrinta 15 porų, 30 iškoduotų atvaizdų. 390 px pločio lange turinys tilpo. Pateikti žaidimo kadrai, peržiūrai parinktos 15 aiškesnių porų. |

„Snow Arena“ patikrinta ties atskiromis prieigomis, palei pastatą ir po pakelta dalimi. Nenutrūkstamas vairuotojo ratas per visą perimetrą ir visų stovėjimo vietų vizualus patvirtinimas liko neatlikti. Arenos ir tilto kontroliniai kadrai naudoja tas pačias kameras. Kitose kelio vietose XZ fiksuoti, vertikalus kameros atstumas nuo atnaujinto paviršiaus išlaikomas.

## Našumas

Du paleidimų rinkiniai. Pirmas skirtas kadrams, lygiagrečiai vyko ir kitos užduotys. Jo skaičiai rodomi galerijoje. Antras skirtas palyginimui be lygiagretaus žemėlapio audito. 1280 × 720, mastelis 1,0, Linux Xvfb, Mesa llvmpipe programinis vaizdo skaičiavimas. Fizinio GPU bandymų aplinkoje nebuvo. Kiekvienam režimui abiejose versijose 16 vienodų vietų. Vienai vietai 5 apšilimo ir 20 matuojamų kadrų su kameros slinkimu. Eismas išjungtas, automobilis ir HUD paslėpti, pasaulio įkėlimas matuojant kadrus sustabdytas. FPS skaičiuotas pagal bendrą 320 kadrų laiką. RAM – didžiausia užfiksuota proceso RSS reikšmė. Tai nėra pilnos vairavimo sesijos FPS ar 4 GB kompiuterio įvertinimas.

| Profilis | FPS 8 → 9 | RSS MiB 8 → 9 | Langelio mediana ms 8 → 9 | P95 ms 8 → 9 |
|---|---:|---:|---:|---:|
| POTATO | 16,44 → 15,84 | 1 286,9 → 1 267,2 | 22,2 → 58,6 | 184,2 → 166,7 |
| LOW | 12,91 → 12,69 | 1 322,6 → 1 357,0 | 19,6 → 48,9 | 111,9 → 168,0 |
| MEDIUM | 7,56 → 7,20 | 1 510,0 → 1 486,7 | 13,7 → 30,3 | 111,7 → 151,9 |

`ATTACH` matuoja vieno langelio `advance` darbų laikų sumą per etapus. Atitinkamai 41, 57, 91 langelis. Neįskaičiuotas laukimas eilėje. Mediana padidėjo visais režimais. POTATO režimo P95 sumažėjo. 30 FPS tikslas nepasiektas šiame teste. Pirmajame, kadrų rinkimo, bandyme atitinkami „Alpha 9“ FPS buvo 14,12, 11,53 ir 6,36.

Vieną kartą uždarant POTATO testą Godot pranešė apie 8 likusius `ObjectDB` objektus. Atskirame `--verbose` uždarymo bandyme abi versijos pranešė apie dvi neatlaisvintas OpenGL tekstūras po 87 380 baitų. Pokytis ilgai važiuojant nepatikrintas. Šių pranešimų negalima laikyti įrodymu, kad naudojama atmintis nuolat auga.

## Kaip pakartoti debesies aplinkoje

Paleisti V9 kataloge su Godot 4.8. `DD_GRID` skirtas pirmosios versijos specialių vietų būsenai. Norint tiksliai atkartoti bazę, pirmąją komandą su `BaseSurvey.gd` reikia vykdyti iš „Alpha 8“ kopijos su perkeltu šiuo testu. Išlaikyti 8 gautus `.base` failus. Python reikia NumPy, SciPy ir Shapely 2. Kontroliniam paleidimui paruoštų žaidimo duomenų perrinkti nereikia.

```bash
export DD_GRID="$PWD/../grade-survey"
mkdir -p "$DD_GRID"
godot --headless --path game --editor --import
godot --headless --path game -s res://Tests/BaseSurvey.gd
godot --headless --path game -s res://Tests/SurfaceAudit.gd
DD_ROADS="$DD_GRID/slopes.csv" godot --headless --path game -s res://Tests/RoadSurvey.gd
DD_TRACE="$DD_GRID/drive.csv" godot --headless --path game -s res://Tests/GradePath.gd
for t in Check AllSites WalkCheck Quarter Entrance HallCheck Passage; do
  godot --headless --path game -s "res://Tests/$t.gd" || exit 1
done
for q in 0 1 2; do
  DD_MODE=$q DD_BENCH=1 godot --audio-driver Dummy --path game -s res://Tests/GradeTour.gd
done
```

`DD_CAPTURE` nurodo egzistuojantį kadrų katalogą. Su `DD_CLOSE=1` gaunami papildomi arenos kampai. Senos versijos palyginimui naudoti tie patys `GradePath.gd`, `grade_path.json`, `GradeTour.gd`, įjungtas `DD_BASELINE="$DD_GRID"` ir pridėtas tik langelių laikmatis. `BuildTools/grade_path.py` atkuria XZ taškų sąrašą.

Duomenų perrinkimą daryti atskiroje darbinėje kopijoje, tuščiame rezultatų kataloge su pradiniais `.base` failais. `scan.npz` yra podėlis. Pasikeitus įvestims naudoti naują katalogą.

```bash
python BuildTools/terrain.py --out "$DD_GRID" --gis "$GIS_DIR" --bake
cp "$DD_GRID"/grade??.dat "$DD_GRID"/plinth?.dat "$DD_GRID"/footings.json "$DD_GRID"/ramps.json game/GIS/
python BuildTools/terrain.py --out "$DD_GRID" --gis "$GIS_DIR" --verify
```

Po perrinkimo kartoti Godot testus. `--verify` tikrina pamatus pagal sugeneruotą lauką. `SurfaceAudit.gd` tikrina žaidimo vykdymo metu paruoštas atramas, ženklinimą, tiltus ir kraštines. Šių patikrų rezultatai papildo vieni kitus.
