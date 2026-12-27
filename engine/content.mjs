export const families = ['mother','father','older sister','older brother','grandmother','grandfather','aunt','uncle','stepmother','stepfather','foster mother','foster father','older cousin','godmother','godfather','guardian'];
export const ties = ['neighbor','cousin','friend','rival','former lover','sister-in-law','brother-in-law','distant cousin','childhood friend','landlord','business partner','confidant','fellow apprentice','debtor','sworn sibling','companion','patron','healer','second cousin','foster sibling'];
export const mentors = ['teacher','tutor','first employer','instructor','guild master','schoolmaster'];
export const affinities = {
  dutiful: ['duty','guilt'], guarded: ['fear','shame'], proud: ['pride','shame'],
  tender: ['affection','grief'], restless: ['desire','longing'], devout: ['wonder','guilt'],
  jealous: ['envy','desire'], forgiving: ['relief','gratitude'], cautious: ['fear','doubt'],
  stubborn: ['resentment','pride'], sentimental: ['nostalgia','affection'], curious: ['wonder','doubt'],
  anxious: ['fear','dread'], patient: ['duty','hope'], generous: ['gratitude','pity'],
  suspicious: ['doubt','resentment'], impulsive: ['desire','regret'], ambitious: ['envy','pride'],
  bitter: ['resentment','anger'], solitary: ['loneliness','longing'], hopeful: ['hope','joy'],
  secretive: ['shame','dread'], loyal: ['duty','affection'], playful: ['joy','wonder'],
  superstitious: ['wonder','dread'], defiant: ['anger','pride'], gentle: ['pity','grief'],
  melancholy: ['nostalgia','grief'], timid: ['shame','fear'], practical: ['relief','duty'],
};
export const traits = Object.keys(affinities);

// A remembered detail is the dreamer's version of an event.
export const incidents = {
  summer: ['shared a childhood signal','On hot nights we knocked through the wall between our beds.','affection','longing'],
  vigil: ['kept a fever vigil','A cool spoon touched my lower lip every hour.','gratitude','fear'],
  rite: ['attended the feast of veiled names','We whispered our names into the same empty jar.','wonder','affection'],
  lesson: ['completed a first commission','Two hands closed over mine to steady them.','pride','gratitude'],
  rebuke: ['was corrected before the guild','I remember the laughter better than the mistake.','shame','resentment'],
  burial: ['buried a loved one','I folded the good coat over the feet before we filled the grave.','grief','relief'],
  flight: ['said goodbye during the winter levy','One mitten lay in the cart rut.','longing','fear'],
  refusal: ['refused shelter during a raid','I heard the knocking all night and kept the bolt drawn.','guilt','fear'],
  betrayal: ['gave a name to the tithe court','The clerk dried my mark with white sand.','shame','guilt'],
  debt: ['borrowed the rent','Each penny left a green ring in my palm.','gratitude','resentment'],
  care: ['took on night nursing','I began to hate the little bell by the bed.','duty','resentment'],
  bread: ['shared the last loaf','We each pretended to prefer the crust.','affection','fear'],
  pardon: ['made peace after a quarrel','We sat shoulder to shoulder on the cold step.','relief','affection'],
  festival: ['danced at the blind moon fair','There was yellow wax on both our sleeves.','joy','longing'],
  oath: ['promised to stay through winter','We tied our sleeves together with red thread.','duty','longing'],
  parting: ['ended an affair','The other half of the bed was still warm.','desire','shame'],
  invitation: ['received a private invitation','I wanted to be kissed and dreaded being seen.','desire','fear'],
};

