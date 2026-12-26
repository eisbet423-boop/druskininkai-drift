# Druskininkai Drift · pakeitimai

## Alpha 9 · 2026-12-26

Bendras aukščių tinklas, išilginiai profiliai, žymos ant trikampių, atramos ir cokoliai, keturių ratų kontaktas, atskiras apatinis kelias prie Maironio g. tilto. „Snow Arena“ salė ir gretimas korpusas pritaikyti prie GIS kontūro. N atveria areną. Etapas dar nepriimtas.

[Visos zonos auditas](TERRAIN_AUDIT.md) · [Pakeisti failai ir metodas](TERRAIN_FIXES.md) · [Testai](TERRAIN_VALIDATION.md)

## Alpha 8 · 2026-12-21

[Kurorto maršrutas](MAP_PROGRESS.md) · [59 vietos](LOCATION_INVENTORY.md) · [Šaltiniai](SOURCE_USAGE.md) · [Patikros](TEST_RESULTS.md).

Atnaujinta 12 rakursų. Klavišai 1–5 atveria Laisvės aikštę, AQUA, Druskininkų tiltą, vilą „Linksma“ ir bažnyčią. Klavišai 6–9 bei 0 palikti ankstesnėms vietoms. Cerkvės apdaila, tilto žibintai, terasos įranga ir bažnyčios stogas turi atskirus modelius. Pašalinta dalis senų dubliuotų detalių. Nepakeisti bendrieji GIS duomenys ir vairavimo fizika.

## Alpha 7 · 2026-12-21

[Veisiejų sankryža ir M. K. Čiurlionio kvartalas](game/Spots/CircleKEntrance/Quarter/README.md). Žaidime atverk meniu arba spausk 8, 9, 0, 6. Perkurti trys GIS pastatai, takai ir sankryžos konstrukcijos. Pašalinta 19 stovinčių automobilių kartu su susidūrimais. 20 starto ir judėjimo bandymų penkiais režimais, filtravimas bei langelių siūlių tęstinumas patikrinti. Programinis Mesa llvmpipe 1280 × 720, POTATO 10,12 FPS, LOW 8,53 FPS, MEDIUM 4,38 FPS. Aparatinis 30 FPS tikslas nepatvirtintas. Patikslinti reklaminius skydus, paviršių aukščius bei medžius vis dar reikia.

## Alpha 6 · 2026-12-21

[Įvažiavimo modulis, bandymo eiga ir rezultatai](game/Spots/CircleKEntrance/spot_validation.md). Atnaujintos tik M. K. Čiurlionio g. 113 ir A4 žiedo prieigos. Duomenų langeliai `2,1` ir `7,2`. Žaidime spauskite 6 ir 7. Abi vietos patikrintos Godot 4.8, WebGL 2 ir iš EXE išpakuotame žaidimo turinyje. 30 FPS tikslas nepatvirtintas. Reikia papildomos A4 žiedo panoramos ir aparatinių matavimų. Originalūs vaizdai neplatinami.

## Alpha 5 · 2026-12-21

| Etapas | Kas pasikeitė | Ribos |
|---|---|---|
| A · `ca8e894d` | „Aido“ laiptai, aikštelė, perėjos, nuotraukų ir pastatų registrai, pradėtas skaidyti žemėlapio įkėlimas | Prieigos ir aukščiai apytiksliai |
| B · `65369dc9` | M. K. Čiurlionio g., „Maxima XX“, AQUA, bažnyčia, „Vila Linksma“, „Art Hotel“, mokykla, „Vynoteka“ | B ir C kodo kontrolinis taškas bendras, matavimai atskiri |
| C · `65369dc9` | Tiltų briaunos ir turėklai, A4 įvažiavimo gairės, šaligatviai, Druskonio krantas ir stotelių detalės | Dalis pozicijų apskaičiuota iš kelio ašies |
| D · `ab6de095` | V4, E30, E36 ir E46 išorė, ratlankiai, signalai ir stabdžių žibintai, lietus bei paros apšvietimas | Pagrindiniai tinklai iš V8 |
| Patikra · `83292942` iki `2772efa0` | Įkėlimo ir LOD pataisos, `FPS.cmd`, „Dalija“, biblioteka, Šv. Jokūbo g. 17 ir „Snow Arena“, kamerų kampai, „Europa Royale“ startas | Automatinė patikra apima 59 vietas, individuali rekonstrukcija tik dalį |

---

## Ankstesnių versijų archyvas

## Alpha 4 · 2026-12-20

- M. K. Čiurlionio g. 50 kvartalas ir BMW M3 E36 gavo atskirus „Godot“ modelių sluoksnius. Pridėti posūkiai ir avarinis signalas.
- Su 6 330 patikrintų sienų aukščių įrašų susietas procedūrinių detalių sluoksnis, keturių angų atlasas ir atstumo ribos.
- Pakeistas ašių apkrovos bei kėbulo judėjimo modelis. Oro sukibimo koeficientai taikomi visoms dangoms. Išliko vienodas greitėjimas žole ir asfaltu.
- Pridėta atskira vaizdo bei garso skiltis, sintezuojama muzika, aplinkos garsai, įspėjamosios šviesos, dulkės ir purslai.
- Eksportuoti žaidimo paketai, išbandytos Windows ir Web aplinkos, atnaujinta viešoji Web kopija. Ankstesnė eiga pateikta toliau.

## Funkcinio perkėlimo etapas

- Perkelta visa V8.2 žaidimo zona, 59 vietos, kelių grafas ir keturi V8.2 kėbulai.
- Sukurtas Godot scenos ir išteklių valdymas, V8 jėgų perkėlimas, supaprastinti kontaktai, nauji paros ir oro režimai, penki kokybės profiliai.
- Sutvarkytas dienos ekspozicijos perteklius. Grąžinti vietovardžiai ir nuolydžio užuominos. Pridėta atskira patikra ties dviejų reljefo dalių riba.
- Debesijos darbo eiga surenka abu eksportus ir paleidžia Windows x64 testą. `main` nebuvo keičiama. Žaidimo šaltinių atskaitos taškas `167fabed3fcf803d3fa27a947ffe18d6f450536e`.

- Alpha 3 pakeltas nakties aplinkos apšvietimas, koreguotas žibintų atstumas ir patikrintas lietus.
