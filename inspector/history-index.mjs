// Archive views are immutable. Index only the collections a visitor opens.
const tables=new WeakMap();
export function related(rows,field,value){
  let fields=tables.get(rows);
  if(!fields)tables.set(rows,fields=new Map());
  let buckets=fields.get(field);
  if(!buckets){
    buckets=new Map();
    for(const row of rows){
      const key=row[field];
      if(key===undefined)continue;
      let group=buckets.get(key);
      if(!group)buckets.set(key,group=[]);
      group.push(row);
    }
    fields.set(field,buckets);
  }
  return buckets.get(value)??[];
}

// The chronicle is chronological. Two bounds avoid allocating a second
// index over every event when reading one year in a long-lived world.
export function yearEntries(rows,year){
  function start(target){
    let lo=0,hi=rows.length;
    while(lo<hi){
      const mid=(lo+hi)>>>1;
      if(rows[mid].year<target)lo=mid+1;
      else hi=mid;
    }
    return lo;
  }
  return rows.slice(start(year),start(year+1));
}
