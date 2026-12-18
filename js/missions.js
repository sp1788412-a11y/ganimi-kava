/**
 * Historical Indian Guerrilla Missions ("Ganimi Kava")
 * World coordinates: 1280 x 720 logical canvas.
 */
window.MISSIONS = [
  {
    id: "aim-training",
    number: "STEP 0 • TRAINING",
    title: "Aim & Controls Training",
    era: "Sahyadri Akhara • Practice Range",
    difficulty: "1. Practice",
    isTraining: true,
    theme: "aravalli",
    windBase: 8,
    windGust: 4,
    quiver: { agni: 30, shabda: 30, tri: 30 },
    shortDesc: "Learn movement, stealth crouching, bow power, wind drift, moving targets & fire arrows.",
    miniHistory: "Tradition: Hill archers trained at forest akharas to split hanging ropes in gusting winds.",
    history:
      "Every guerrilla archer begins at the mountain akhara—learning to move silently along ledges, hide in cover, read the breeze, and strike targets cleanly.",
    tip: "Follow the Step-by-Step Drills shown at the top of the screen. You cannot take damage here!",
    objectivesText: [
      "Move (A/D), Climb Ledges (W/S), and Crouch in a Bush (C)",
      "Hit the 3 Bullseye Targets & 1 Moving Target",
      "Cut the Hanging Pot Rope & shoot the Practice Barrel with Fire Arrow (2)"
    ],
    groundY: 635,
    playerStart: { vantageIndex: 1, x: 165 },
    vantages: [
      {
        id: "akhara-tower",
        label: "High Tower",
        x1: 75,
        x2: 270,
        y: 230,
        covers: [{ x1: 95, x2: 165 }]
      },
      {
        id: "akhara-platform",
        label: "Main Platform",
        x1: 70,
        x2: 340,
        y: 395,
        covers: [{ x1: 110, x2: 195 }]
      },
      {
        id: "ground-berm",
        label: "Low Berm",
        x1: 240,
        x2: 430,
        y: 515,
        covers: [{ x1: 275, x2: 350 }]
      }
    ],
    trainingTargets: [
      { id: "t-short", kind: "bullseye", x: 540, y: 560, radius: 28, label: "Short Target" },
      { id: "t-mid", kind: "bullseye", x: 775, y: 455, radius: 26, label: "Mid Target" },
      { id: "t-long", kind: "bullseye", x: 1085, y: 545, radius: 25, label: "Long Target" },
      { id: "t-moving", kind: "moving", x: 790, y: 635, minX: 620, maxX: 980, speed: 70, label: "Moving Dummy" }
    ],
    traps: [
      { kind: "oilpot", x: 925, anchorY: 225, ropeLen: 95, radius: 80, dmg: 90, trainingObjective: true },
      { kind: "barrel", x: 1180, y: 635, radius: 90, dmg: 100, objective: true }
    ],
    torches: [],
    carts: [],
    enemies: []
  },
  {
    id: "pratapgad-scouts",
    number: "MISSION 1 • SMALL",
    title: "Pratapgad Scout Ambush",
    era: "1659 • Javali Forest Trail",
    difficulty: "2. Small Skirmish",
    theme: "monsoon",
    windBase: 8,
    windGust: 6,
    quiver: { agni: 6, shabda: 4, tri: 3 },
    shortDesc: "Small starter ambush: take out 3 scouts and 1 supply cart from forest cover.",
    miniHistory: "History (1659): Mavale bowmen stalked the dense Javali trails ahead of Pratapgad.",
    history:
      "Before the great clash at Pratapgad, small bands of Mavale archers intercepted advance scouts along the misty Javali forest trails—striking fast from elevated ridges before vanishing into the trees.",
    tip: "Crouch (C) inside the green bush on your ledge to stay HIDDEN for 2x Ambush damage, and use Fire Arrows (2) on the cart or barrel!",
    objectivesText: [
      "Destroy the Scout Supply Cart (1/1)",
      "Defeat all 3 Advance Scouts"
    ],
    groundY: 635,
    playerStart: { vantageIndex: 1, x: 150 },
    vantages: [
      {
        id: "forest-branch",
        label: "High Tree Branch",
        x1: 75,
        x2: 280,
        y: 245,
        covers: [{ x1: 100, x2: 175 }]
      },
      {
        id: "trail-ledge",
        label: "Forest Ledge",
        x1: 70,
        x2: 330,
        y: 395,
        covers: [{ x1: 115, x2: 195 }]
      }
    ],
    traps: [
      { kind: "barrel", x: 895, y: 635, radius: 95, dmg: 120 }
    ],
    torches: [],
    carts: [
      { id: "cart-small", x: 825, y: 635, hp: 110, maxHp: 110, label: "Scout Cart" }
    ],
    enemies: [
      { type: "sentry", x: 615, patrolMin: 540, patrolMax: 720, facing: -1 },
      { type: "bandookchi", x: 870, patrolMin: 760, patrolMax: 990, facing: -1 },
      { type: "sentry", x: 1060, patrolMin: 960, patrolMax: 1140, facing: -1 }
    ]
  },
  {
    id: "umbarkhind",
    number: "MISSION 2 • MEDIUM",
    title: "Ambush at Umbarkhind Pass",
    era: "1661 • Sahyadri Monsoon Gorge",
    difficulty: "3. Medium Convoy",
    theme: "monsoon",
    windBase: 18,
    windGust: 12,
    quiver: { agni: 7, shabda: 5, tri: 4 },
    shortDesc: "Strike an advancing imperial supply convoy trapped in the steep forest ravine.",
    miniHistory: "History (1661): Chhatrapati Shivaji Maharaj trapped Kartalab Khan's force in Umbarkhind gorge.",
    history:
      "In February 1661, Chhatrapati Shivaji Maharaj lured Kartalab Khan's massive detachment into the dense, rain-slicked defile of Umbarkhind. Hidden in the high Sahyadri canopy, Maratha Mavale archers rained arrows from above while blocking every escape.",
    tip: "Shoot the rope of the hanging cliff boulder to crush the lead escort, and use Agni-Baan fire arrows to burn the supply wagons!",
    objectivesText: [
      "Destroy both Supply Wagons (2/2)",
      "Eliminate all escort guards & stop any Signal Runner",
      "Hold the ridge and survive the ambush"
    ],
    groundY: 635,
    playerStart: { vantageIndex: 1, x: 155 },
    vantages: [
      {
        id: "canopy-high",
        label: "High Banyan Canopy",
        x1: 70,
        x2: 290,
        y: 235,
        covers: [{ x1: 85, x2: 155 }, { x1: 215, x2: 270 }]
      },
      {
        id: "moss-ledge",
        label: "Mossy Basalt Ledge",
        x1: 60,
        x2: 330,
        y: 395,
        covers: [{ x1: 110, x2: 190 }]
      },
      {
        id: "forward-crag",
        label: "Forward Gorge Crag",
        x1: 260,
        x2: 470,
        y: 500,
        covers: [{ x1: 295, x2: 365 }]
      }
    ],
    traps: [
      { kind: "boulder", x: 645, anchorY: 135, ropeLen: 95, radius: 28, dmg: 140 },
      { kind: "barrel", x: 870, y: 635, radius: 95, dmg: 120 },
      { kind: "oilpot", x: 1035, anchorY: 225, ropeLen: 85, radius: 90, dmg: 95 }
    ],
    torches: [],
    carts: [
      { id: "cart-1", x: 755, y: 635, hp: 130, maxHp: 130, label: "Munitions Cart" },
      { id: "cart-2", x: 1045, y: 635, hp: 130, maxHp: 130, label: "Provision Cart" }
    ],
    enemies: [
      { type: "sentry", x: 560, patrolMin: 500, patrolMax: 685, facing: -1 },
      { type: "bandookchi", x: 720, patrolMin: 640, patrolMax: 810, facing: -1 },
      { type: "sentry", x: 895, patrolMin: 820, patrolMax: 990, facing: -1 },
      { type: "bandookchi", x: 1010, patrolMin: 940, patrolMax: 1140, facing: -1 },
      { type: "runner", x: 1145, patrolMin: 1070, patrolMax: 1190, facing: -1 }
    ]
  },
  {
    id: "sinhagad",
    number: "MISSION 3 • TACTICAL",
    title: "Night Raid on Sinhagad Approach",
    era: "1670 • Moonlit Western Ghats",
    difficulty: "4. Night Stealth",
    theme: "night",
    windBase: -14,
    windGust: 10,
    quiver: { agni: 6, shabda: 7, tri: 4 },
    shortDesc: "Extinguish camp braziers, lure patrols into shadows, and detonate powder caches.",
    miniHistory: "History (1670): Tanaji Malusare's Mavales scaled Kondhana's cliffs on a moonless night.",
    history:
      "Under cover of a moonless Sahyadri night, Tanaji Malusare's Mavale warriors scaled sheer basalt cliffs to strike Kondhana (Sinhagad). Guerrilla bowmen silenced sentries along the approach before the garrison could sound the alarm.",
    tip: "Shoot lanterns & torchbearers with regular Teer arrows to shrink enemy light cones! Use Shabda-Baan chime arrows to pull guards under the oil pot.",
    objectivesText: [
      "Detonate both Gunpowder Caches (2/2)",
      "Neutralize the Garrison Patrol & Watch Captain",
      "Keep alarm below critical or silence the Signal Runner"
    ],
    groundY: 635,
    playerStart: { vantageIndex: 1, x: 140 },
    vantages: [
      {
        id: "cliff-spire",
        label: "Cliffside Watch Spire",
        x1: 55,
        x2: 240,
        y: 205,
        covers: [{ x1: 75, x2: 145 }]
      },
      {
        id: "banyan-fork",
        label: "Shadowed Banyan Fork",
        x1: 85,
        x2: 335,
        y: 365,
        covers: [{ x1: 110, x2: 185 }, { x1: 245, x2: 310 }]
      },
      {
        id: "ruined-wall",
        label: "Ruined Bastion Wall",
        x1: 270,
        x2: 455,
        y: 495,
        covers: [{ x1: 315, x2: 390 }]
      }
    ],
    traps: [
      { kind: "barrel", x: 690, y: 635, radius: 105, dmg: 135, objective: true },
      { kind: "oilpot", x: 845, anchorY: 210, ropeLen: 95, radius: 95, dmg: 105 },
      { kind: "barrel", x: 1070, y: 635, radius: 105, dmg: 135, objective: true }
    ],
    torches: [
      { x: 565, y: 635, radius: 145, lit: true },
      { x: 835, y: 635, radius: 155, lit: true },
      { x: 1030, y: 635, radius: 145, lit: true }
    ],
    carts: [],
    enemies: [
      { type: "torchbearer", x: 585, patrolMin: 500, patrolMax: 675, facing: -1 },
      { type: "sentry", x: 745, patrolMin: 660, patrolMax: 845, facing: -1 },
      { type: "bandookchi", x: 910, patrolMin: 830, patrolMax: 1005, facing: -1 },
      { type: "torchbearer", x: 990, patrolMin: 910, patrolMax: 1110, facing: -1 },
      { type: "commander", x: 1120, patrolMin: 1035, patrolMax: 1190, facing: -1 },
      { type: "runner", x: 1170, patrolMin: 1090, patrolMax: 1215, facing: -1 }
    ]
  },
  {
    id: "haldighati",
    number: "MISSION 4 • HARD",
    title: "Arrows of Haldighati Ridge",
    era: "1576 • Aravalli Yellow-Stone Defile",
    difficulty: "5. Heavy Armor",
    theme: "aravalli",
    windBase: 28,
    windGust: 18,
    quiver: { agni: 6, shabda: 5, tri: 6 },
    shortDesc: "Hold the narrow Aravalli pass alongside Bhil hill archers against armored scouts.",
    miniHistory: "History (1576): Rana Punja's Bhil archers defended the mountain ridges for Maharana Pratap.",
    history:
      "In the rugged hills of Mewar, Rana Punja's Bhil bowmen joined Maharana Pratap to harass advancing columns from rocky ridges. Knowing every canyon gust, hill archers turned the narrow passes into deadly ambush zones.",
    tip: "Armored commanders deflect weak shots—draw your bow to full power for headshots, or crush them beneath the twin rockfall traps!",
    objectivesText: [
      "Defeat the Armored Vanguard & War-Drum Officer",
      "Shatter the Supply Caravan",
      "Prevent any Messenger from breaching the right pass"
    ],
    groundY: 635,
    playerStart: { vantageIndex: 0, x: 165 },
    vantages: [
      {
        id: "bhil-overlook",
        label: "Bhil Overlook Crag",
        x1: 65,
        x2: 285,
        y: 215,
        covers: [{ x1: 85, x2: 160 }, { x1: 210, x2: 265 }]
      },
      {
        id: "sandstone-shelf",
        label: "Yellow Sandstone Shelf",
        x1: 125,
        x2: 390,
        y: 370,
        covers: [{ x1: 160, x2: 235 }, { x1: 300, x2: 365 }]
      },
      {
        id: "boulder-perch",
        label: "Ravine Boulder Perch",
        x1: 300,
        x2: 500,
        y: 505,
        covers: [{ x1: 335, x2: 410 }]
      }
    ],
    traps: [
      { kind: "boulder", x: 655, anchorY: 120, ropeLen: 100, radius: 30, dmg: 150 },
      { kind: "boulder", x: 960, anchorY: 120, ropeLen: 105, radius: 30, dmg: 150 },
      { kind: "barrel", x: 810, y: 635, radius: 95, dmg: 125 }
    ],
    torches: [],
    carts: [
      { id: "cart-haldi", x: 840, y: 635, hp: 160, maxHp: 160, label: "Armored Supply Wagon" }
    ],
    enemies: [
      { type: "sentry", x: 560, patrolMin: 500, patrolMax: 675, facing: -1, armored: true },
      { type: "bandookchi", x: 705, patrolMin: 635, patrolMax: 785, facing: -1 },
      { type: "commander", x: 865, patrolMin: 790, patrolMax: 955, facing: -1 },
      { type: "bandookchi", x: 1015, patrolMin: 935, patrolMax: 1120, facing: -1 },
      { type: "sentry", x: 1105, patrolMin: 1005, patrolMax: 1190, facing: -1, armored: true },
      { type: "runner", x: 1165, patrolMin: 1085, patrolMax: 1215, facing: -1 }
    ]
  },
  {
    id: "panhala",
    number: "MISSION 5 • MASTER",
    title: "Panhala Mist Siege-Break",
    era: "1660 • Dawn Mist Below Fort Panhala",
    difficulty: "6. Siege Finale",
    theme: "dawn_fog",
    windBase: -24,
    windGust: 20,
    quiver: { agni: 8, shabda: 6, tri: 6 },
    shortDesc: "Clear the siege ring in heavy dawn mist to secure the escape toward Vishalgad.",
    miniHistory: "History (1660): Maratha pickets held off Siddi Jauhar's siege in mist during the Panhala breakout.",
    history:
      "During the daring breakout from Siddi Jauhar's siege at Panhala Fort, small bands of Maratha archers and swordsmen held back overwhelming pickets in swirling monsoon-dawn mist—buying precious hours on the road to Vishalgad.",
    tip: "Combine Shabda-Baan decoys, oil pots, and Tri-Baan volleys. Watch for matchlock laser-sight glints in the fog and crouch immediately when targeted!",
    objectivesText: [
      "Destroy the Siege Powder Depot & Supply Wagon",
      "Eliminate the Siege Pickets & Captain",
      "Stop the Alarm Runner before reinforcements arrive"
    ],
    groundY: 635,
    playerStart: { vantageIndex: 1, x: 150 },
    vantages: [
      {
        id: "fort-parapet",
        label: "High Watchtower Branch",
        x1: 55,
        x2: 260,
        y: 195,
        covers: [{ x1: 75, x2: 145 }, { x1: 195, x2: 245 }]
      },
      {
        id: "mist-ridge",
        label: "Misty Ridge Crest",
        x1: 100,
        x2: 365,
        y: 355,
        covers: [{ x1: 145, x2: 225 }]
      },
      {
        id: "gate-outcrop",
        label: "Sunken Gate Outcrop",
        x1: 270,
        x2: 475,
        y: 490,
        covers: [{ x1: 310, x2: 390 }]
      }
    ],
    traps: [
      { kind: "oilpot", x: 640, anchorY: 200, ropeLen: 90, radius: 95, dmg: 110 },
      { kind: "barrel", x: 790, y: 635, radius: 110, dmg: 140, objective: true },
      { kind: "boulder", x: 985, anchorY: 120, ropeLen: 100, radius: 30, dmg: 155 },
      { kind: "barrel", x: 1130, y: 635, radius: 105, dmg: 135 }
    ],
    torches: [
      { x: 615, y: 635, radius: 130, lit: true },
      { x: 935, y: 635, radius: 135, lit: true }
    ],
    carts: [
      { id: "cart-siege", x: 910, y: 635, hp: 165, maxHp: 165, label: "Siege Mortar Cart" }
    ],
    enemies: [
      { type: "torchbearer", x: 600, patrolMin: 520, patrolMax: 690, facing: -1 },
      { type: "bandookchi", x: 735, patrolMin: 660, patrolMax: 830, facing: -1 },
      { type: "sentry", x: 870, patrolMin: 790, patrolMax: 950, facing: -1, armored: true },
      { type: "bandookchi", x: 1015, patrolMin: 935, patrolMax: 1105, facing: -1 },
      { type: "commander", x: 1105, patrolMin: 1020, patrolMax: 1190, facing: -1 },
      { type: "runner", x: 1180, patrolMin: 1100, patrolMax: 1225, facing: -1 }
    ]
  }
];
