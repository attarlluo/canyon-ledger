const chinaDay = () => new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);

function validIsoDay(value) {
  if (typeof value !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

function httpsSource(value) {
  if (typeof value !== 'string' || !/^https:\/\/[^\s]+$/.test(value)) return false;
  try {
    const url = new URL(value);
    return Boolean(url.hostname && !url.username && !url.password);
  } catch {
    return false;
  }
}

function buildPublicCatalog(base, increment) {
  const text = value => typeof value === 'string' && !!value.trim();
  const fail = (id, reason) => { throw new Error('目录 ' + id + '：' + reason); };
  for (const key of ['additions', 'announcements', 'updates']) {
    if (!Array.isArray(increment?.[key])) fail(key, '应为数组');
  }

  const ids = new Set(base.catalog.map(skin => skin.id));
  const added = new Set();
  for (const skin of increment.additions) {
    const id = skin?.id;
    if (typeof id !== 'string' || !/^k-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || ids.has(id))
      fail(id, '皮肤 ID 无效或重复');
    if (!text(skin.name) || skin.source !== 'official' ||
        !Array.isArray(skin.aliases) || !skin.aliases.every(text))
      fail(id, '皮肤名称、别名或来源无效');
    ids.add(id);
    added.add(id);
  }

  const eventIds = new Set(base.events.map(event => event.id));
  const firstStart = new Map();
  for (const [list, confirmed] of [[increment.announcements, false], [increment.updates, true]]) {
    for (const event of list) {
      const id = event?.id;
      if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) ||
          id.startsWith('e-') || eventIds.has(id))
        fail(id, '活动 ID 无效、重复或占用本地活动前缀');
      if (!text(event.event) || !text(event.kind) || !text(event.channel) ||
          typeof event.price !== 'string' || !httpsSource(event.url) || !validIsoDay(event.announced) ||
          (event.book !== undefined && typeof event.book !== 'boolean'))
        fail(id, '活动说明、公告日期或 HTTPS 来源无效');
      if ((event.start !== null && !validIsoDay(event.start)) ||
          (event.end !== null && (!validIsoDay(event.end) || !event.start || event.end < event.start)) ||
          (event.previewYear !== undefined && !/^20\d\d$/.test(String(event.previewYear))) ||
          (event.start === null && event.previewYear === undefined))
        fail(id, '起止日期或前瞻年份无效');
      if (!Array.isArray(event.skins) || new Set(event.skins).size !== event.skins.length ||
          !event.skins.every(skin => ids.has(skin)))
        fail(id, '皮肤引用无效或重复');
      if (typeof event.verified !== 'boolean' ||
          (confirmed && (!event.verified || !event.start || !event.skins.length)))
        fail(id, '已核实活动需要定档与皮肤引用');
      eventIds.add(id);
      if (event.verified && event.start) {
        for (const skin of event.skins) {
          if (!firstStart.has(skin) || event.start < firstStart.get(skin)) firstStart.set(skin, event.start);
        }
      }
    }
  }
  return {
    dictionary: base.catalog.concat(increment.additions),
    firstStart,
    added,
    legacy: base.events,
    announcements: increment.announcements,
    updates: increment.updates,
  };
}

function catalogSkinAvailable(id, today, source = publicCatalog) {
  if (!source.added.has(id)) return true;
  const start = source.firstStart.get(id);
  return Boolean(start && start <= today);
}

function intersectsYear(event, year) {
  return event.start && event.start <= year + '-12-31' && (event.end ?? event.start) >= year + '-01-01';
}

function buildActivityIndex(book, year, today, source = publicCatalog) {
  const events = [];
  function add(event) {
    if (!intersectsYear(event, year) || event.start > today) return;
    const continuation = event.start < year + '-01-01';
    const displayDay = continuation ? year + '-01-01' : event.start;
    if (displayDay > today) return;
    events.push({...event, continuation, date: displayDay.slice(5).replace('-', '')});
  }
  // The frozen edition is grandfathered to preserve its original activity references.
  source.legacy.forEach(add);
  for (const event of [...source.announcements, ...source.updates, ...book.events]) {
    if (event.verified === true && event.skins.length && httpsSource(event.url)) add(event);
  }
  events.sort((a, b) => a.date.localeCompare(b.date));
  const byId = new Map();
  const bySkin = new Map();
  for (const event of events) {
    byId.set(event.id, event);
    for (const skin of event.skins) {
      if (!bySkin.has(skin)) bySkin.set(skin, []);
      bySkin.get(skin).push(event);
    }
  }
  return {events, byId, bySkin};
}

const publicCatalog = buildPublicCatalog(V12, catalogIncrement);
const dictionary = publicCatalog.dictionary;
