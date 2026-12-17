// Marks are counted once per family, irrespective of the number of paths.
export function longSignals(shapes, max) {
  const signals = Array.from({length:max + 1}, () => new Map());
  for (const group of shapes.groups) {
    if (group.span < 8 || group.marks.size > Math.floor(max / 4)) continue;
    for (const [n, points] of group.marks) {
      const prev = signals[n].get(group.kind);
      if (!prev || group.marks.size < prev.marked ||
          (group.marks.size === prev.marked && group.span > prev.span)) {
        signals[n].set(group.kind, {
          kind:group.kind, span:group.span, marked:group.marks.size, points
        });
      }
    }
  }
  return signals.map(row => Array.from(row.values()));
}

const sorted = list => [...list].sort((a,b) => a-b);
const replace = (arr, out, incoming) => sorted(arr.map(n => n === out ? incoming : n));

// Rebuild the parent before saving the amended single. A protected number
// or a number retained by the final single can never be sacrificed.
function syncPool(plan, part, next) {
  const [, mid, pool, single] = plan.stages;
  const rank = part === 'main' ? plan.ranked : plan.rear;
  const gold = part === 'main' ? plan.gold : [];
  const previous = single[part];
  const before = pool[part];
  for (const n of next) {
    if (!mid[part].includes(n)) throw Error('补位超出精选池');
    if (pool[part].includes(n)) continue;
    const out = rank.filter(f => pool[part].includes(f.n) &&
      !gold.includes(f.n) && !next.includes(f.n)).at(-1);
    if (!out) throw Error('没有可替换的复式号码');
    pool[part] = replace(pool[part], out.n, n);
  }
  single[part] = next;
  plan.changes[part] = {previous, before};
}

function unusedRear(plan, taken) {
  const pool = plan.rear.slice(0, 4).map(f => f.n);
  const size = plan.stages[3].extra.length;
  for (const [i, n] of pool.entries()) {
    const options = size === 1 ? [[n]] : pool.slice(0,i).map(m => sorted([m,n]));
    for (const pair of options) if (!taken.has(pair.join(','))) return pair;
  }
  throw Error('无法生成独立的副区组合');
}

export function coordinate(plan, mode, seen, taken, signals) {
  plan.changes = {};
  const [, mid, pool, single] = plan.stages;
  if (taken.has(single.extra.join(','))) syncPool(plan, 'extra', unusedRear(plan, taken));
  taken.add(single.extra.join(','));
  const drop = plan.ranked.filter(f => single.main.includes(f.n) &&
    seen.has(f.n) && !plan.gold.includes(f.n)).at(-1);
  if (drop) {
    const allowed = mode === 'trend' ? mid.main : pool.main;
    const options = plan.ranked.filter(f => allowed.includes(f.n) &&
      !single.main.includes(f.n) && !seen.has(f.n));
    // Stable sort preserves the researcher's ranking for tied support.
    if (mode === 'trend') options.sort((a,b) => signals[b.n].length - signals[a.n].length);
    if (options.length) syncPool(plan, 'main', replace(single.main, drop.n, options[0].n));
  }
  single.main.forEach(n => seen.add(n));
}

// Same parent, seats and gold. Only the ranking rule varies.
export function auditChoice(plan, signals) {
  const data = [...plan.ranked].sort((a,b) => b.baseScore - a.baseScore || a.n - b.n);
  const graph = [...data].sort((a,b) => signals[b.n].length - signals[a.n].length);
  const compare = plan.stages.map((stage,i) => {
    const gold = i >= 2 ? plan.gold : [];
    const pick = rank => {
      const free = rank.filter(f => !gold.includes(f.n) &&
        (!i || plan.stages[i-1].main.includes(f.n)));
      return sorted([...gold, ...free.slice(0, stage.main.length - gold.length).map(f => f.n)]);
    };
    return {data:pick(data), graph:pick(graph)};
  });
  return {gold:plan.gold, changes:plan.changes, compare};
}
