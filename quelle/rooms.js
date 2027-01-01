// Räume: IDs nie ändern, daran hängen die gespeicherten Aufgaben.
const R=[
{id:"gb",n:"Gäste-Bad",f:"eg",d:"<path d=\"M18 4v18h22c0 9-6 12-12 12v6H18V22M12 4h12v12H12z\"/>"},
{id:"ab",n:"Kladovka",f:"eg",d:"<path d=\"M12 3h32v38H12zM12 12h32M18 8h4\"/><circle cx=\"28\" cy=\"26\" r=\"9\"/>"},
{id:"wr",n:"Abstellraum",f:"eg",d:"<path d=\"M4 41V32h11V23h11V14h11V5h15v36zM34 41V24h12v17\"/><circle cx=\"42.5\" cy=\"33\" r=\"1\"/>"},
{id:"ku",n:"Küche",f:"eg",d:"<path d=\"M10 20h36v14a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6zM4 24h6M46 24h6M8 20h40M28 20v-5M20 9q-3-3 0-6M36 9q-3-3 0-6\"/>"},
{id:"fl",n:"Flur EG",f:"eg",d:"<path d=\"M14 41V3h28v38M8 41h40\"/><circle cx=\"36\" cy=\"23\" r=\"1.5\"/>"},
{id:"wz",n:"Wohnzimmer",f:"eg",d:"<path d=\"M10 22v-8a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v8M4 24a4 4 0 0 1 8 0v4h32v-4a4 4 0 0 1 8 0v12H4zM10 36v4M46 36v4\"/>"},
{id:"tr",n:"Treppe",f:"tr",d:"<path d=\"M4 40h12V30h12V20h12V10h12\"/>"},
{id:"an",n:"Ankleidezimmer",f:"og",d:"<path d=\"M28 14v-3a4 4 0 1 0-4-4M28 14 6 30q-2 4 2 4h40q4 0 2-4z\"/>"},
{id:"ba",n:"Badezimmer",f:"og",d:"<path d=\"M4 22h48v4a12 12 0 0 1-12 12H16A12 12 0 0 1 4 26zM14 38v3M42 38v3M10 22V8a5 5 0 0 1 10 0\"/>"},
{id:"sz",n:"Schlafzimmer",f:"og",d:"<path d=\"M5 8v32M5 34h46M51 40V28a5 5 0 0 0-5-5H5M10 23v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4\"/>"},
{id:"fo",n:"Flur OG",f:"og",d:"<path d=\"M14 41V3h28v38M8 41h40\"/><circle cx=\"36\" cy=\"23\" r=\"1.5\"/>"},
{id:"ga",n:"Garage",f:"out",d:"<path d=\"M4 18 28 5l24 13v23H4zM12 41V23h32v18M12 29h32M12 35h32\"/>"},
{id:"te",n:"Terrasse",f:"out",d:"<path d=\"M6 16a22 13 0 0 1 44 0zM28 3v38M14 30h28M18 30v11M38 30v11\"/>"},
{id:"gr",n:"Garten",f:"out",d:"<path transform=\"translate(4 7) scale(.85)\" d=\"M28 41V24M28 32l8-6M16 28a9 9 0 0 1-3-17 12 12 0 0 1 24-3 10 10 0 0 1 4 20zM8 41h40\"/>"}
];
