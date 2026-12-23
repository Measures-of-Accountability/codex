/**
 * ch'Ratar UX — Layer 4 Model (55-Body Geometry Manifest & Console State Store)
 * Extracted into MVC from chratar-ux.js. Coordinates reference 2752 x 1536 stage.
 */
(function (window) {
  "use strict";

  const STAGE_WIDTH = 2752;
  const STAGE_HEIGHT = 1536;

  const CROWN_BAYS = {
    1: { tag: 'BAY 01 // TACTICAL', title: 'Hull & Vector Telemetry', mode: 'tactical' },
    2: { tag: 'BAY 02 // QUANTUM CORE', title: 'Artificial Singularity Matrix', mode: 'singularity' },
    3: { tag: 'BAY 03 // ASTROMETRICS', title: 'Expanded Bay Information & Interactivity', mode: 'astrometrics' },
    4: { tag: 'BAY 04 // STEALTH', title: 'Phased Cloaking Harmonics', mode: 'cloak' },
    5: { tag: 'BAY 05 // CODEX LINK', title: 'Imperial Subspace Registry', mode: 'codex' }
  };

  const BODIES_MANIFEST = [
  {
    "id": 1,
    "paddedId": "01",
    "group": "crown-strip",
    "title": "Crown Mode 01",
    "code": "TACTICAL MATRIX",
    "tone": "ivory-dark",
    "accent": "#4ADE80",
    "role": "Bay 01 Selector",
    "badgePos": "center",
    "badgePoint": [
      1284.5,
      85.5
    ],
    "bbox": [
      1266,
      53,
      1303,
      118
    ],
    "points": [
      [
        1266,
        53
      ],
      [
        1303,
        53
      ],
      [
        1303,
        118
      ],
      [
        1266,
        118
      ]
    ]
  },
  {
    "id": 2,
    "paddedId": "02",
    "group": "crown-strip",
    "title": "Crown Mode 02",
    "code": "SINGULARITY CORE",
    "tone": "ivory",
    "accent": "#D8D5CA",
    "role": "Bay 02 Selector",
    "badgePos": "center",
    "badgePoint": [
      1321.5,
      85.5
    ],
    "bbox": [
      1303,
      53,
      1340,
      118
    ],
    "points": [
      [
        1303,
        53
      ],
      [
        1340,
        53
      ],
      [
        1340,
        118
      ],
      [
        1303,
        118
      ]
    ]
  },
  {
    "id": 3,
    "paddedId": "03",
    "group": "crown-strip",
    "title": "Crown Mode 03",
    "code": "ASTROMETRIC GRID",
    "tone": "ivory",
    "accent": "#D8D5CA",
    "role": "Bay 03 Selector (Default Active)",
    "badgePos": "center",
    "badgePoint": [
      1358.5,
      85.5
    ],
    "bbox": [
      1340,
      53,
      1377,
      118
    ],
    "points": [
      [
        1340,
        53
      ],
      [
        1377,
        53
      ],
      [
        1377,
        118
      ],
      [
        1340,
        118
      ]
    ]
  },
  {
    "id": 4,
    "paddedId": "04",
    "group": "crown-strip",
    "title": "Crown Mode 04",
    "code": "PHASED CLOAK",
    "tone": "ivory-dark",
    "accent": "#4ADE80",
    "role": "Bay 04 Selector",
    "badgePos": "center",
    "badgePoint": [
      1395.5,
      85.5
    ],
    "bbox": [
      1377,
      53,
      1414,
      118
    ],
    "points": [
      [
        1377,
        53
      ],
      [
        1414,
        53
      ],
      [
        1414,
        118
      ],
      [
        1377,
        118
      ]
    ]
  },
  {
    "id": 5,
    "paddedId": "05",
    "group": "crown-strip",
    "title": "Crown Mode 05",
    "code": "CODEX TERMINAL",
    "tone": "ivory-dark",
    "accent": "#4ADE80",
    "role": "Bay 05 Selector",
    "badgePos": "center",
    "badgePoint": [
      1433.5,
      85.5
    ],
    "bbox": [
      1414,
      53,
      1453,
      118
    ],
    "points": [
      [
        1414,
        53
      ],
      [
        1453,
        53
      ],
      [
        1453,
        118
      ],
      [
        1414,
        118
      ]
    ]
  },
  {
    "id": 6,
    "paddedId": "06",
    "group": "crown-emblem",
    "title": "Crown Emblem Deck",
    "code": "ALERT / CREST [27|23]",
    "tone": "gold",
    "accent": "#C0A36A",
    "role": "Master Alert & Crest Toggle",
    "badgePos": "center",
    "badgePoint": [
      1359.0,
      167.5
    ],
    "bbox": [
      1265,
      131,
      1453,
      204
    ],
    "points": [
      [
        1265,
        131
      ],
      [
        1453,
        131
      ],
      [
        1453,
        204
      ],
      [
        1265,
        204
      ]
    ]
  },
  {
    "id": 7,
    "paddedId": "07",
    "group": "bezel-scroll",
    "title": "Bezel Scroll Left",
    "code": "SCROLL LEFT",
    "tone": "cyan",
    "accent": "#38BDF8",
    "role": "Step / Scroll Previous",
    "badgePos": "center",
    "badgePoint": [
      1099.0,
      802.0
    ],
    "bbox": [
      972,
      776,
      1212,
      828
    ],
    "points": [
      [
        972,
        776
      ],
      [
        1212,
        776
      ],
      [
        1212,
        828
      ],
      [
        1000,
        828
      ]
    ]
  },
  {
    "id": 8,
    "paddedId": "08",
    "group": "bezel-scroll",
    "title": "Bezel Scroll Right",
    "code": "SCROLL RIGHT",
    "tone": "cyan",
    "accent": "#38BDF8",
    "role": "Step / Scroll Next",
    "badgePos": "center",
    "badgePoint": [
      1616.2,
      802.0
    ],
    "bbox": [
      1502,
      776,
      1745,
      828
    ],
    "points": [
      [
        1502,
        776
      ],
      [
        1745,
        776
      ],
      [
        1716,
        828
      ],
      [
        1502,
        828
      ]
    ]
  },
  {
    "id": 9,
    "paddedId": "09",
    "group": "bezel-micro",
    "title": "Micro Channel 09",
    "code": "CH-01 POWER",
    "tone": "emerald",
    "accent": "#4ADE80",
    "role": "Power Telemetry Filter",
    "badgePos": "center",
    "badgePoint": [
      1284.5,
      889.5
    ],
    "bbox": [
      1266,
      860,
      1303,
      919
    ],
    "points": [
      [
        1266,
        860
      ],
      [
        1303,
        860
      ],
      [
        1303,
        919
      ],
      [
        1266,
        919
      ]
    ]
  },
  {
    "id": 10,
    "paddedId": "10",
    "group": "bezel-micro",
    "title": "Micro Channel 10",
    "code": "CH-02 SENSORS",
    "tone": "emerald",
    "accent": "#4ADE80",
    "role": "Sensor Array Filter",
    "badgePos": "center",
    "badgePoint": [
      1322.5,
      889.5
    ],
    "bbox": [
      1303,
      860,
      1342,
      919
    ],
    "points": [
      [
        1303,
        860
      ],
      [
        1342,
        860
      ],
      [
        1342,
        919
      ],
      [
        1303,
        919
      ]
    ]
  },
  {
    "id": 11,
    "paddedId": "11",
    "group": "bezel-micro",
    "title": "Micro Channel 11",
    "code": "CH-03 SHIELDS",
    "tone": "emerald",
    "accent": "#4ADE80",
    "role": "Shield Grid Filter",
    "badgePos": "center",
    "badgePoint": [
      1360.5,
      889.5
    ],
    "bbox": [
      1342,
      860,
      1379,
      919
    ],
    "points": [
      [
        1342,
        860
      ],
      [
        1379,
        860
      ],
      [
        1379,
        919
      ],
      [
        1342,
        919
      ]
    ]
  },
  {
    "id": 12,
    "paddedId": "12",
    "group": "bezel-micro",
    "title": "Micro Channel 12",
    "code": "CH-04 WEAPONS",
    "tone": "emerald",
    "accent": "#4ADE80",
    "role": "Weapons Capacitor Filter",
    "badgePos": "center",
    "badgePoint": [
      1397.5,
      889.5
    ],
    "bbox": [
      1379,
      860,
      1416,
      919
    ],
    "points": [
      [
        1379,
        860
      ],
      [
        1416,
        860
      ],
      [
        1416,
        919
      ],
      [
        1379,
        919
      ]
    ]
  },
  {
    "id": 13,
    "paddedId": "13",
    "group": "bezel-micro",
    "title": "Micro Channel 13",
    "code": "CH-05 SUBSPACE",
    "tone": "emerald",
    "accent": "#4ADE80",
    "role": "Subspace Relay Filter",
    "badgePos": "center",
    "badgePoint": [
      1435.0,
      889.5
    ],
    "bbox": [
      1416,
      860,
      1454,
      919
    ],
    "points": [
      [
        1416,
        860
      ],
      [
        1454,
        860
      ],
      [
        1454,
        919
      ],
      [
        1416,
        919
      ]
    ]
  },
  {
    "id": 14,
    "paddedId": "14",
    "group": "deck-left-top",
    "title": "Port Key 14",
    "code": "PORT-T1",
    "tone": "sand",
    "accent": "#C0A36A",
    "role": "Port Upper Bank Key 01",
    "badgePos": "center",
    "badgePoint": [
      423.8,
      1213.0
    ],
    "bbox": [
      338,
      1170,
      510,
      1256
    ],
    "points": [
      [
        338,
        1170
      ],
      [
        437,
        1170
      ],
      [
        510,
        1256
      ],
      [
        410,
        1256
      ]
    ]
  },
  {
    "id": 15,
    "paddedId": "15",
    "group": "deck-left-top",
    "title": "Port Key 15",
    "code": "PORT-T2",
    "tone": "bronze",
    "accent": "#D97706",
    "role": "Port Upper Bank Key 02",
    "badgePos": "center",
    "badgePoint": [
      538.5,
      1213.0
    ],
    "bbox": [
      452,
      1170,
      625,
      1256
    ],
    "points": [
      [
        452,
        1170
      ],
      [
        552,
        1170
      ],
      [
        625,
        1256
      ],
      [
        525,
        1256
      ]
    ]
  },
  {
    "id": 16,
    "paddedId": "16",
    "group": "deck-left-top",
    "title": "Port Key 16",
    "code": "PORT-T3",
    "tone": "ivory",
    "accent": "#D8D5CA",
    "role": "Port Upper Bank Key 03",
    "badgePos": "center",
    "badgePoint": [
      653.2,
      1213.0
    ],
    "bbox": [
      566,
      1170,
      740,
      1256
    ],
    "points": [
      [
        566,
        1170
      ],
      [
        668,
        1170
      ],
      [
        740,
        1256
      ],
      [
        639,
        1256
      ]
    ]
  },
  {
    "id": 17,
    "paddedId": "17",
    "group": "deck-left-top",
    "title": "Port Key 17",
    "code": "PORT-T4",
    "tone": "ivory",
    "accent": "#D8D5CA",
    "role": "Port Upper Bank Key 04",
    "badgePos": "center",
    "badgePoint": [
      768.0,
      1213.0
    ],
    "bbox": [
      681,
      1170,
      854,
      1256
    ],
    "points": [
      [
        681,
        1170
      ],
      [
        782,
        1170
      ],
      [
        854,
        1256
      ],
      [
        755,
        1256
      ]
    ]
  },
  {
    "id": 18,
    "paddedId": "18",
    "group": "deck-left-top",
    "title": "Port Key 18 [AUX]",
    "code": "PORT-T5 [AUX]",
    "tone": "slate",
    "accent": "#38BDF8",
    "role": "Port Upper Bank Dark Aux Socket",
    "badgePos": "center",
    "badgePoint": [
      882.0,
      1213.0
    ],
    "bbox": [
      796,
      1170,
      968,
      1256
    ],
    "points": [
      [
        796,
        1170
      ],
      [
        896,
        1170
      ],
      [
        968,
        1256
      ],
      [
        868,
        1256
      ]
    ]
  },
  {
    "id": 19,
    "paddedId": "19",
    "group": "deck-left-top",
    "title": "Port Key 19",
    "code": "PORT-T6",
    "tone": "olive",
    "accent": "#6EE7B7",
    "role": "Port Upper Bank Key 06",
    "badgePos": "center",
    "badgePoint": [
      996.8,
      1213.0
    ],
    "bbox": [
      912,
      1170,
      1083,
      1256
    ],
    "points": [
      [
        912,
        1170
      ],
      [
        1010,
        1170
      ],
      [
        1083,
        1256
      ],
      [
        982,
        1256
      ]
    ]
  },
  {
    "id": 20,
    "paddedId": "20",
    "group": "deck-left-top",
    "title": "Port Key 20",
    "code": "PORT-T7",
    "tone": "olive",
    "accent": "#6EE7B7",
    "role": "Port Upper Bank Key 07",
    "badgePos": "center",
    "badgePoint": [
      1111.5,
      1213.0
    ],
    "bbox": [
      1026,
      1170,
      1197,
      1256
    ],
    "points": [
      [
        1026,
        1170
      ],
      [
        1125,
        1170
      ],
      [
        1197,
        1256
      ],
      [
        1098,
        1256
      ]
    ]
  },
  {
    "id": 21,
    "paddedId": "21",
    "group": "deck-left-mid",
    "title": "Port Key 21",
    "code": "PORT-M1",
    "tone": "sand",
    "accent": "#C0A36A",
    "role": "Port Mid Bank Key 01",
    "badgePos": "center",
    "badgePoint": [
      504.2,
      1312.0
    ],
    "bbox": [
      418,
      1270,
      590,
      1354
    ],
    "points": [
      [
        418,
        1270
      ],
      [
        518,
        1270
      ],
      [
        590,
        1354
      ],
      [
        491,
        1354
      ]
    ]
  },
  {
    "id": 22,
    "paddedId": "22",
    "group": "deck-left-mid",
    "title": "Port Key 22",
    "code": "PORT-M2",
    "tone": "ivory",
    "accent": "#D8D5CA",
    "role": "Port Mid Bank Key 02",
    "badgePos": "center",
    "badgePoint": [
      619.8,
      1312.0
    ],
    "bbox": [
      534,
      1270,
      705,
      1354
    ],
    "points": [
      [
        534,
        1270
      ],
      [
        634,
        1270
      ],
      [
        705,
        1354
      ],
      [
        606,
        1354
      ]
    ]
  },
  {
    "id": 23,
    "paddedId": "23",
    "group": "deck-left-mid",
    "title": "Port Key 23 [AUX]",
    "code": "PORT-M3 [AUX]",
    "tone": "slate",
    "accent": "#38BDF8",
    "role": "Port Mid Bank Dark Aux Socket",
    "badgePos": "center",
    "badgePoint": [
      734.0,
      1312.0
    ],
    "bbox": [
      648,
      1270,
      820,
      1354
    ],
    "points": [
      [
        648,
        1270
      ],
      [
        748,
        1270
      ],
      [
        820,
        1354
      ],
      [
        720,
        1354
      ]
    ]
  },
  {
    "id": 24,
    "paddedId": "24",
    "group": "deck-left-mid",
    "title": "Port Key 24",
    "code": "PORT-M4",
    "tone": "bronze",
    "accent": "#D97706",
    "role": "Port Mid Bank Key 04",
    "badgePos": "center",
    "badgePoint": [
      848.0,
      1312.0
    ],
    "bbox": [
      763,
      1270,
      934,
      1354
    ],
    "points": [
      [
        763,
        1270
      ],
      [
        861,
        1270
      ],
      [
        934,
        1354
      ],
      [
        834,
        1354
      ]
    ]
  },
  {
    "id": 25,
    "paddedId": "25",
    "group": "deck-left-mid",
    "title": "Port Key 25",
    "code": "PORT-M5",
    "tone": "sand",
    "accent": "#C0A36A",
    "role": "Port Mid Bank Key 05",
    "badgePos": "center",
    "badgePoint": [
      963.0,
      1312.0
    ],
    "bbox": [
      877,
      1270,
      1049,
      1354
    ],
    "points": [
      [
        877,
        1270
      ],
      [
        977,
        1270
      ],
      [
        1049,
        1354
      ],
      [
        949,
        1354
      ]
    ]
  },
  {
    "id": 26,
    "paddedId": "26",
    "group": "deck-left-mid",
    "title": "Port Key 26",
    "code": "PORT-M6",
    "tone": "olive",
    "accent": "#6EE7B7",
    "role": "Port Mid Bank Key 06",
    "badgePos": "center",
    "badgePoint": [
      1077.5,
      1312.0
    ],
    "bbox": [
      991,
      1270,
      1163,
      1354
    ],
    "points": [
      [
        991,
        1270
      ],
      [
        1091,
        1270
      ],
      [
        1163,
        1354
      ],
      [
        1065,
        1354
      ]
    ]
  },
  {
    "id": 27,
    "paddedId": "27",
    "group": "deck-left-mid",
    "title": "Port Key 27",
    "code": "PORT-M7",
    "tone": "ivory",
    "accent": "#D8D5CA",
    "role": "Port Mid Bank Key 07",
    "badgePos": "center",
    "badgePoint": [
      1192.5,
      1312.0
    ],
    "bbox": [
      1106,
      1270,
      1279,
      1354
    ],
    "points": [
      [
        1106,
        1270
      ],
      [
        1207,
        1270
      ],
      [
        1279,
        1354
      ],
      [
        1178,
        1354
      ]
    ]
  },
  {
    "id": 28,
    "paddedId": "28",
    "group": "deck-left-bot",
    "title": "Port Sub-Key 28",
    "code": "PORT-B1",
    "tone": "olive",
    "accent": "#6EE7B7",
    "role": "Port Lower Strip Key 01",
    "badgePos": "center",
    "badgePoint": [
      528.8,
      1466.0
    ],
    "bbox": [
      443,
      1435,
      614,
      1497
    ],
    "points": [
      [
        443,
        1435
      ],
      [
        543,
        1435
      ],
      [
        614,
        1497
      ],
      [
        515,
        1497
      ]
    ]
  },
  {
    "id": 29,
    "paddedId": "29",
    "group": "deck-left-bot",
    "title": "Port Sub-Key 29",
    "code": "PORT-B2",
    "tone": "olive",
    "accent": "#6EE7B7",
    "role": "Port Lower Strip Key 02",
    "badgePos": "center",
    "badgePoint": [
      648.8,
      1466.0
    ],
    "bbox": [
      562,
      1435,
      734,
      1497
    ],
    "points": [
      [
        562,
        1435
      ],
      [
        664,
        1435
      ],
      [
        734,
        1497
      ],
      [
        635,
        1497
      ]
    ]
  },
  {
    "id": 30,
    "paddedId": "30",
    "group": "deck-left-bot",
    "title": "Port Sub-Key 30",
    "code": "PORT-B3",
    "tone": "ivory",
    "accent": "#D8D5CA",
    "role": "Port Lower Strip Key 03",
    "badgePos": "center",
    "badgePoint": [
      767.5,
      1466.0
    ],
    "bbox": [
      682,
      1435,
      853,
      1497
    ],
    "points": [
      [
        682,
        1435
      ],
      [
        782,
        1435
      ],
      [
        853,
        1497
      ],
      [
        753,
        1497
      ]
    ]
  },
  {
    "id": 31,
    "paddedId": "31",
    "group": "deck-left-bot",
    "title": "Port Sub-Key 31",
    "code": "PORT-B4",
    "tone": "ivory",
    "accent": "#D8D5CA",
    "role": "Port Lower Strip Key 04",
    "badgePos": "center",
    "badgePoint": [
      886.5,
      1466.0
    ],
    "bbox": [
      800,
      1435,
      972,
      1497
    ],
    "points": [
      [
        800,
        1435
      ],
      [
        901,
        1435
      ],
      [
        972,
        1497
      ],
      [
        873,
        1497
      ]
    ]
  },
  {
    "id": 32,
    "paddedId": "32",
    "group": "deck-left-bot",
    "title": "Port Sub-Key 32",
    "code": "PORT-B5",
    "tone": "bronze",
    "accent": "#D97706",
    "role": "Port Lower Strip Key 05",
    "badgePos": "center",
    "badgePoint": [
      1006.2,
      1466.0
    ],
    "bbox": [
      920,
      1435,
      1092,
      1497
    ],
    "points": [
      [
        920,
        1435
      ],
      [
        1021,
        1435
      ],
      [
        1092,
        1497
      ],
      [
        992,
        1497
      ]
    ]
  },
  {
    "id": 33,
    "paddedId": "33",
    "group": "deck-left-bot",
    "title": "Port Sub-Key 33",
    "code": "PORT-B6",
    "tone": "sand",
    "accent": "#C0A36A",
    "role": "Port Lower Strip Key 06",
    "badgePos": "center",
    "badgePoint": [
      1126.5,
      1466.0
    ],
    "bbox": [
      1040,
      1435,
      1213,
      1497
    ],
    "points": [
      [
        1040,
        1435
      ],
      [
        1140,
        1435
      ],
      [
        1213,
        1497
      ],
      [
        1113,
        1497
      ]
    ]
  },
  {
    "id": 34,
    "paddedId": "34",
    "group": "deck-right-top",
    "title": "Stbd Key 34 [AUX]",
    "code": "STBD-T1 [AUX]",
    "tone": "slate",
    "accent": "#38BDF8",
    "role": "Starboard Upper Bank Dark Aux Socket",
    "badgePos": "center",
    "badgePoint": [
      1606.0,
      1213.0
    ],
    "bbox": [
      1518,
      1170,
      1694,
      1256
    ],
    "points": [
      [
        1592,
        1170
      ],
      [
        1694,
        1170
      ],
      [
        1620,
        1256
      ],
      [
        1518,
        1256
      ]
    ]
  },
  {
    "id": 35,
    "paddedId": "35",
    "group": "deck-right-top",
    "title": "Stbd Key 35",
    "code": "STBD-T2",
    "tone": "olive",
    "accent": "#6EE7B7",
    "role": "Starboard Upper Bank Key 02",
    "badgePos": "center",
    "badgePoint": [
      1723.5,
      1213.0
    ],
    "bbox": [
      1635,
      1170,
      1812,
      1256
    ],
    "points": [
      [
        1709,
        1170
      ],
      [
        1812,
        1170
      ],
      [
        1738,
        1256
      ],
      [
        1635,
        1256
      ]
    ]
  },
  {
    "id": 36,
    "paddedId": "36",
    "group": "deck-right-top",
    "title": "Stbd Key 36",
    "code": "STBD-T3",
    "tone": "olive",
    "accent": "#6EE7B7",
    "role": "Starboard Upper Bank Key 03",
    "badgePos": "center",
    "badgePoint": [
      1840.2,
      1213.0
    ],
    "bbox": [
      1752,
      1170,
      1928,
      1256
    ],
    "points": [
      [
        1827,
        1170
      ],
      [
        1928,
        1170
      ],
      [
        1854,
        1256
      ],
      [
        1752,
        1256
      ]
    ]
  },
  {
    "id": 37,
    "paddedId": "37",
    "group": "deck-right-top",
    "title": "Stbd Key 37",
    "code": "STBD-T4",
    "tone": "sand",
    "accent": "#C0A36A",
    "role": "Starboard Upper Bank Key 04",
    "badgePos": "center",
    "badgePoint": [
      1956.8,
      1213.0
    ],
    "bbox": [
      1869,
      1170,
      2045,
      1256
    ],
    "points": [
      [
        1943,
        1170
      ],
      [
        2045,
        1170
      ],
      [
        1970,
        1256
      ],
      [
        1869,
        1256
      ]
    ]
  },
  {
    "id": 38,
    "paddedId": "38",
    "group": "deck-right-top",
    "title": "Stbd Key 38",
    "code": "STBD-T5",
    "tone": "sand",
    "accent": "#C0A36A",
    "role": "Starboard Upper Bank Key 05",
    "badgePos": "center",
    "badgePoint": [
      2073.8,
      1213.0
    ],
    "bbox": [
      1985,
      1170,
      2162,
      1256
    ],
    "points": [
      [
        2060,
        1170
      ],
      [
        2162,
        1170
      ],
      [
        2088,
        1256
      ],
      [
        1985,
        1256
      ]
    ]
  },
  {
    "id": 39,
    "paddedId": "39",
    "group": "deck-right-top",
    "title": "Stbd Key 39",
    "code": "STBD-T6",
    "tone": "olive",
    "accent": "#6EE7B7",
    "role": "Starboard Upper Bank Key 06",
    "badgePos": "center",
    "badgePoint": [
      2191.2,
      1213.0
    ],
    "bbox": [
      2103,
      1170,
      2279,
      1256
    ],
    "points": [
      [
        2177,
        1170
      ],
      [
        2279,
        1170
      ],
      [
        2206,
        1256
      ],
      [
        2103,
        1256
      ]
    ]
  },
  {
    "id": 40,
    "paddedId": "40",
    "group": "deck-right-top",
    "title": "Stbd Key 40",
    "code": "STBD-T7",
    "tone": "olive",
    "accent": "#6EE7B7",
    "role": "Starboard Upper Bank Key 07",
    "badgePos": "center",
    "badgePoint": [
      2307.8,
      1213.0
    ],
    "bbox": [
      2220,
      1170,
      2396,
      1256
    ],
    "points": [
      [
        2294,
        1170
      ],
      [
        2396,
        1170
      ],
      [
        2321,
        1256
      ],
      [
        2220,
        1256
      ]
    ]
  },
  {
    "id": 41,
    "paddedId": "41",
    "group": "deck-right-mid",
    "title": "Stbd Key 41",
    "code": "STBD-M1",
    "tone": "sand",
    "accent": "#C0A36A",
    "role": "Starboard Mid Bank Key 01",
    "badgePos": "center",
    "badgePoint": [
      1525.5,
      1312.0
    ],
    "bbox": [
      1440,
      1270,
      1612,
      1354
    ],
    "points": [
      [
        1511,
        1270
      ],
      [
        1612,
        1270
      ],
      [
        1539,
        1354
      ],
      [
        1440,
        1354
      ]
    ]
  },
  {
    "id": 42,
    "paddedId": "42",
    "group": "deck-right-mid",
    "title": "Stbd Key 42",
    "code": "STBD-M2",
    "tone": "bronze",
    "accent": "#D97706",
    "role": "Starboard Mid Bank Key 02",
    "badgePos": "center",
    "badgePoint": [
      1641.2,
      1312.0
    ],
    "bbox": [
      1555,
      1270,
      1728,
      1354
    ],
    "points": [
      [
        1627,
        1270
      ],
      [
        1728,
        1270
      ],
      [
        1655,
        1354
      ],
      [
        1555,
        1354
      ]
    ]
  },
  {
    "id": 43,
    "paddedId": "43",
    "group": "deck-right-mid",
    "title": "Stbd Key 43",
    "code": "STBD-M3",
    "tone": "ivory",
    "accent": "#D8D5CA",
    "role": "Starboard Mid Bank Key 03",
    "badgePos": "center",
    "badgePoint": [
      1757.5,
      1312.0
    ],
    "bbox": [
      1670,
      1270,
      1845,
      1354
    ],
    "points": [
      [
        1743,
        1270
      ],
      [
        1845,
        1270
      ],
      [
        1772,
        1354
      ],
      [
        1670,
        1354
      ]
    ]
  },
  {
    "id": 44,
    "paddedId": "44",
    "group": "deck-right-mid",
    "title": "Stbd Key 44",
    "code": "STBD-M4",
    "tone": "bronze",
    "accent": "#D97706",
    "role": "Starboard Mid Bank Key 04",
    "badgePos": "center",
    "badgePoint": [
      1874.2,
      1312.0
    ],
    "bbox": [
      1786,
      1270,
      1962,
      1354
    ],
    "points": [
      [
        1861,
        1270
      ],
      [
        1962,
        1270
      ],
      [
        1888,
        1354
      ],
      [
        1786,
        1354
      ]
    ]
  },
  {
    "id": 45,
    "paddedId": "45",
    "group": "deck-right-mid",
    "title": "Stbd Key 45",
    "code": "STBD-M5",
    "tone": "sand",
    "accent": "#C0A36A",
    "role": "Starboard Mid Bank Key 05",
    "badgePos": "center",
    "badgePoint": [
      1990.8,
      1312.0
    ],
    "bbox": [
      1903,
      1270,
      2079,
      1354
    ],
    "points": [
      [
        1977,
        1270
      ],
      [
        2079,
        1270
      ],
      [
        2004,
        1354
      ],
      [
        1903,
        1354
      ]
    ]
  },
  {
    "id": 46,
    "paddedId": "46",
    "group": "deck-right-mid",
    "title": "Stbd Key 46",
    "code": "STBD-M6",
    "tone": "sand",
    "accent": "#C0A36A",
    "role": "Starboard Mid Bank Key 06",
    "badgePos": "center",
    "badgePoint": [
      2108.0,
      1312.0
    ],
    "bbox": [
      2020,
      1270,
      2196,
      1354
    ],
    "points": [
      [
        2093,
        1270
      ],
      [
        2196,
        1270
      ],
      [
        2123,
        1354
      ],
      [
        2020,
        1354
      ]
    ]
  },
  {
    "id": 47,
    "paddedId": "47",
    "group": "deck-right-mid",
    "title": "Stbd Key 47",
    "code": "STBD-M7",
    "tone": "sand",
    "accent": "#C0A36A",
    "role": "Starboard Mid Bank Key 07",
    "badgePos": "center",
    "badgePoint": [
      2225.0,
      1312.0
    ],
    "bbox": [
      2137,
      1270,
      2313,
      1354
    ],
    "points": [
      [
        2211,
        1270
      ],
      [
        2313,
        1270
      ],
      [
        2239,
        1354
      ],
      [
        2137,
        1354
      ]
    ]
  },
  {
    "id": 48,
    "paddedId": "48",
    "group": "deck-right-bot",
    "title": "Stbd Sub-Key 48",
    "code": "STBD-B1",
    "tone": "sand",
    "accent": "#C0A36A",
    "role": "Starboard Lower Strip Key 01",
    "badgePos": "center",
    "badgePoint": [
      1573.8,
      1466.0
    ],
    "bbox": [
      1488,
      1435,
      1660,
      1497
    ],
    "points": [
      [
        1560,
        1435
      ],
      [
        1660,
        1435
      ],
      [
        1587,
        1497
      ],
      [
        1488,
        1497
      ]
    ]
  },
  {
    "id": 49,
    "paddedId": "49",
    "group": "deck-right-bot",
    "title": "Stbd Sub-Key 49",
    "code": "STBD-B2",
    "tone": "olive",
    "accent": "#6EE7B7",
    "role": "Starboard Lower Strip Key 02",
    "badgePos": "center",
    "badgePoint": [
      1692.8,
      1466.0
    ],
    "bbox": [
      1608,
      1435,
      1778,
      1497
    ],
    "points": [
      [
        1679,
        1435
      ],
      [
        1778,
        1435
      ],
      [
        1706,
        1497
      ],
      [
        1608,
        1497
      ]
    ]
  },
  {
    "id": 50,
    "paddedId": "50",
    "group": "deck-right-bot",
    "title": "Stbd Sub-Key 50",
    "code": "STBD-B3",
    "tone": "ivory",
    "accent": "#D8D5CA",
    "role": "Starboard Lower Strip Key 03",
    "badgePos": "center",
    "badgePoint": [
      1812.8,
      1466.0
    ],
    "bbox": [
      1727,
      1435,
      1899,
      1497
    ],
    "points": [
      [
        1799,
        1435
      ],
      [
        1899,
        1435
      ],
      [
        1826,
        1497
      ],
      [
        1727,
        1497
      ]
    ]
  },
  {
    "id": 51,
    "paddedId": "51",
    "group": "deck-right-bot",
    "title": "Stbd Sub-Key 51 [AUX]",
    "code": "STBD-B4 [AUX]",
    "tone": "slate",
    "accent": "#38BDF8",
    "role": "Starboard Lower Strip Dark Aux Socket",
    "badgePos": "center",
    "badgePoint": [
      1933.0,
      1466.0
    ],
    "bbox": [
      1847,
      1435,
      2020,
      1497
    ],
    "points": [
      [
        1919,
        1435
      ],
      [
        2020,
        1435
      ],
      [
        1946,
        1497
      ],
      [
        1847,
        1497
      ]
    ]
  },
  {
    "id": 52,
    "paddedId": "52",
    "group": "deck-right-bot",
    "title": "Stbd Sub-Key 52",
    "code": "STBD-B5",
    "tone": "sand",
    "accent": "#C0A36A",
    "role": "Starboard Lower Strip Key 05",
    "badgePos": "center",
    "badgePoint": [
      2053.2,
      1466.0
    ],
    "bbox": [
      1967,
      1435,
      2140,
      1497
    ],
    "points": [
      [
        2039,
        1435
      ],
      [
        2140,
        1435
      ],
      [
        2067,
        1497
      ],
      [
        1967,
        1497
      ]
    ]
  },
  {
    "id": 53,
    "paddedId": "53",
    "group": "deck-right-bot",
    "title": "Stbd Sub-Key 53",
    "code": "STBD-B6",
    "tone": "sand",
    "accent": "#C0A36A",
    "role": "Starboard Lower Strip Key 06",
    "badgePos": "center",
    "badgePoint": [
      2172.5,
      1466.0
    ],
    "bbox": [
      2087,
      1435,
      2258,
      1497
    ],
    "points": [
      [
        2159,
        1435
      ],
      [
        2258,
        1435
      ],
      [
        2186,
        1497
      ],
      [
        2087,
        1497
      ]
    ]
  },
  {
    "id": 54,
    "paddedId": "54",
    "group": "bezel-conduit",
    "title": "Port Conduit 54",
    "code": "PORT SINGULARITY FEED",
    "tone": "emerald",
    "accent": "#4ADE80",
    "role": "Left Stepped Conduit (Number Above Body)",
    "badgePos": "above",
    "badgePoint": [
      1318.0,
      695.0
    ],
    "bbox": [
      1309,
      728,
      1351,
      838
    ],
    "points": [
      [
        1309,
        728
      ],
      [
        1327,
        728
      ],
      [
        1327,
        765
      ],
      [
        1351,
        765
      ],
      [
        1351,
        838
      ],
      [
        1332,
        838
      ],
      [
        1332,
        783
      ],
      [
        1309,
        783
      ]
    ]
  },
  {
    "id": 55,
    "paddedId": "55",
    "group": "bezel-conduit",
    "title": "Stbd Conduit 55",
    "code": "STBD CLOAK CONDUIT",
    "tone": "emerald",
    "accent": "#4ADE80",
    "role": "Right Stepped Conduit (Number Above Body)",
    "badgePos": "above",
    "badgePoint": [
      1401.0,
      695.0
    ],
    "bbox": [
      1367,
      728,
      1410,
      838
    ],
    "points": [
      [
        1392,
        728
      ],
      [
        1410,
        728
      ],
      [
        1410,
        783
      ],
      [
        1387,
        783
      ],
      [
        1387,
        838
      ],
      [
        1367,
        838
      ],
      [
        1367,
        765
      ],
      [
        1392,
        765
      ]
    ]
  }
];

  class ChRatarModel {
    constructor(options) {
      const opts = options || {};
      this.stageWidth = STAGE_WIDTH;
      this.stageHeight = STAGE_HEIGHT;
      this.bodies = BODIES_MANIFEST;
      this.crownBays = CROWN_BAYS;
      this.alertOrder = ["green", "yellow", "red", "cloaked"];

      this.activeCrownId = opts.activeCrownId || 3;
      this.selectedBodyId = opts.selectedBodyId || 54;
      this.hoveredBodyId = null;
      this.engagedIds = new Set(opts.engagedIds || [3, 9, 11, 54, 55]);
      this.alertStatus = opts.alertStatus || "green";
      this.plateMode = opts.plateMode || "transparent";
      this.showOutlines = Boolean(opts.showOutlines);
      this.showBadges = Boolean(opts.showBadges);
      this.interactionCount = 0;
      this.listeners = new Set();
    }

    getBody(id) {
      return this.bodies.find(b => b.id === id) || this.bodies[0];
    }

    getActiveBay() {
      return this.crownBays[this.activeCrownId] || this.crownBays[3];
    }

    getSnapshot() {
      return {
        activeCrownId: this.activeCrownId,
        activeBay: this.getActiveBay(),
        selectedBodyId: this.selectedBodyId,
        hoveredBodyId: this.hoveredBodyId,
        engagedIds: this.engagedIds,
        alertStatus: this.alertStatus,
        plateMode: this.plateMode,
        showOutlines: this.showOutlines,
        showBadges: this.showBadges,
        interactionCount: this.interactionCount
      };
    }

    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    notify(reason, body) {
      const snap = this.getSnapshot();
      this.listeners.forEach(fn => {
        try {
          fn(snap, reason, body || null);
        } catch (err) {
          console.error("ChRatarModel listener error:", err);
        }
      });
    }

    setHovered(id) {
      this.hoveredBodyId = id || null;
      this.notify("hover", id ? this.getBody(id) : null);
    }

    stepBody(delta, quiet) {
      let next = this.selectedBodyId + delta;
      if (next < 1) next = 55;
      if (next > 55) next = 1;
      this.selectedBodyId = next;
      const body = this.getBody(next);
      this.notify(quiet ? "scroll-step" : "step", body);
      return body;
    }

    selectBody(id) {
      const numericId = Number(id);
      if (!Number.isInteger(numericId) || numericId < 1 || numericId > 55) return null;
      const body = this.bodies.find(b => b.id === numericId) || null;
      if (!body) return null;
      this.selectedBodyId = body.id;
      this.notify("step", body);
      return body;
    }

    activateBody(id) {
      const body = this.getBody(id);
      if (!body) return { body: null, action: "none" };

      this.interactionCount += 1;
      if (body.id === 7) {
        this.stepBody(-1, true);
        return { body, action: "scroll-left", isEngaged: true };
      }
      if (body.id === 8) {
        this.stepBody(1, true);
        return { body, action: "scroll-right", isEngaged: true };
      }

      this.selectedBodyId = id;
      if (body.group === "crown-strip") {
        for (let i = 1; i <= 5; i++) this.engagedIds.delete(i);
        this.engagedIds.add(id);
        this.activeCrownId = id;
      } else if (body.group === "crown-emblem") {
        this.cycleAlert(true);
        this.engagedIds.add(6);
      } else if (this.engagedIds.has(id)) {
        this.engagedIds.delete(id);
      } else {
        this.engagedIds.add(id);
      }

      const isEngaged = this.engagedIds.has(id);
      this.notify("activate", body);
      return { body, action: "activate", isEngaged };
    }

    cycleAlert(silent) {
      const idx = (this.alertOrder.indexOf(this.alertStatus) + 1) % this.alertOrder.length;
      this.alertStatus = this.alertOrder[idx];
      if (!silent) this.notify("alert", null);
    }

    setPlateMode(mode) {
      this.plateMode = mode || "transparent";
      this.notify("plate", null);
    }

    toggleOutlines(force) {
      this.showOutlines = typeof force === "boolean" ? force : !this.showOutlines;
      this.notify("outlines", null);
    }

    toggleBadges(force) {
      this.showBadges = typeof force === "boolean" ? force : !this.showBadges;
      this.notify("badges", null);
    }

    reset() {
      this.engagedIds = new Set([3, 9, 11, 54, 55]);
      this.activeCrownId = 3;
      this.selectedBodyId = 54;
      this.alertStatus = "green";
      this.notify("reset", this.getBody(54));
    }
  }

  window.ChRatarModel = ChRatarModel;
  window.ChRatarManifest = {
    STAGE_WIDTH,
    STAGE_HEIGHT,
    CROWN_BAYS,
    BODIES: BODIES_MANIFEST
  };
})(window);
