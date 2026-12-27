import { stream } from './world.mjs';
import { pressures } from './content.mjs';

export function associations(person, source, seed) {
  const pick = stream(person.worldSeed, seed, person.personSeed ^ 0x739ab);
  const form = pick(['impossible', 'recognition', 'return', 'return', 'single']);
  const links = [];
  const seen = new Set(person.memories.filter(m => m.source === source).map(m => m.detail));
  const feelings = event => person.relationships[event.tie].attitudes
    .find(a => a.source === event.id).feelings;
  let current = person.history[source];
  const limit = form === 'single' ? 0 : pick([1,1,1,2]);
  while (links.length < limit) {
    const candidates = [];
    for (const memory of person.memories) {
      if (seen.has(memory.detail)) continue;
      const next = person.history[memory.source];
      if (next.cause === current.id || current.cause === next.id)
        candidates.push({source:next.id, via:'consequence'});
      if (current.tie === next.tie)
        candidates.push({source:next.id, via:'person'});
      for (const feeling of feelings(current)) {
        if (feelings(next).includes(feeling)) candidates.push({source:next.id, via:feeling});
      }
    }
    if (!candidates.length) break;
    const link = pick(candidates);
    links.push(link);
    seen.add(person.memories.find(m => m.source === link.source).detail);
    current = person.history[link.source];
  }
  return {form, links, echoes:pressures[current.kind].slice(2)};
}
