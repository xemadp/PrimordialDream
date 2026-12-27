import { names } from './names.mjs';

// Each tradition supplies motifs for ordinary work, household rites and waking magic.
export const regions = {
  Azhravan: {
    roots:'Zhar Khosh Nahr Zarv Shahv Miraz Vesh Nush Haft Kahr Dast Oshv Parz Tiraz Khorv Mehrak Shad Vard Sarv Azhar',
    ends:'abad gerd dar anshahr rud dasht kadeh varan zamin azar shahr kuh',
    majority:'human', fields:['loom','glass','grove','ornament'], room:'garden of wind towers',
    faith:'The Lamps of Vahr', creed:'Every soul owes the sun a little fire.',
    custom:'At the turning of the year we set seven mirrors beside the canal.',
    magic:'In our quarter a flame carried in blue glass could find a buried spring.',
    crafts:{'qanat surveyor':'a plumb line wet with spring water','rosewater distiller':'a copper still furred with petals','sunfire keeper':'blue glass hot against my ribs','star carpet weaver':'a knot for every star missing at dawn'},
  },
  'Suyun Reach': {
    roots:'Luo Xin Yao Rui Shen Yue Lan Wei Qiu Shou Ran Jing Bai Xiang Miao Zhen Yaojin Fei Zhi Yun',
    ends:'chuan qiao ling tai shan kou zhou jing gang yuan men ting',
    majority:'human', fields:['paper','loom','river','clay'], room:'lacquered bell pavilion',
    faith:'The Court of Returning Rain', creed:'Each river has a magistrate who keeps a record of the drowned.',
    custom:'We floated petitions downstream in little boats of folded paper.',
    magic:'The ink cranes on the shrine wall flew out at dusk to fetch the rain.',
    crafts:{'rain seal carver':'a jade chip caught under my nail','river lock keeper':'the groan of the sluice chains','spirit ink grinder':'a black thumbprint that kept changing shape','silk reel tender':'a wheel turning in a mist of steam'},
  },
  Wychmere: {
    roots:'Briar Thorn Wold Alder Wych Crow Wraith Dusk Flint Fell Barrow Bracken Ghost Hart Mist Red Hollow Fox Moss Cinder',
    ends:'fen ford wick mere hollow stead watch bury weald bridge hallow dale',
    majority:'human', fields:['book','shrine','grove','crop'], room:'abbey scriptorium',
    faith:'The Vigil of the Hollow Saint', creed:'The dead keep watch until the last bell of winter.',
    custom:'We left a loaf on the sill for the unburied.',
    magic:'A chapel bell cast with grave silver could ring a ghost out of a house.',
    crafts:{'relic illuminator':'a flake of gold leaf on my tongue','abbey miller':'flour in the cuffs of my habit','grave bell founder':'a ringing in my teeth','thorn warder':'a thorn growing through my glove'},
  },
  'Khordun Deeps': {
    roots:'Khar Durn Grom Thrak Vorn Dreg Kheld Skald Dorn Hruk Brum Thund Kraz Olt Grum Mord Hall Ulm Krag Zhur',
    ends:'drum gorn dur vek grim kon dum bar rak zam tor brunn',
    majority:'dwarf', fields:['iron','stone','glass','wood'], room:'gallery of waterwheels',
    faith:'The First Anvil', creed:'A well-made joint holds a fragment of the maker’s breath.',
    custom:'When a smith died we stopped the great wheel for one whole turn.',
    magic:'The runes under the furnace kept a coal alive beneath six feet of water.',
    crafts:{'gear cutter':'a brass tooth in my apron','sluicewright':'a row of iron gates trembling under the river','trip hammer smith':'the thud of the water hammer under my heels','rune annealer':'letters burning red in a bar of iron','chain pump keeper':'a chain rattling up from the flooded levels','counterweight mason':'a stone hanging by a single rope'},
  },
  'Varkesh Marches': {
    roots:'Krag Vark Draz Ulg Skarn Throk Kash Brak Gur Morg Kharv Rakh Urd Targ Ruz Ark Tharn Kurg Dorn Rosh',
    ends:'garh kar dur zug var tor vesh mak gol zag tar kesh',
    majority:'orc', fields:['iron','stable','hide','music'], room:'hall of captured banners',
    faith:'The Oath of Nine Spears', creed:'A broken oath adds a year to the siege of the dead.',
    custom:'Before a raid we braided the names of our prisoners into our reins.',
    magic:'The hide drums could summon the footfalls of a regiment lost a century ago.',
    crafts:{'siege winch turner':'a rope burn across my chest','oath drummer':'the skin of the drum beating back','warhorse farrier':'a horseshoe glowing on the anvil','banner mourner':'a mouth full of names I had to sing'},
  },
  Lethiriel: {
    roots:'Ael Fael Ethil Ilun Thyr Vael Nym Leth Serin Ith Elun Lys Veyr Sael Aer Nyth Cael Lior Oth Syl',
    ends:'lith vaen thir mire riel sil nael dor ith wen nor vel',
    majority:'elf', fields:['herb','music','grove','book'], room:'hall of living roots',
    faith:'The Orchard of Unspoken Names', creed:'The oldest trees remember the lives we never lived.',
    custom:'We hung our milk teeth from the branches on silver thread.',
    magic:'In the west grove a grafted branch could bear someone else’s memories.',
    crafts:{'memory grafter':'a bud whispering under my palm','moon harp stringer':'a silver wire cutting into my thumb','moth shepherd':'pale dust in the seams of my coat','root singer':'a note so low I felt it through my feet'},
  },
};

export const cultures = Object.keys(regions);
export const ancestries = ['human','dwarf','elf','orc'];
export function ancestry(pick,culture) {
  return pick([0,1,2,3]) ? regions[culture].majority : pick(ancestries);
}

export function homeland(pick) {
  const culture = pick(cultures);
  const { roots, ends, fields, room, custom, magic, faith, creed } = regions[culture];
  const root = pick(roots.split(' '));
  const suffix = pick(ends.split(' ').filter(e => !root.toLowerCase().endsWith(e)));
  const town = root + suffix;
  const size = pick(['village','market town','city','walled city','hamlet']);
  return { culture, town, size, room, custom, magic, faith, creed, fields: [...fields] };
}

export function localName(pick, culture, used) {
  const pool = names[culture];
  let name = pick(pool);
  if (used.has(name)) name = pick(pool.filter(n => !used.has(n)));
  used.add(name);
  return name;
}
