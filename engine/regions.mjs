import { names } from './names.mjs';

// Invented customs, independent of the places where the given names were collected.
const regions = {
  Tides:['Brine Lorn Eel Rook Keld Gull Wren Salt North Dun','wick ness haven mouth ford bay reach cliff','river fish','net loft','We left a chair for the drowned.'],
  Fens:['Veen Daal IJs Hout Meer Riet Elzen Veld Baar Oos','dam drecht veld meer burg beek wold dijk','loom river','sluice house','Every newborn had a second name for the water.'],
  Embers:['Zora Vran Rad Bel Vel Dra Kral Dobr Mil Svit','grad ov ice ina ska nik ec any','iron glass','kiln yard','We buried the first coal of winter.'],
  Orchards:['Mont Val Belle Rose Aube Verne Font Lune Clair Roux','cour ville val fleur bois elle mont fort','grove book','press room','An apple was cut for every year of exile.'],
  Lagoons:['Ser Cala Ven Or Mar Bel Tre Cor Luc San','ano ena ella aria ino osa uta isca','glass ornament','mirror hall','On the last night of the year we turned every mirror to the wall.'],
  Passes:['Ak Sar Tor Kuz Ay Kar Gül Bel Kır Yaz','kale dere han kaya göl oba taş hisar','hide stable','caravan yard','We paid the mountain a little salt to let us pass.'],
  Wells:['Nur Mir Bek Zar Kum Oq Qor Tosh Yul Gul','kent boz qal’a soy tepa qum suv zor','loom stable','well court','My people kept the moon in a bowl of well water.'],
  Monsoon:['Nal Sur Kam Dev Mad An Van Rat Pad Til','apur nagar pur giri van garh pati mala','herb shrine','rain pavilion','We floated our debts away on folded leaves.'],
  Reeds:['Lam Hạ Tân Vân Bạch Hoa Minh Đông An Trúc','Hồ Sơn Khê Hải Lâm Phố Giang Bình Hà Châu','crop fish','reed shed','We tied a knot in the reed mat for each night away.'],
  Straits:['Batu Pula Rawa Tana Ulu Sari Luma Wana Kuta Tira','sari lama raya baru jaya rim suk aji','river kitchen','stilt house','Even the boats wore mourning cloth.'],
  Gold:['Kora Sene Bama Tano Nima Keta Salu Daro Yara Biri','ko ba da ma su la ne ri','ornament crop','assay house','A bride weighed her shadow against gold dust.'],
  Indigo:['Ile Aro Omi Ise Oke Eri Ayo Ola Udo Awa','de mi ko sa gbe run la ke','loom clay','dye yard','At dusk we hid our hands from the blue spirits.'],
  Grass:['Ama Ndu Luma Bhe Zala Mbu Khu Sila Moya Zwi','leni zini la mba lu ni nde tha','stable hide','cattle enclosure','The first milk went to the grass.'],
  Mirrors:['Sol Luna Sierra Monte Rio Vera Las Piedra Santa Alto','Clara Verde Sal Alta Luz Oro Roja Negra','stone kitchen','salt court','We spoke the names of the missing into a copper cup.'],
  Hearth:['Drav Zor Tir Bel Vuk Bor Cal Mir Dob Or','ica ava esti ovo ina is ara eni','wood light','charcoal shed','Each household lent its fire to the next.'],
  Pines:['Tal Saar Nor Lum Kuus Ravn Sil Val Aas Koiv','la vik dal berg mo holm niemi järvi','wood book','smokehouse','In winter we sang to the ice before stepping out.'],
};

export const cultures = Object.keys(regions);
export function homeland(pick) {
  const culture = pick(cultures);
  const [roots, ends, fields, room, custom] = regions[culture];
  const join = ['Reeds','Mirrors'].includes(culture) ? ' ' : '';
  const town = pick(roots.split(' ')) + join + pick(ends.split(' '));
  const size = pick(['village','market town','city','walled city','hamlet']);
  return { culture, town, size, room, custom, fields: fields.split(' ') };
}

export function localName(pick, culture, used) {
  const pool = names[culture];
  let name = pick(pool);
  if (used.has(name)) name = pick(pool.filter(n => !used.has(n)));
  used.add(name);
  return name;
}
