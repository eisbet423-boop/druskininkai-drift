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
