import { regions } from './regions.mjs';
// Each row pairs a family of goods with compatible jobs and a sensory trace.
// Work titles use singular goods, e.g. "saddle stitcher".
const rows = [
 ['music','lute flute drum harp horn lyre viol fiddle dulcimer pipe tambourine psaltery mandolin zither bell cymbal trumpet oboe cornet whistle','maker player polisher mender buyer seller instructor painter dealer collector appraiser performer apprentice','a faint ringing in both ears'],
 ['paper','parchment vellum paper papyrus ink pigment charcoal ochre indigo vermilion saffron chalk cinnabar dye wax gum lacquer glue soot graphite','seller buyer maker inspector broker merchant supplier grader packer dealer trader carrier appraiser','a thumbprint on everything I owned'],
 ['hide','saddle harness bridle belt purse satchel boot glove scabbard wineskin strap drumhead pouch sheath quiver sandal collar holster shield sling','cutter stitcher puncher dyer mender fitter burnisher stamper riveter maker trader appraiser pattern-maker','the sourness of wet hide'],
 ['loom','linen wool silk muslin gauze velvet brocade damask canvas hemp felt cotton flax satin lace tapestry carpet shawl blanket ribbon','dyer seller finisher inspector grader washer embroiderer bleacher printer trimmer broker packer measurer','blue dye in the beds of my nails'],
 ['iron','sword axe spearhead chisel sickle hinge buckle knife scythe adze cleaver saw file nail hammer hook chain horseshoe ploughshare blade','smith polisher grinder forger seller inspector mender temperer engraver maker finisher tester appraiser','a burn the size of a lentil'],
 ['clay','urn bowl pitcher jar cup tile lamp jug dish plate flask basin pot goblet amphora vase bead pipe idol bottle','potter painter glazer decorator mould-maker seller engraver modeller finisher packer trader appraiser inspector','fine dust between my teeth'],
 ['wood','chest table chair stool cabinet bench cradle cart wheel door shutter coffer frame rack loom spindle cup ladder beam yoke','carver joiner painter maker mender restorer seller polisher fitter inspector planer measurer decorator','a splinter I could feel with my tongue'],
 ['crop','barley oat rye wheat rice millet lentil bean pea chickpea sesame maize flaxseed fennel coriander cumin mustard poppy sorghum buckwheat','grower harvester sower merchant miller sorter sifter measurer buyer broker porter grader storekeeper','the itch of chaff inside my shirt'],
 ['grove','apple plum pear peach fig date olive almond walnut quince cherry orange lemon pomegranate apricot mulberry mango chestnut grape persimmon','grower picker grafter pruner merchant preserver packer sorter buyer carrier seller gardener broker','bees in the folds of my sleeves'],
 ['herb','thyme sage basil mint rosemary lavender nettle yarrow hyssop wormwood chamomile valerian rue tansy marjoram oregano sorrel vervain anise dill','gatherer seller grower dryer grinder merchant distiller gardener sorter packer buyer forager preserver','a bitterness that outlasted supper'],
 ['glass','mirror window goblet bead pendant lens bottle vial lamp prism pane cup decanter flask bangle bowl ornament lantern dish jar','maker polisher painter cutter seller grinder packer trader engraver finisher inspector appraiser decorator','a thousand little suns on the floor'],
 ['stone','marble granite alabaster slate limestone basalt sandstone quartz flint jade onyx soapstone porphyry chalk obsidian agate jasper malachite amber lapis','cutter carver seller grader polisher trader buyer worker appraiser inspector carrier broker sorter','white grit in my hair'],
 ['ornament','ring brooch crown pendant earring chain pin bracelet circlet amulet clasp diadem necklace bangle locket medallion torque anklet seal buckle','maker decorator engraver polisher mender designer appraiser seller broker buyer caster gilder finisher','a bright crescent worn into my thumb'],
 ['garment','cloak tunic gown apron coat shirt robe veil hood cap glove skirt sleeve scarf sash mantle stocking bonnet doublet collar','maker cutter mender stitcher dyer seller embroiderer trimmer fitter washer presser merchant decorator','a needle tucked behind my ear'],
 ['river','ferry barge raft galley skiff canoe cutter dinghy wherry coracle longboat punt dhow sloop junk cog fishing-boat riverboat sailboat lighter','builder pilot owner carpenter painter repairer carver guide hand attendant keeper loader cleaner','tar in the creases of my hands'],
 ['fish','cod eel carp trout salmon herring tuna mullet bream pike sardine perch mackerel sturgeon anchovy haddock sole catfish flounder bass','fisher seller smoker salter cleaner gutter packer buyer merchant porter dryer broker cook','a scale glued to my wrist'],
 ['stable','horse mule donkey ox pony camel elephant yak buffalo goat sheep alpaca llama reindeer musk-ox mare stallion ewe heifer bull','keeper breeder trader buyer handler groom herder attendant feeder seller judge appraiser tender','warm breath through a wooden rail'],
 ['book','prayer-book ledger charter chronicle psalm scroll map genealogy almanac testament bestiary poem manuscript hymn ballad fable atlas proclamation decree treaty','copyist illuminator scribe reader translator collector seller archivist painter broker editor conservator appraiser','black ink in the cracks of my lips'],
 ['kitchen','onion cabbage turnip radish carrot beet yam pepper garlic leek mushroom pumpkin parsnip squash cucumber tomato aubergine melon ginger spice','seller grower merchant porter cook buyer sorter pickler trader preserver gardener broker packer','a sharp smell on the chopping block'],
 ['shrine','temple sanctuary chapel shrine cloister abbey tomb crypt monastery hospice altar reliquary cemetery mausoleum oratory hermitage ossuary cathedral basilica burial-ground','keeper guard attendant sweeper warden gardener mason painter watchman custodian steward cleaner caretaker','a chalk circle around my feet'],
 ['street','market gate palace bridge tower harbour lighthouse courtyard warehouse granary mill bathhouse inn caravanserai mint treasury prison fortress dock cistern','guard keeper steward porter warden mason carpenter cleaner watchman clerk painter inspector attendant','a ring of keys against my hip'],
 ['light','wax tallow resin incense camphor myrrh frankincense balsam sandalwood cedar pine juniper copal ambergris pitch beeswax charcoal salt sulphur oil','merchant seller buyer grader broker refiner packer carrier inspector weigher trader supplier storekeeper','smoke in the lining of my coat'],
];

