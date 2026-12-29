import { regions } from './regions.mjs';

// Local syllables and recurring signs belong to a place, not to an individual roll.
export function word(draw,culture){
  const r=regions[culture];
  return draw(r.roots.split(' '))+draw(['i','a','u','o','en','ir','el',''])+draw(r.ends.split(' '));
}
export const hues=['salt','rust','pearl','ash','opal','jet','chalk','gold','amber','flint','wax','quartz','glass','honey','silver','jade','coal','blood','coral','ivory'];
export function heraldry(draw,culture){
  const pigment=draw(hues);
  const animal=draw(['hare','crane','fox','gull','ibis','viper','ox','stag','kite','lynx','newt','mole','bat','beetle','hound','heron','moth','eel','bear','owl']);
  const wild=pigment+'-'+draw(['eyed','veined','backed','crested','footed','tipped','streaked'])+' '+draw(['marsh','snow','cave','heath','reed','cliff','pine','shale','salt','river','thorn'])+' '+animal;
  const seal=draw(['broken','burning','twin','drowned','gilded','veiled','chained','split','thorned','fallen','blind','winged'])+' '+draw(['sun','spindle','arch','wheel','hand','tower','crown','thorn','spear','rose','sickle','lamp','star','eye','bell','gate']);
  return {wild,seal,animal,pigment,word:word(draw,culture)};
}

// Keep economies compatible with the land while varying the goods on its roads.
export const exportsByCulture={
  Azhravan:['rosewater','indigo','pistachio','silk carpet','cumin','sea salt'],
  'Suyun Reach':['rice','lacquer','mulberry paper','tea','porcelain','river pearl'],
  Wychmere:['tin','flax','cider','honey','barley','chalk'],
  'Khordun Deeps':['iron','coal','slate','silver','copper','brass'],
  'Varkesh Marches':['leather','felt','mare’s milk','horn','wool','tallow'],
  Lethiriel:['amber','pitch','yew','mushroom','juniper','beeswax']
};
