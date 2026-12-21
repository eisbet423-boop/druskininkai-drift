# Alpha 7 · M. K. Čiurlionio ir Veisiejų kvartalas

Ankstesnį „Circle K“ ir A4 modulį papildo ši keturiuose žemėlapio langeliuose įkeliama gatvės dalis. Startas ir 59 vietų sąrašas išliko. Per pauzės meniu galima pasiekti keturis naujo maršruto rakursus. 8 rodo „Senukus“, 9 mokyklą, 0 sankryžą, 6 degalinę. Važiuojant 8 ir 9 prasideda toje pačioje juostoje, pradinė kamera nukreipta į skirtingas gatvės puses. Apžvalgos kadrai įsijungia išorinėje kameroje. Važiuojančius automobilius valdo ankstesnis eismo nustatymas.

## Geometrija ir šaltiniai

| UID | Objektas | Kontūras, stogo ir fasado matmenų pagrindas |
|---|---|---|
| 1,1#1 · 200030034 | [Senukai](https://www.senukai.lt/stores/382), M. K. Čiurlionio g. 111 | 18 sienų, 10,11 m. Priekis 14, kairysis sparnas 12. Trijų aukštų fasadas, šešios įstiklintos viršutinių aukštų sekcijos, rusvos juostos, vitrinos, stogelis, kolonėlės ir informacijos skydas. |
| 1,1#2 · 200030124 | IKI, M. K. Čiurlionio g. 107 | Šešiakampis kontūras, 8,81 m. Priekis 4, šonas 3. Stogo kubas, skirtingos cokolio ir viršutinės apdailos juostos, vitrinos. |
| 2,0#0 · 200029866 | [Atgimimo mokykla](https://atgimimomokykla.lt/kontaktai), M. K. Čiurlionio g. 92 | 30 sienų, pagrindinė dalis 7,42 m. Sienos 21, 23, 25. Žemesnių dalių 4,47 ir 5,03 m aukščiai interpretuoti. Prieangis, stogelis, laiptai, ilgos baltos langų juostos, vėliava ir apželdinimas. |

Šaltiniai – DRUSKININKAI_BUILDINGS (profiles.csv, walls.csv, observations.csv), DRUSKININKAI_MASTER_DATA (10_ROADS/roads.geojson), DRUSKININKAI_PHOTOS (2016-02-07 fasadų nuotraukos [46956010](https://commons.wikimedia.org/?curid=46956010), [46956067](https://commons.wikimedia.org/?curid=46956067)), žaidimo GIS paketas ir penki privatūs panoraminiai vaizdai. Nuotraukų tekstūros neplatinamos. Pagrindinis fasadų vaizdas JyXS. Centras apie 298°, prekybos pusė 196°, mokyklos pusė 13°. Sankryža XAfG, centro kryptis apie 26°. Vhyt padeda nustatyti degalinės orientaciją. Nnr ir ldHW pateikia pušyno bei kelkraščių kontekstą. Jų tikslios kameros pozicijos nepatvirtintos.

Sankryžos centras (840,456). Gatvių ir privažiavimų atkarpos 404515062, 1152867586, 1152867585, 1152867589, 1152867590, 390954451, 390954452, 404515069, 404515072, 404515073. Pagrindinis plotas suvestas į vietinę metrinę sistemą, kur u didėja centro link, v prekybos pusėn. Dangos, juostų žymėjimas, apšvietimo ir šviesoforų konstrukcijos, atskiri ženklai, skelbimų skydas, želdiniai ir takai piešti ar modeliuoti pagal matomą išdėstymą. Stovėjimo juostos paliktos laisvos. Iš aktyvių sąrašų išfiltruota 19 statinių automobilių su jų susidūrimais. Kiti miesto rajonai nepakeisti.

## Ribos ir patikra

Įvažiavimų plotis, atskiros medžiagos, šešėliai, durys, stogų apvadai, tikslios medžių koordinatės ir teritorijos nuolydis yra apytiksliai. Smulkūs reklaminiai skydai stilizuoti. Žaidimo šviesoforų laikai simuliuojami. Gretimų kelių reljefas pereina į seną 16 m tinklą. Kontūrai imami iš GIS. Keičiant V8 paketą būtina iš naujo patikrinti sujungtų paviršių trikampių intervalus funkcijoje prepare.

```bash
cd game
godot --headless --editor --import
godot --headless -s res://Tests/Check.gd
godot --headless -s res://Tests/Quarter.gd
mkdir -p /tmp/quarter
DD_CAPTURE=/tmp/quarter DD_MODE=2 godot --audio-driver Dummy -s res://Tests/QuarterViews.gd
for q in 0 1 2; do
  DD_MODE=$q DD_BENCH=1 godot --audio-driver Dummy -s res://Tests/Quarter.gd
done
```

Bandymas apima keturių taškų įkėlimą, važiavimą 2 s laikant W, langelių siūlių tęstinumą, stovinčių automobilių filtrą, visus penkis režimus ir iškrovimą persikėlus prie „Snow Arena“. Našumo bandymas rodo tą patį 118 m maršrutą ties prekybos centru ir mokykla, 5 apšilimo ir 60 matuojamų kadrų. Eismas, HUD, fizika ir adaptyvi raiška matavimo metu išjungti. MiB rodo Godot statinę atmintį, visas proceso RAM kiekis nematuojamas.