export const trades = rows.map(([field, goods, jobs, trace]) =>
  ({ field, goods: goods.split(' '), jobs: jobs.split(' '), trace }));

export const common = {
  'bell founder':'a ringing in my teeth', mason:'lime under my nails', dyer:'a blue band round each wrist',
  scribe:'a callus on my middle finger', healer:'the smell of bruised leaves', cooper:'a hoop of oak shavings round my feet',
  gravedigger:'clay on my knees', weaver:'a loose thread on my lip', carpenter:'a curl of pine in my hair',
  baker:'flour in my eyelashes', midwife:'a basin of pink water', shepherd:'burrs in my sleeves',
  ferryman:'a wet line across my boots', beekeeper:'a sting just under my eye', cobbler:'a little hammer on my lap',
  butcher:'a dark apron stiff with salt', potter:'a trace of red earth on my cheek', musician:'a blister on my thumb',
  blacksmith:'a hole burned through my shirt', messenger:'dust inside my mouth',
};

export function occupation(pick, place, allowRegionalCrafts=true) {
  const { fields: favored, culture } = place;
  if (allowRegionalCrafts && pick([true,true,false,false,false])) {
    const { crafts } = regions[culture];
    const trade = pick(Object.keys(crafts));
    return { trade, trace: crafts[trade] };
  }
  if (pick([true,false,false,false])) {
    const trade = pick(Object.keys(common));
    return { trade, trace: common[trade] };
  }
  const local = trades.filter(t => favored.includes(t.field));
  const group = pick(pick([true,false]) ? local : trades);
  return { trade: pick(group.goods) + ' ' + pick(group.jobs), trace: group.trace };
}

export function catalog() {
  return new Set(Object.keys(common).concat(Object.values(regions).flatMap(r => Object.keys(r.crafts)), trades.flatMap(({goods,jobs}) =>
    goods.flatMap(good => jobs.map(job => good + ' ' + job)))));
}