// Desire, feared cost, compatible distortions.
export const pressures = {
  summer: ['keep our private language','growing apart','summer','echo'],
  vigil: ['be cared for again','becoming helpless','pulse','echo'],
  rite: ['be known by name','being forgotten','echo','ink'],
  lesson: ['earn approval','needing guidance forever','hands','echo'],
  rebuke: ['prove my skill','being laughed at again','hands','ink'],
  burial: ['hear the dead again','having to bury them twice','pulse','echo'],
  flight: ['follow the cart','leaving my home behind','distance','echo'],
  refusal: ['open the door this time','letting the soldiers in','distance','pulse'],
  betrayal: ['take back my testimony','being named in turn','ink','echo'],
  debt: ['repay the kindness','owing my whole life','hands','thread'],
  care: ['sleep through the night','missing the last call','pulse','echo'],
  bread: ['share what remains','going hungry','hands','summer'],
  pardon: ['trust again','another quarrel','thread','pulse'],
  festival: ['dance together again','the end of the feast','summer','thread'],
  oath: ['keep my word','never being free to leave','thread','distance'],
  parting: ['return to that bed','being turned away','distance','pulse'],
  invitation: ['accept the invitation','being seen together','thread','echo'],
};

// Stage, key, lived event, remembered fragment, conflicting feelings,
// wish, cost, compatible transformations.
export const additions = { child: [], youth: [], adult: [], love: [] };
const experiences = [
 ['child','observance','kept the old household rite','', 'wonder duty','keep our rites alive','forgetting the words','echo thread'],
 ['adult','spell','saw a spell worked for the first time','', 'wonder dread','learn the working','what the spell might cost','sky shadow'],
 ['child','kite','lost a kite','The string cut clean through the web of my thumb.','joy regret','feel the pull again','losing my grip','thread sky'],
 ['child','lost','got lost at market','Every coat was the right color from behind.','panic relief','be found','being left behind','distance shadow'],
 ['child','bath','learned to swim','I could still feel a hand beneath my ribs.','trust fear','float alone','sinking','tide hands'],
 ['child','orchard','stole fruit','There was a bruise the shape of my teeth in the pear.','joy shame','taste that pear','being caught','summer ink'],
 ['child','mask','hid under a festival mask','Even the dogs passed me by.','wonder loneliness','escape notice','losing my face','mask shadow'],
 ['child','scar','fell into the hearth','The scar shrank as my hand grew.','fear gratitude','heal completely','forgetting who saved me','hands pulse'],
 ['child','song','forgot a funeral song','All the mouths opened at once.','shame grief','find the lost verse','singing alone','echo sky'],
 ['youth','wage','earned my first coin','The silver tasted of vinegar.','pride hope','earn my own keep','having to beg','gold hands'],
 ['youth','fraud','passed off borrowed work as mine','The seal went on while the wax was still too hot.','guilt pride','keep the praise','being exposed','ink mask'],
 ['youth','burn','burned a month of work','Ash settled in the parting of my hair.','dread regret','begin again','making the same mistake','ash hands'],
 ['youth','exam','passed the winter trials','A little applause came from behind a curtain.','relief doubt','believe I deserved it','being tested again','echo mask'],
 ['youth','bargain','sold my work too cheaply','The buyer never took off his gloves.','anger doubt','name my price','being refused','gold hands'],
 ['love','secret','kept an affair secret','We left by different gates at dawn.','desire dread','walk openly together','being recognized','mask shadow'],
 ['love','envy','watched a lover marry','I untied my best shoes before the vows were over.','envy longing','interrupt the wedding','being pitied','thread echo'],
 ['love','letter','destroyed a love letter','I knew exactly where the mouth had touched the paper.','desire regret','read it once more','believing every word','ink ash'],
 ['love','window','waited all night for a lover','A candle guttered in the window across the lane.','hope loneliness','see that light again','another empty night','distance sky'],
 ['adult','inherit','disputed an inheritance','Someone had numbered the chairs in chalk.','envy grief','claim my share','selling the house','gold ink'],
 ['adult','flood','escaped a flood','The bedding floated out before the people did.','relief panic','go home','finding the water still rising','tide distance'],
 ['adult','desert','deserted the levy','My boots were buried under a thorn tree.','guilt relief','stay alive','being tracked','shadow distance'],
 ['adult','rescue','pulled someone from a well','I remember the rope smoking in my hands.','pride dread','save one more life','being pulled under','thread tide'],
 ['adult','fire','lost my home to fire','The plates were still stacked neatly in the ash.','grief anger','recover a single thing','having nothing left','ash shadow'],
 ['adult','shelter','hid a fugitive','A second breath came through the floorboards.','pity fear','protect a stranger','betraying the household','pulse shadow'],
 ['adult','pilgrim','turned back from a pilgrimage','I wore through the soles before we reached the first shrine.','doubt relief','believe again','wasting my life','distance sky'],
 ['adult','fast','broke a sacred fast','There was butter on my chin when the priest came in.','shame relief','eat in peace','divine punishment','mask gold'],
 ['adult','toll','paid a ransom','We weighed the silver against a lock of hair.','hope anger','bring someone home','being cheated','gold thread'],
 ['adult','ice','crossed a frozen lake','Something tapped at the ice from below.','wonder dread','look beneath the ice','being seen from below','tide pulse'],
 ['adult','witness','witnessed a hanging','The crowd went on eating nuts.','anger pity','cry out','joining the condemned','echo thread'],
 ['adult','famine','hid grain during a famine','I could hear mice feeding behind the wall.','guilt fear','feed my family','the neighbors finding out','gold echo'],
 ['adult','dance','led the spring procession','We wore bells on our ankles.','joy pride','lead them again','missing a step','sky echo'],
 ['adult','disown','cut a family tie','A knife went through the middle of the painted tree.','anger loneliness','live on my own terms','dying alone','ink thread'],
 ['adult','theft','was robbed on the road','They took even the pins from my hair.','anger shame','recover what was mine','being helpless again','hands shadow'],
 ['adult','wake','sat through a wake','We drank from the dead man’s good cups.','nostalgia grief','stay until morning','the silence after','pulse ash'],
 ['adult','harvest','brought in a record crop','The doors of the barn bulged like cheeks.','joy hope','give some away','a barren year','summer gold'],
 ['adult','reunion','met again after years apart','We both reached for the same chipped cup.','nostalgia joy','stay as we were','becoming strangers','summer mask'],
 ['adult','eclipse','watched the sun go dark','The chickens folded their heads under their wings.','wonder dread','see the hidden world','the light never returning','sky shadow'],
 ['adult','sign','invented an omen','People came from three valleys to touch the stain.','pride guilt','tell the truth','losing their faith','ink mask'],
 ['adult','truce','negotiated a truce','Each side sent a boy with a white stone.','hope doubt','keep the peace','another winter of war','thread ash'],
 ['adult','exile','was driven out of town','My key was still on its string around my neck.','longing anger','come home','being turned away again','distance thread'],
 ['adult','adopt','took in an orphan','A small wet shoe stood beside my own.','duty tenderness','make a safe home','failing a child','hands pulse'],
 ['adult','voyage','survived a shipwreck','The salt dried white in my eyebrows.','relief grief','reach the shore','leaving others in the water','tide sky'],
 ['adult','illness','recovered from a long fever','My rings slipped over my knuckles.','relief dread','feel strong again','another fever','pulse gold'],
 ['adult','decree','read a forbidden book','A moth had eaten the same word on every page.','wonder fear','know the missing word','being denounced','ink echo'],
 ['adult','choice','refused a position of honor','The ceremonial coat smelled of the previous wearer.','doubt relief','remain free','being overlooked forever','mask shadow'],
 ['adult','garden','planted a memorial garden','The first shoots came up in the shape of a mouth.','hope grief','keep a memory alive','what might grow','summer ash'],
 ['adult','trial','stood accused before the elders','The witness was facing the wall.','dread anger','clear my name','learning who spoke against me','mask ink'],
 ['adult','strike','refused to work without pay','We laid our tools down one at a time.','pride fear','be paid fairly','losing my livelihood','hands gold'],
];
for (const [stage,key,fact,detail,feelings,want,fear,changes] of experiences) {
  additions[stage].push(key);
  incidents[key] = [fact,detail,...feelings.split(' ')];
  pressures[key] = [want,fear,...changes.split(' ')];
}
