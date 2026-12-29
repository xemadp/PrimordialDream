import { stream } from './world.mjs';
import { dateOf } from './calendar.mjs';
import { cap, article } from './english.mjs';

// A workshop can use local stock or a material obtained on an open road.
export const schools={
  Azhravan:['brass','cedar','lapis','indigo glaze','interlocking stars','the sun beneath a well'],
  'Suyun Reach':['bronze','bamboo','jade','black lacquer','a flight of cranes','the river in flood'],
  Wychmere:['silver','oak','garnet','niello','seven thorn arches','a rook with a human eye'],
  'Khordun Deeps':['iron','ashwood','amber','wire inlay','a chain of hammers','two mountains joined at the roots'],
  'Varkesh Marches':['steel','horn','agate','red enamel','a riderless mare','arrows bound in pairs'],
  Lethiriel:['copper','yew','moonstone','leaf gilding','a moth with folded wings','a tree growing upside down']
};

// Material class, sensory association and handling detail.
export const forms={
  sword:[0,'a blade leaving its sheath','a notch near the guard'],
  dagger:[0,'a knife on a whetstone','a hollow in the grip'],
  shield:[1,'a fist beating on wood','the knot of the arm strap'],
  helm:[0,'breath inside a helmet','a crooked row of rivets'],
  ring:[0,'a tap on the rim of a cup','a groove inside the band'],
  pendant:[2,'a chain slipping through fingers','a thread caught in the clasp'],
  key:[0,'a reluctant lock','a tooth worn flat'],
  mirror:[0,'a whisper behind the glass','a speck beneath the glass'],
  spoon:[1,'a spoon scraping a bowl','a little burn on the handle'],
  chalice:[0,'a drop falling into a cup','a dent in the lip'],
  icon:[1,'a chisel on wood','the grain beneath the paint'],
  horse:[1,'a wooden toy clattering on stone','two uneven wheels'],
  lute:[1,'a string humming by itself','a knot in the lowest string'],
  panel:[1,'a brush on a board','the raised edges of the paint'],
  book:[1,'a dry rustle of pages','a crease by the binding'],
  scroll:[1,'the crackle of a seal','a thumbprint in red wax']
};

const uses={
  sword:['execution sword','oath blade','sabre','longsword','duelling blade'],
  dagger:['skinning knife','dirk','stiletto','sacrificial knife','boot knife'],
  shield:['buckler','tower shield','kite shield','round shield'],
  helm:['war mask','burial helm','visored helm','crowned helm'],
  ring:['signet','mourning ring','vow ring','poison ring','betrothal ring'],
  pendant:['pilgrim badge','locket','protective charm','amulet','reliquary'],
  key:['gate key','strongbox key','prison key','shrine key','crypt key'],
  mirror:['scrying glass','hand mirror','votive mirror','polished disc'],
  spoon:['medicine spoon','tasting spoon','feast spoon','spice measure'],
  chalice:['libation cup','loving cup','goblet','poison cup'],
  icon:['household idol','votive figure','ancestor carving','shrine effigy'],
  horse:['toy charger','funeral horse','toy foal','processional horse'],
  lute:['pilgrim lute','court lute','bass lute','mourning lute'],
  panel:['altar panel','painted screen','portrait panel','votive painting'],
  book:['codex','bound volume','folio','chapbook'],
  scroll:['sealed roll','vellum scroll','prayer roll','illuminated scroll']
};
const genres=['diary','unsent letter','temple scripture','book of remedies','confession','prophecy','annals','lament','forbidden tract'];
function manuscript(w,p,at,pick){
  const town=w.towns[p.townId],faith=w.realms[town.realm].faith;
  const genre=pick(genres);
  const known=[...p.log,...p.heard].filter(e=>e.night<=at);
  const source=known.length?pick(known):null;
  const recollection=source?.detail??p.place.custom;
  const name=source?w.people[source.other].name:town.name;
  const god=faith.god;
  const openings={
    diary:'I returned to '+town.name+' in my sleep again.',
    'unsent letter':'Dear '+name+', I have folded this letter so often it is nearly in pieces.',
    'temple scripture':'Hear the testimony of '+p.name+', offered before '+god+'.',
    'book of remedies':'For the fever that comes with a repeated dream, the old women of '+town.name+' prescribe silence.',
    confession:'What I left out when the elders questioned me follows here.',
    prophecy:'When the lamps of '+town.name+' go out at noon, these things will come again.',
    annals:'Let this stand among the records of '+town.name+'. I set it down as I remember it.',
    lament:'For '+name+' I leave a space in the line.\nFor the night, a space in the door.',
    'forbidden tract':'The elders say that '+faith.dissent+'. I have my doubts.'
  };
  const last=pick(['If '+name+' remembers it differently, leave both accounts.',
    'I can no longer say which part I saw with my own eyes.','There is a stain here where I tried to wash away a name.',
    'I have written it twice now. The second account is shorter.','May '+god+' forgive what I have forgotten.']);
  return {genre,source:source?.record,date:dateOf(at),text:openings[genre]+'\n\n'+recollection+'\n\n'+last};
}

