# Alpha 6 · M. K. Čiurlionio g. ir A4

Vienas įvažiavimo modulis turi du atskirus mazgus. Patikra vyksta važiuojant arba per Esc vietų sąrašą. Klavišai 6 arba F6 rodo degalinę, 7 arba F7 rodo A4 žiedą. Naršyklėje tinka skaičių eilė. Įžanginis kadras trunka iki 5 s įprastoje išorinėje kameroje. Judėjimas ar kameros pasukimas jį nutraukia. Pradinė „Aido“ vieta liko.

## Kas patikrinta

- Abiejų mazgų identifikatoriai ir azimutai pateikti `panorama_reference.json`. Stotis ir A4 žiedas buvo žaidime. Tarp pastato centro ir žiedo centro tiesiai apie 2,16 km. Prie pat degalinės lieka šviesoforinė sankryža.
- M. K. Čiurlionio g. 113 fasadas atsuktas į šiaurės rytus. GIS kontūras apie 22,9 × 12,5 m. Aukščiai iš V8 profilio. Senos šešios renderinimo dalys bei aikštelės instancijos išfiltruojamos prieš naują geometriją. Pastato kontūras naudojamas susidūrimams. Pridėta trijų salelių apsauga, startas perkeltas į pravažiavimą.
- Panoramos apibrėžė stoginės pakeltą kraigą, šonines juostas, stiklinį fasadą, plovyklos angą, vėliavas, kainų stendą, žaliosios juostos ir perėjos pobūdį. Langų modulių skaičius, siurblių numeriai, spalvos, santvaros, žarnos, tvorų grandinės, ženklinimo ilgiai, šviesoforų ir žibintų padėtis apytiksliai. Kainos paliktos tuščios. Užrašai suformuoti iš teksto ir geometrijos. Fotografijų ir reklamų pikseliai nenaudojami.
- A4 įvažiavimas nuo Merkinės. Du kelio įrašai, 15 centro linijos taškų, trys atšakos. Atskiri bortų segmentai, pakelta sala, raidės, trys stilizuoti kamienai ir karūnos. Objektų tipai tikrinti pagal [publikaciją apie ženklą](https://alytausgidas.lt/eismas/26047-prie-ivaziavimo-i-druskininkus-pasitinka-kurorto-zenklas). Šio žiedo nėra nė vienoje iš penkių panoramų. Karūnų forma, sukimasis, raidžių proporcijos ir kampas, takų plotis bei salelių ribos yra interpretacija. Trūksta priekinio ir šoninio vaizdų iš A4.
- Pagrindas lieka V8 reljefas kas 16 m. Aikštelės ir žiedo dangos pritaikytos vietiniais nuolydžiais su perėjimu į pradinius aukščius. Tai nėra geodeziniai matavimai. Kiekvieno medžio padėtis, miško tankis ir šviesos kampas nepatvirtinti. Vietinė dienos korekcija išnyksta tarp 70 ir 165 m. Nėra tikslaus fotografavimo laiko.
- POTATO išlaiko kontūrus, simbolius, pavadinimus, pagrindines kolonėles ir stogus. LOW papildo santvaras, smulkesnį tekstą ir judančias karūnas. MEDIUM rodo žarnas, vitrinos detales, pušų šakas ir vietinę nakties šviesą. HIGH prideda plovyklos skersinius, apvadus, langų slenksčius ir siurblių mygtukus. Atstumus ir grupavimą valdo `Detail/Kit.gd`. HIGH ir ULTRA turi tas pačias vietos detales.

## Pakartojamas bandymas

Godot 4.8 Compatibility, Linux, Mesa llvmpipe 25.0.7, 1280 × 720, be eismo ir dinaminės raiškos. Kiekvienam mazgui 5 apšilimo ir 36 matuojami kadrai po užkrovimo. Automobilio pozicija keliama tuo pačiu keliu, fizika ir HUD išjungti. Tai trumpas vaizdavimo bandymas. Rezultatą gali paveikti debesies apkrova. Atmintis pagal `OS.get_static_memory_usage`, ne viso proceso RSS.

| Režimas | Circle K FPS | A4 FPS | Circle K MiB | A4 MiB |
|---|---:|---:|---:|---:|
| POTATO | 10,17 | 10,13 | 123,8 | 119,5 |
| LOW | 9,04 | 8,58 | 126,9 | 119,9 |
| MEDIUM | 4,64 | 4,11 | 128,0 | 121,3 |

```bash
cd game
godot --headless --editor --import
godot --headless -s res://Tests/Check.gd
godot --headless -s res://Tests/Entrance.gd
for q in 0 1 2; do
  DD_MODE=$q DD_BENCH=1 godot --audio-driver Dummy -s res://Tests/Entrance.gd
done
mkdir -p /tmp/entrance
DD_CAPTURE=/tmp/entrance DD_MODE=2 godot --audio-driver Dummy -s res://Tests/Entrance.gd
```

## Kitas panoramos taškas

Sukurti atskirą katalogą su kitu `spot_id`, patikrinti pastato UID, sienos normalę, kelių ašis bei vaizdo datą. Nežinomus laukus palikti null. Patikrinti bent du orientyrus. Horizontalus posūkis nuo centro lygus 360 × (u / plotis − 0,5). Projekcija turi sutapti su kameros matymo kampu. Sienai priskirti tik patikrintus vaizdus. Įkelti tik autorių sukurtas geometrijas ir medžiagas. Integruoti per konkretaus langelio `prepare`, `build`, `configure`, `climate` ir `contact`. Prieš bet kokį GIS atnaujinimą dar kartą patikrinti dalių eilę ir kontrolinius ID. Tai rankiniu būdu kalibruojama struktūra. Automatinio fotogrametrijos importo nėra.
