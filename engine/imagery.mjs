// A physical detail, its setting, an associated sound and a texture.
export const landscapes={
  Azhravan:[
    ['sun mirror','the roof of the bathhouse','pigeons under the tiles','warm brass'],
    ['blue lamp','the gallery of wind towers','the draught in the chimney','rose oil'],
    ['silver bowl','the pomegranate court','the splash of a stone','crushed petals'],
    ['silk knot','the saffron market','the shuttle on the loom','purple dust'],
    ['copper chain','the mouth of the qanat','water far underground','cold metal'],
    ['clay seal','the house of seven arches','a reed pen scratching','bitter ink']],
  'Suyun Reach':[
    ['paper boat','the petition steps','the river knocking at the stairs','wet paper'],
    ['ink brush','the magistrate’s pavilion','a bamboo blind rattling','lampblack'],
    ['lacquer comb','the silk house','a rain of cocoons','raw silk'],
    ['jade ring','the lock keeper’s hut','chains running through a wheel','river mud'],
    ['reed flute','the funeral ferry','the dip of an oar','soft reeds'],
    ['porcelain cup','the tea terraces','the hiss of the kettle','green tea']],
  Wychmere:[
    ['grave bell','the abbey porch','a rook in the belfry','green copper'],
    ['tallow candle','the vestry','a mouse behind the altar','soft wax'],
    ['wool comb','the shearing shed','sheep breathing in the dark','greasy wool'],
    ['white stone','the chalk pits','the snap of a spade','chalk dust'],
    ['pewter spoon','the hospice kitchen','a cough upstairs','burnt milk'],
    ['thorn cross','the burial ground','rain on the yew trees','red berries']],
  'Khordun Deeps':[
    ['iron wedge','the lift cage','the shriek of the brake','black grease'],
    ['tooth of a gear','the flooded foundry','the slap of the great wheel','rust'],
    ['copper mask','the casting floor','the hiss of the mould','fine sand'],
    ['brass weight','the ore scales','a hammer far below','bright filings'],
    ['rivet','the furnace bridge','the clatter of a chain','coal dust'],
    ['salt crystal','the deep chapel','a choir behind the rock','salt']],
  'Varkesh Marches':[
    ['bone whistle','the horse lines','a mare stamping','horsehair'],
    ['broken spur','the winter camp','the creak of saddle leather','frost'],
    ['banner pin','the tent of the wounded','the beat of a drum','red thread'],
    ['bowstring','the last watchtower','a hawk over the grass','sinew'],
    ['bronze buckle','the saddle maker’s yard','the scrape of a knife','sweat'],
    ['arrowhead','the field of stakes','wind through a helmet','dry grass']],
  Lethiriel:[
    ['grafting knife','the memory orchard','a branch rubbing against the roof','sticky sap'],
    ['moon harp','the hollow oak','a string breaking','silver wire'],
    ['milk tooth','the garden of names','a child whistling','white pollen'],
    ['silk cocoon','the moth nursery','wings at the shutters','soft dust'],
    ['seed pod','the root bridge','leaves turning in the wind','green moss'],
    ['thorn needle','the house in the branches','a woodpecker above the bed','pine resin']]
};

export const tokens={
  tithe:['grain sack','the sound of grain spilling','flour'],
  siege:['hinge','a fist on the gate','splintered oak'],
  bounty:['brass key','a crust breaking','bread crumbs'],
  truce:['white stone','a cart on the open road','road dust'],
  plague:['blue rag','a cough on the bridge','camphor'],
  flood:['cradle','the mill wheel turning','river silt'],
  bread:['heel of bread','a knife on the board','flour'],
  debt:['copper penny','a coin landing on its edge','green rust'],
  summer:['loose brick','knuckles on the other side','plaster'],
  burial:['coat button','earth against the lid','cold earth'],
  care:['little bell','a breath caught in the throat','hot linen'],
  wedding:['wax seal','a pair of sleeves brushing','wax'],
  birth:['linen cap','a small hungry cry','milk'],
  mourning:['spade','the thud of earth','wet clay'],
  wave:['fish scale','a beam cracking','brine'],
  raid:['charred oar','a gull screaming','tar'],
  accident:['boot','a board giving way','sawdust'],
  levy:['measuring cord','the collector clearing his throat','soot'],
  pardon:['torn page','the clerk tearing paper','ink'],
  curse:['rotten apple','fruit dropping in the grass','black pulp'],
  miracle:['well rope','the spring starting to sing','cold water'],
  fire:['bent nail','the roar of a roof collapsing','ash'],
  vigil:['wick','the whisper of the faithful','oil'],
  relief:['scrap of sailcloth','a cart at the door','salt'],
  hunger:['empty bowl','a broom on the mill floor','flour'],
  rebuild:['door','the tapping of a mallet','pine shavings']
};