export function craft(w,maker,at,id,form,dream){
  const pick=stream(w.worldSeed,id,45107);
  const town=w.towns[maker.townId],region=w.realms[town.realm];
  const routes=town.routes.map(i=>w.roads[i]).filter(r=>r.mode==='trade');
  const road=routes.length&&town.stock>1&&pick([true,false,false])?pick(routes):null;
  const source=road?w.towns[road.a===town.id?road.b:road.a]:town;
  const school=schools[region.culture],supplies=schools[w.realms[source.realm].culture];
  const [slot,sound,detail]=forms[form];
  const writing=form==='book'||form==='scroll'?manuscript(w,maker,at,pick):null;
  const material=form==='scroll'?'vellum':supplies[slot];
  const grade=pick(maker.workshop||maker.mentor!==undefined?['fine','fine','masterwork']:town.stock<2?['rough','plain']:['plain','plain','fine','masterwork']);
  const gem=grade==='masterwork'?school[2]:null;
  const tradition=dream?'the '+dream.object:pick(school.slice(4));
  const ornament=stream(w.worldSeed,id,90213);
  const {word,wild}=town.signs;
  const seal=maker.emblem??town.signs.seal;
  const figure=dream?.figure;
  const subjectImage=figure?article(figure.shape)+' with '+figure.mark:dream?tradition:
    ornament([tradition,'the '+wild,'the '+seal,source.signs.animal+' tracks',town.event.image]);
  const border=ornament(['a wreath of','a spiral of','an arch of','a knot of','three rings of','a lattice of','a maze of','a border of'])+' '+
    ornament(['fish bones','hands','rushes','stars','ivy','thorns','eyes','wings','cranes','keys','teeth','petals','bees','scales','waves','feathers']);
  const motif=subjectImage+' '+ornament(['framed by','beneath','inside','entangled in','surrounded by'])+' '+border;
  const era=stream(w.worldSeed,town.id,57131+Math.floor(at/3600));
  const style=era(['fluted','twin','knotted','spiral','barbed','braided','stepped','beaded','ridged','reeded','scalloped','twisted']);
  const noun=ornament([form==='horse'?'toy horse':form==='panel'?'painted panel':form==='icon'?'carved idol':form,...uses[form]]);
  const epithet=pick(['the Last','the Silent','the Seven','the Sleeping','the Blind','the Hollow','the Ashen','the Wandering']);
  const subject=pick(epithet==='the Seven'?['Sisters','Wells','Gates','Hounds','Witnesses']:['Keeper','Moon','Bride','Dawn','Pilgrim','Orchard','Tower','King']);
  const title=cap(writing?.genre??noun);
  const oldName=stream(w.worldSeed,id,53875)([
    title+' of '+epithet+' '+subject,
    maker.name+'’s '+title,
    title+' of '+town.name,
    title+' of '+(dream?'the '+cap(dream.object):epithet+' '+subject)
  ]);
  const byname=ornament([word,source.signs.word,maker.name,town.name,region.ruler]);
  const name=figure?byname+' · '+title+' of the '+cap(figure.shape):ornament([oldName,
    title+' of the '+cap(seal),byname+' · '+title+' of '+epithet+' '+subject,
    byname+'’s '+cap(material)+' '+title,title+' of the '+cap(wild),title+' of '+byname+' · '+cap(border)]);
  const roll=pick(Array.from({length:100},(_,i)=>i));
  const power=roll<(maker.knowsMagic?10:4)?pick(['echo','binding','hunger']):null;
  const line=pick(['Remember me at the turning of the year','What is given must return','I have seen the other shore',
    'Let no hand close over mine','Keep one light for the road',maker.name+' of '+town.name,'For the eyes of '+region.faith.god]);
  const inscription=ornament([line,ornament(['Carry','Bury','Remember','Seek','Hide','Return','Guard'])+' the '+seal+
    ornament([' before winter',' when the bells fall silent',' beneath the threshold',' for '+byname,' at the gates of '+source.name,' until '+maker.name+' returns'])]);
  const object=material+' '+noun;
  const medium=form==='scroll'?'vellum':form==='book'?material+' boards':material;
  return {id,worldSeed:w.worldSeed,name,noun,form,material,grade,gem,motif,inscription,
    description:cap(article(noun))+' from '+town.name+', made with '+medium+'. '+'A '+style+' border surrounds the work. '+maker.name+' depicted '+motif+' in '+school[3]+'.',
    markRecord:motif.includes(seal)||inscription.includes(seal)||name.includes(cap(seal))?
      maker.emblemSource??town.markRecord:undefined,
    resource:source.id,culture:region.culture,maker:maker.personSeed,origin:town.id,created:at,
    token:[object,form==='icon'?'a chisel tapping':sound,material==='vellum'?'dry parchment':material+' dust'],detail:detail+' beside the '+style+' border',
    writing,dream,power,history:[],claims:[],sightings:[],wear:0,repairs:0,status:'held',town:town.id};
}

export function renown(item){
  const hands=new Set(item.history.map(h=>h.owner).filter(i=>i!==null)).size;
  const score=hands+item.claims.length+item.sightings.length+item.history.filter(h=>['burial','excavation','capture','offering'].includes(h.action)).length;
  return score>=10?'legendary':score>=5?'storied':score>=3?'notable':'ordinary';
}
