# V3 patikros ir duomenų atsekamumas

2026-12-14. Tikrinamas 15 km žemėlapis, worldScale=1.

- Oficialus GRPK rinkinys: 22 471 gauti objektai; patikrinta, kad puslapių OBJECTID aibė sutampa su pradine užklausa.
- 17 780 galutinių kontūrų, tarp jų 1 494 papildyti GRPK pastatai; 15 539 LiDAR aukščio statistika pagrįsti modeliai. 19 foto profilių yra atskiras interpretacijos sluoksnis.
- Individualių modelių vidiniai ID – Osmium Area.id, ne tiesioginis OSM ID. Kataloge pateiktas ir originalus way/relation identifikatorius. OSM MCP lookup sutikrino Europa Royale (W38105234), biblioteką (W282681959), savivaldybę (W264298295), Saulės mokyklą (W100015194).
- Three.js Resources MCP: procedural textures, textures, materials, Blender for the Web / UV ir batch gairės. Context7: Three.js CanvasTexture, BufferGeometry, filmic tone mapping. Rapier fizikos integracija išsaugota.
- `npx tsc --noEmit` ir `npm run build` – sėkmingai. Vite perspėja apie didesnį nei įprasta JS paketą (į paketą įtraukiama ir Rapier WASM, žaidimo kodas, dangų tekstūros); build klaidų nėra.
- `physics.html` testas – PASS: 34 vietos, 5 kiemus turintys pastatai, 12 stovinčių automobilių prie Aido (patikrintos kolizijos), 470 fiksuotų fizikos žingsnių, drifto taškai 50, greitis virš 60 km/h, reset.
- Chromium patikrinti PC klavišai ir grafikos kokybės / perkėlimo meniu, telefono jutiklinio ekrano emuliacijoje dviejų vienu metu liečiamų valdiklių įsibėgėjimas, orientacijos perjungimas ir naktis. Tai nėra realaus Android / iOS GPU FPS matavimas.
- Katalogo fotonuorodos yra dokumentacijos šaltiniai. Vaizdai neįrašyti į žaidimą (išskyrus aiškiai pažymėtas CC0 medžiagas).

## Ribos, kurių testas nepašalina

Aukščiai iš LiDAR kvantilių yra statistiniai modelio aukščiai, ne visų stogo taškų 3D nuskaitymas. 2 221 pastatui aukštis dar apytikslis; nežinomų fasadų realios spalvos, langų skaičiai, iškabų išdėstymas, stogų forma ir tikslūs stulpų aukščiai nėra patvirtinti. Tikras pastato atitikimas vertinamas individualiai. Žemėlapio geometrija turi ~0,5 m kvantavimą, reljefas glodintas ir naudojamas 64 m tinklelis; jis nėra kelio dangos geodezinė nuotrauka. GRPK Lietuvos pusėje, už sienos naudojamas OSM. 