// Each change supplies compatible continuations and a physical residue.
export const changes={
  pulse:['beat like a heart','held it against the ribs','counted the long gaps between beats','a second pulse','one beat too many'],
  distance:['moved a mile away with every step','marked the distance in stones','walked backwards until it came close','a road no wider than a hair','the smell of rain on a distant road'],
  summer:['filled with a whole afternoon in summer','leaned close enough to hear the insects','covered it against the cold','a little green heat','grass growing between the boards'],
  ink:['began to spell a name in wet letters','pressed a sleeve against the writing','read it from the wrong end','a backward signature','a black stain in the shape of a mouth'],
  hands:['grew a delicate set of fingers','offered it a hand','let it choose the way','a row of tiny nail marks','the warmth of a palm'],
  thread:['unravelled into a length of red thread','followed the thread on bare feet','tied the loose end to a tooth','a knot under the tongue','a line of red across the floor'],
  echo:['answered in a voice from childhood','knocked twice and waited','asked it to say the name again','the echo of two knocks','a word too small to hear'],
  tide:['rose and fell with a tide of its own','waited for the water to withdraw','held on through the next wave','a ring of salt','a wet line across the walls'],
  shadow:['cast a shadow that went on walking','hurried after the shadow','stood very still to fool it','a second shadow','a dark print on the floor'],
  mask:['had a living face on the underside','turned it gently towards the light','asked it to close its eyes','an eyelash','the imprint of a cheek'],
  ash:['burned down to a small grey likeness of a person','sheltered it from the wind','blew very gently on the ashes','a grey thumbprint','a spark in a fold of cloth'],
  gold:['broke into coins bearing different ages of the same face','put the youngest one aside','sorted them in order of age','a little change','a face worn smooth'],
  sky:['opened on a sky full of low stars','reached in up to the elbow','made a wish on the dimmest star','a scrap of blue','a star under the nail'],
  threshold:['opened like a door onto the room behind it','put an ear to the opening','looked through from the other side','a keyhole in the skin','a thin band of light'],
  double:['split into two identical halves, each as large as the whole','hid one half inside the other','tried to tell them apart','two identical shadows','a pair of matching scars'],
  winter:['grew a coat of frost from the inside','warmed it with a breath','scratched a little window in the ice','a drop of meltwater','a finger of ice'],
  hunger:['swallowed the light from the windows','fed it the last candle','tried to pry its jaws apart','a mouthful of darkness','a candle stub with teeth marks'],
  age:['aged a hundred years between two blinks','kept both eyes open until they stung','felt for the oldest part','the dust of a century','a deep crease'],
  gravity:['fell straight up into the rafters','climbed on a chair to reach it','waited underneath with a blanket','a dent in the ceiling','a handful of falling dust'],
  root:['put down roots through solid stone','followed the roots below the foundations','broke off a shoot to plant at home','a pale shoot','a curl of living wood'],
  hollow:['grew large enough to sleep inside','climbed in and shut the opening','called into the hollow','the smell of a slept-in bed','a warm hollow'],
  ordinary:['lay where it had been left','put it back in its usual place','wiped it clean with a cuff','a little dust','a faint mark']
};

export const conversations={
  loss:[['Did you wait long?','I kept losing count.','You could have gone home.','I did. This was home.'],
    ['You’ve come back.','Only for my things.','Which things?','I hoped you would know.']],
  debt:[['How much do I owe?','Hold out your hands.','Both of them?','What did you think it would cost?'],
    ['Take my share.','You said that yesterday.','Did you take it?','I was ashamed to.']],
  care:[['Are you warm enough?','Your hands are cold.','I asked about you.','I know.'],
    ['Should I wake you?','Let me sleep a little longer.','And if you miss it?','Tell me how it was.']],
  fear:[['Did you hear it too?','Keep your voice down.','Is it coming here?','It knows the way.'],
    ['Where are the others?','We came alone.','Then whose shoes are those?','Don’t look down.']],
  wonder:[['Is this yours?','It used to be.','Who has it now?','Turn it over.'],
    ['How did you get in?','You held the door.','When?','You were very small.']]
};

