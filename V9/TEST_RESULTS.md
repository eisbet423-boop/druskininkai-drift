# Alpha 4 · patikros ir palyginimas · 2026-12-20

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
