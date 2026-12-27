// The same measure can protect one household and ruin another.
export const turningPoints = {
  tithe: {
    fact:'The crown seized the winter grain', institution:'Crown Granary', trade:'grain weigher',
    custom:'We kept one ear of wheat above the door, beyond the reach of the scales.',
    image:'a black hand stamped on every sack',
    accounts:[
      ['betrayal','counted the sacks for the crown','I pressed the seal down even when I knew whose grain it was.'],
      ['famine','heard how the grain was taken','I tried to work out how many loaves they had carried off.'],
    ],
  },
  siege: {
    fact:'The outer gate fell after a winter siege', institution:'Watch of the Broken Gate', trade:'gate smith',
    custom:'The gate stays open one night a year for those we left outside.',
    image:'the hinge torn out of the west gate',
    accounts:[
      ['refusal','held the gate against the crowd','I knew one of the voices begging to come in.'],
      ['flight','learned who had been left outside','For years I kept a place at supper for someone who never came.'],
    ],
  },
  flood: {
    fact:'The mill dam burst in the night', institution:'Order of the Spillway', trade:'sluicewright',
    custom:'We floated candles in wooden shoes on the anniversary of the flood.',
    image:'a cradle caught in the mill wheel',
    accounts:[
      ['rescue','hauled survivors onto the mill roof','My hands bled where the rope ran through them.'],
      ['flood','heard the story of the broken dam','I slept with my boots tied to the bed.'],
    ],
  },
  truce: {
    fact:'The border tolls were lifted', institution:'House of Safe Conduct', trade:'road warden',
    custom:'We left the first mile of the road unswept to keep the footprints of the returning exiles.',
    image:'white stones piled on the border',
    accounts:[
      ['truce','stood watch during the exchange of prisoners','I saw the youngest guard crying into his sleeve.'],
      ['reunion','heard the road home had opened','I had forgotten how to greet someone I loved.'],
    ],
  },
  bounty: {
    fact:'The guilds opened their storehouses to everyone', institution:'Guild of Open Measures', trade:'public baker',
    custom:'On the feast day no one was allowed to eat alone.',
    image:'the brass key hanging from a loaf of bread',
    accounts:[
      ['harvest','gave out the first loaves','I passed the whole street its breakfast through a window.'],
      ['bread','heard about the free bread','I kept half of mine hidden, just in case.'],
    ],
  },
  plague: {
    fact:'The fever houses filled and the bridges were sealed', institution:'College of Fever Wardens', trade:'fever nurse',
    custom:'We tied a blue rag to the lintel when everyone in the house was well.',
    image:'a blue rag stirring on an empty house',
    accounts:[
      ['care','nursed the last patients','After the coughing stopped I went on boiling water.'],
      ['illness','learned the bridges had closed','I wondered which of us they meant to keep safe.'],
    ],
  },
};

export const landscapes = {
  Azhravan:['salt escarpment','saffron','grove','qanat chains','brass sun mirrors'],
  'Suyun Reach':['river delta','silk','loom','paddle mills','counterweighted floodgates'],
  Wychmere:['chalk downs','wool','crop','ox ploughs','wind-driven grain mills'],
  'Khordun Deeps':['iron mountains','steel','iron','water hammers','geared ore lifts'],
  'Varkesh Marches':['steppe','warhorses','stable','lamellar armour','torsion engines'],
  Lethiriel:['old forest','resin','herb','living grafts','enchanted root bridges'],
};

export const divineNames = ['Azhru','Veyra','Khordel','Ulden','Issara','Mourneth','Surn','Tavrek','Orru','Ilveth'];
export const mysteries = [
  ['the Last Door','hid the first dawn inside a locked room','carry a key under the tongue','no door should ever be locked'],
  ['the Scales','weighed the dead against their promises','leave a promise carved in lead','only debts freely forgiven have weight'],
  ['the Empty Nest','hatched the sun from a stone','sleep beside a warm stone','the shell itself is the true sun'],
  ['the Deep Well','drew the stars out of a well','lower a silver cup at dusk','stars are the eyes of the drowned'],
];
export const portents = [
  'A woman with a nest of keys for a face was counting us in the dark.',
  'A staircase of wet salt climbed out of the mouths of all the sleepers.',
  'Under every bed the same black orchard was coming into flower.',
];
export const beasts = ['griffin','troll','wyvern','basilisk','dragon','wight','manticore'];
export const markings = ['glass-winged','copper-eyed','bone-crested','lantern-bellied','ivory-beaked','mirror-scaled'];
export const species = ['mire hart','cairn moth','bell serpent','fen cat','veil rook','river hind'];
export const horrors = ['the Mouth Beneath the Mountain','the Sleeper in the Salt','the Choir of Unborn Kings'];

export const motives={
  tithe:[['break the seal','being recognised by the hungry'],['feed my family','the last sack being empty']],
  siege:[['open the gate this time','letting the soldiers in'],['find the missing','recognising a discarded coat']],
  flood:[['save one more life','being pulled under'],['reach high ground','waking to the sound of water']],
  truce:[['keep the peace','another winter of war'],['welcome them home','becoming strangers']],
  bounty:[['give some away','a barren year'],['share what remains','going hungry']],
  plague:[['sleep through the night','missing the last call'],['cross the bridge','bringing the fever home']],
};
export const aftermath={
  tithe:['debt','bread'],siege:['shelter','reunion'],flood:['care','debt'],
  plague:['vigil','care'],bounty:['festival','bread'],truce:['oath','reunion'],
};