// Sensory links lead to objects that can inherit the last scene's physical residue.
export const echoes={
  pulse:['pendulum','a slow ticking','oiled wood'],
  distance:['milestone','a cart on loose gravel','chalk'],
  summer:['grass stem','the call of the crickets','pollen'],
  ink:['letter','a pen scratching through paper','lampblack'],
  hands:['glove','a fingernail tapping','kid leather'],
  thread:['needle','a seam tearing','silk'],
  echo:['speaking tube','a whisper from the wall','tin'],
  tide:['shell','water in a pipe','salt'],
  shadow:['lantern','a shutter banging','soot'],
  mask:['mirror','glass under a boot','silver'],
  ash:['coal','a hiss from the grate','soot'],
  gold:['purse','the chink of metal','tarnish'],
  sky:['feather','a rush of wings','down'],
  threshold:['latch','the bolt sliding back','splintered wood'],
  double:['second mirror','two voices in unison','wax'],
  winter:['icicle','ice breaking in a trough','meltwater'],
  hunger:['empty plate','a spoon on china','grease'],
  age:['hourglass','the trickle of sand','grit'],
  gravity:['tile','a sound above the ceiling','mortar'],
  root:['seed','an axe biting into wood','bark'],
  hollow:['pillow','someone turning in bed','goose down']
};
export const gestures={
  loss:['kept a place by the fire','held out a coat by its collar','listened for the step after the last step','slept on the narrow edge of the bed','left the door on the latch'],
  debt:['counted the spoons','looked for a smaller measure','tried to divide it evenly','weighed the last piece in one hand','gave up the better half'],
  care:['checked for a fever','warmed a cloth between both hands','smoothed the creases from the pillow','tasted the broth for salt','took the first watch'],
  fear:['tried the bolt','held still until the floor stopped creaking','hid the shoes behind the curtain','took a longer way home','listened at the crack'],
  wonder:['knelt down for a better look','held one eye shut','traced the outline with a finger','took a step closer','followed the sound']
};
export const exchanges={
  loss:[['Is it cold where you sleep?','Where do you think I sleep?','Under the stones.','I sleep in the room you shut up.','I sold that house.','Then you know why I’m here.'],
    ['I forgot your face.','You kept the wrong picture.','I only had the one.','Turn it over.']],
  debt:[['Whose name goes here?','Leave a space.','They’ll ask me why.','Tell them we paid.','With what?','Tell them to count the chairs.'],
    ['It won’t balance.','Put your thumb on it.','They’ll see.','They taught me.']],
  fear:[['There’s someone at the gate.','How many?','One.','Count the shadows.','I can’t.','Then leave it barred.'],
    ['Don’t light it.','I need to see.','So does he.']],
  care:[['Does that hurt?','A little.','You always say a little.','You always ask twice.'],
    ['I made enough for two.','Sit here then.','I have to go.','You can go when it’s cold.','And if it stays warm?','Then we eat slowly.']],
  wonder:[['Where does it end?','It used to end here.','Who moved it?','We did.','When?','Every time we came to look.'],
    ['Say it again.','I didn’t say anything.','I heard my name.','That was the house.']]
};

// Long accounts revisit the same obligation at different points in a journey.
export const threads={
  loss:[
    ['a coat left over a chair','the owner of the coat','an address sewn into the lining','a sleeve with the elbow worn through'],
    ['a bundle of letters tied up in a stocking','the person who wrote them','a postmark from next winter','a page in a familiar hand']],
  debt:[
    ['a ledger with a lock of hair between the pages','the last debtor','a line of figures in red','a receipt for a year of life'],
    ['a pair of uneven scales','the keeper of weights','a hidden drawer under the pan','a weight the size of a heart']],
  fear:[
    ['a pouch sealed in black wax','the witness','a list of missing people','a slip bearing the same name twice'],
    ['a key with a broken tooth','the jailer','a row of old locks','a door without a handle']],
  care:[
    ['a pot of broth wrapped in a blanket','the sick one','a trail of spilled soup','a warm spoon'],
    ['a roll of clean bandages','the last patient','a stain beneath the linen','a single strand of hair']],
  wonder:[
    ['a lantern full of bees','the beekeeper','a trail of honey','a queen with a human mouth'],
    ['a cage of woven rushes','the singer','a few yellow feathers','a whistle carved from a bone']]
};

export const passage=[
  ['a mason','was laying a second floor over the first','counted the flagstones twice','the grit between the teeth'],
  ['an old woman','was cutting a wedding dress into strips','held the scissors open','the cold of the blades'],
  ['a boy in a borrowed coat','was selling the names of streets','bought a name for a copper','a corner of the map'],
  ['two undertakers','were shaving in a common mirror','waited for the glass to clear','the sharp smell of soap'],
  ['a priest','was weighing handfuls of rain','offered an empty bowl','the little brass weights'],
  ['a woman with a red veil','was taking the hinges off the doors','held the last door upright','a handful of screws'],
  ['a blind horse','was walking a perfect circle','walked beside it for a while','the worn line in the grass'],
  ['three girls with wet hair','were combing sand out of a carpet','took a corner and shook it','the dust in the mouth'],
  ['a soldier in his socks','was mending a tear in the sky','passed him a needle','the holes left by the old stitches'],
  ['a butcher','was knocking on every wall','listened for the hollow place','the bruise on the knuckle'],
  ['a washerwoman','was wringing music out of a sheet','caught a few drops in a cup','a note hanging in the air'],
  ['two brothers','were digging up the milestones','followed the tracks of their cart','a number cut into the stone'],
  ['a man in a paper crown','was stamping passports with his thumb','gave him a blank page','a print of red ink'],
  ['four children','were skipping a rope made of smoke','tried to get across without touching it','the smell of singed hair'],
  ['a ferryman','was waiting for the ground to thaw','sat on the upturned boat','the sound of ice moving'],
  ['a choir of widows','was practising the sound of one voice','stood at the back and mouthed the words','a shiver in the jaw'],
  ['a gardener','was pruning roots on the underside of a tree','took a cutting for the road','the whiteness beneath the bark'],
  ['a pair of old men','were rolling a barrel uphill','put a shoulder to the wood','the creaking of the hoops'],
  ['a woman in a yellow shawl','was folding a room into a box','helped her with the corners','a splinter of wallpaper'],
  ['a surgeon','was drawing eyes on the backs of hands','held out a fist','a blink behind the fingers'],
  ['a pilgrim','was washing a stone in wine','drank what was left','the taste of iron'],
  ['a little dog','was dragging a bell by its ribbon','untied the knot','the bare patch under its chin'],
  ['an apprentice','was copying the same word down a staircase','bent low to read it','the curve of the last letter'],
  ['a guard','was speaking to an empty chair','stood behind it and answered','a scrape of wood on stone'],
  ['a baker','was searching a loaf for a wedding ring','broke the crust with both hands','steam against the face'],
  ['an old woman in boots','was carrying a gate on her back','opened it for her','the little click of the latch'],
  ['a flock of geese','was crossing a roof in single file','watched until the last one slipped','the beat of wings'],
  ['a carpenter','was measuring a coffin from the inside','held one end of the string','the length of a body'],
  ['a girl with a shaved head','was offering bowls of snow to passing strangers','accepted one with both hands','the raw ache of cold'],
  ['two men in mourning','were trading teeth for cloves','tasted one of the cloves','a sudden numbness'],
  ['a scribe','was numbering the leaves of a tree','took the first leaf to fall','the ink still wet on its stem'],
  ['a cobbler','was fitting shoes to a statue','helped lift the stone foot','a nail bent double'],
  ['a cook','was skimming faces off the soup','looked for a familiar one','the bitter taste of onions'],
  ['a porter','was making a bed on the stairs','tucked in the loose blanket','the soft depression in the pillow'],
  ['a girl with a kite','was trying to pull down the moon','gave the string a tug','the burn of the cord'],
  ['a shepherd','was leading a flock through a keyhole','waited to be the last one through','a tuft of wool'],
  ['a clerk','was keeping a tally of every breath','held still for as long as possible','the catch in the throat'],
  ['a musician','was threading a harp with hair','plucked the shortest string','a high note that would not die'],
  ['an old sailor','was bailing out a dry boat','made a seat out of the bucket','salt in the creases of the eyes'],
  ['a potter','was making cups around closed fists','broke one open with a stone','the soft clay inside']
];
