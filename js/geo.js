/* Geography Dash content: picture items, 20 worlds, circuit + free play. Node-requirable. */
(function (root) {
  const ITEMS = {
    land: { name: 'Land', say: 'Land', catch: 'Catch the land!', kind: 'pic' },
    water: { name: 'Water', say: 'Water', catch: 'Catch the water!', kind: 'pic' },
    island: { name: 'Island', say: 'Island', catch: 'Catch the island!', kind: 'pic' },
    peninsula: { name: 'Peninsula', say: 'Peninsula', catch: 'Catch the peninsula!', kind: 'pic' },
    michigan: { name: 'Michigan', say: 'Michigan', catch: 'Catch Michigan!', kind: 'shape' },
    florida: { name: 'Florida', say: 'Florida', catch: 'Catch Florida!', kind: 'shape' },
    usa: { name: 'United States', say: 'United States', catch: 'Catch the United States!', kind: 'shape' },
    canada: { name: 'Canada', say: 'Canada', catch: 'Catch Canada!', kind: 'shape' },
    mexico: { name: 'Mexico', say: 'Mexico', catch: 'Catch Mexico!', kind: 'shape' },
    lakes: { name: 'Great Lakes', say: 'Great Lakes', catch: 'Catch the Great Lakes!', kind: 'map' },
    superior: { name: 'Lake Superior', say: 'Lake Superior', catch: 'Catch Lake Superior!', kind: 'map' },
    michiganlake: { name: 'Lake Michigan', say: 'Lake Michigan', catch: 'Catch Lake Michigan!', kind: 'map' },
    huron: { name: 'Lake Huron', say: 'Lake Huron', catch: 'Catch Lake Huron!', kind: 'map' },
    erie: { name: 'Lake Erie', say: 'Lake Erie', catch: 'Catch Lake Erie!', kind: 'map' },
    ontario: { name: 'Lake Ontario', say: 'Lake Ontario', catch: 'Catch Lake Ontario!', kind: 'map' },
    mountain: { name: 'Mountain', say: 'Mountain', catch: 'Catch the mountain!', kind: 'pic' },
    hill: { name: 'Hill', say: 'Hill', catch: 'Catch the hill!', kind: 'pic' },
    valley: { name: 'Valley', say: 'Valley', catch: 'Catch the valley!', kind: 'pic' },
    plain: { name: 'Plain', say: 'Plain', catch: 'Catch the plain!', kind: 'pic' },
    river: { name: 'River', say: 'River', catch: 'Catch the river!', kind: 'pic' },
    lake: { name: 'Lake', say: 'Lake', catch: 'Catch the lake!', kind: 'pic' },
    ocean: { name: 'Ocean', say: 'Ocean', catch: 'Catch the ocean!', kind: 'pic' },
    waterfall: { name: 'Waterfall', say: 'Waterfall', catch: 'Catch the waterfall!', kind: 'pic' },
    pond: { name: 'Pond', say: 'Pond', catch: 'Catch the pond!', kind: 'pic' },
    bay: { name: 'Bay', say: 'Bay', catch: 'Catch the bay!', kind: 'pic' },
    map: { name: 'Map', say: 'Map', catch: 'Catch the map!', kind: 'pic' },
    globe: { name: 'Globe', say: 'Globe', catch: 'Catch the globe!', kind: 'pic' },
    compass: { name: 'Compass', say: 'Compass', catch: 'Catch the compass!', kind: 'pic' },
    mtn_symbol: { name: 'Mountain symbol', say: 'Mountain', catch: 'Catch the mountain!', kind: 'symbol' },
    water_symbol: { name: 'Water symbol', say: 'Water', catch: 'Catch the water!', kind: 'symbol' },
    tree_symbol: { name: 'Tree symbol', say: 'Tree', catch: 'Catch the tree!', kind: 'symbol' },
    road_symbol: { name: 'Road symbol', say: 'Road', catch: 'Catch the road!', kind: 'symbol' },
    city_symbol: { name: 'City symbol', say: 'City', catch: 'Catch the city!', kind: 'symbol' },
    north: { name: 'North', say: 'North', catch: 'Catch north!', kind: 'compass' },
    south: { name: 'South', say: 'South', catch: 'Catch south!', kind: 'compass' },
    east: { name: 'East', say: 'East', catch: 'Catch east!', kind: 'compass' },
    west: { name: 'West', say: 'West', catch: 'Catch west!', kind: 'compass' },
    namerica: { name: 'North America', say: 'North America', catch: 'Catch North America!', kind: 'continent' },
    samerica: { name: 'South America', say: 'South America', catch: 'Catch South America!', kind: 'continent' },
    europe: { name: 'Europe', say: 'Europe', catch: 'Catch Europe!', kind: 'continent' },
    africa: { name: 'Africa', say: 'Africa', catch: 'Catch Africa!', kind: 'continent' },
    asia: { name: 'Asia', say: 'Asia', catch: 'Catch Asia!', kind: 'continent' },
    australia: { name: 'Australia', say: 'Australia', catch: 'Catch Australia!', kind: 'continent' },
    antarctica: { name: 'Antarctica', say: 'Antarctica', catch: 'Catch Antarctica!', kind: 'continent' },
    pacific: { name: 'Pacific Ocean', say: 'Pacific Ocean', catch: 'Catch the Pacific Ocean!', kind: 'ocean' },
    atlantic: { name: 'Atlantic Ocean', say: 'Atlantic Ocean', catch: 'Catch the Atlantic Ocean!', kind: 'ocean' },
    indian: { name: 'Indian Ocean', say: 'Indian Ocean', catch: 'Catch the Indian Ocean!', kind: 'ocean' },
    southern: { name: 'Southern Ocean', say: 'Southern Ocean', catch: 'Catch the Southern Ocean!', kind: 'ocean' },
    arctic: { name: 'Arctic Ocean', say: 'Arctic Ocean', catch: 'Catch the Arctic Ocean!', kind: 'ocean' },
    flag_usa: { name: 'United States', say: 'United States', catch: 'Catch the United States flag!', kind: 'flag' },
    flag_canada: { name: 'Canada', say: 'Canada', catch: 'Catch the Canada flag!', kind: 'flag' },
    flag_mexico: { name: 'Mexico', say: 'Mexico', catch: 'Catch the Mexico flag!', kind: 'flag' },
    flag_uk: { name: 'United Kingdom', say: 'United Kingdom', catch: 'Catch the United Kingdom flag!', kind: 'flag' },
    flag_france: { name: 'France', say: 'France', catch: 'Catch the France flag!', kind: 'flag' },
    flag_japan: { name: 'Japan', say: 'Japan', catch: 'Catch the Japan flag!', kind: 'flag' },
    flag_brazil: { name: 'Brazil', say: 'Brazil', catch: 'Catch the Brazil flag!', kind: 'flag' },
    flag_australia: { name: 'Australia', say: 'Australia', catch: 'Catch the Australia flag!', kind: 'flag' },
    flag_italy: { name: 'Italy', say: 'Italy', catch: 'Catch the Italy flag!', kind: 'flag' },
    flag_germany: { name: 'Germany', say: 'Germany', catch: 'Catch the Germany flag!', kind: 'flag' },
    flag_spain: { name: 'Spain', say: 'Spain', catch: 'Catch the Spain flag!', kind: 'flag' },
    flag_india: { name: 'India', say: 'India', catch: 'Catch the India flag!', kind: 'flag' },
    flag_china: { name: 'China', say: 'China', catch: 'Catch the China flag!', kind: 'flag' },
    flag_egypt: { name: 'Egypt', say: 'Egypt', catch: 'Catch the Egypt flag!', kind: 'flag' },
    flag_ireland: { name: 'Ireland', say: 'Ireland', catch: 'Catch the Ireland flag!', kind: 'flag' },
    flag_greece: { name: 'Greece', say: 'Greece', catch: 'Catch the Greece flag!', kind: 'flag' },
    uk: { name: 'United Kingdom', say: 'United Kingdom', catch: 'Catch the United Kingdom!', kind: 'pic' },
    france: { name: 'France', say: 'France', catch: 'Catch France!', kind: 'pic' },
    japan: { name: 'Japan', say: 'Japan', catch: 'Catch Japan!', kind: 'pic' },
    brazil: { name: 'Brazil', say: 'Brazil', catch: 'Catch Brazil!', kind: 'pic' },
    italy: { name: 'Italy', say: 'Italy', catch: 'Catch Italy!', kind: 'pic' },
    germany: { name: 'Germany', say: 'Germany', catch: 'Catch Germany!', kind: 'pic' },
    spain: { name: 'Spain', say: 'Spain', catch: 'Catch Spain!', kind: 'pic' },
    india: { name: 'India', say: 'India', catch: 'Catch India!', kind: 'pic' },
    china: { name: 'China', say: 'China', catch: 'Catch China!', kind: 'pic' },
    egypt: { name: 'Egypt', say: 'Egypt', catch: 'Catch Egypt!', kind: 'pic' },
    ireland: { name: 'Ireland', say: 'Ireland', catch: 'Catch Ireland!', kind: 'pic' },
    greece: { name: 'Greece', say: 'Greece', catch: 'Catch Greece!', kind: 'pic' },
    liberty: { name: 'Statue of Liberty', say: 'Statue of Liberty', catch: 'Catch the Statue of Liberty!', kind: 'landmark' },
    eiffel: { name: 'Eiffel Tower', say: 'Eiffel Tower', catch: 'Catch the Eiffel Tower!', kind: 'landmark' },
    greatwall: { name: 'Great Wall', say: 'Great Wall', catch: 'Catch the Great Wall!', kind: 'landmark' },
    pyramids: { name: 'Pyramids', say: 'Pyramids', catch: 'Catch the pyramids!', kind: 'landmark' },
    bigben: { name: 'Big Ben', say: 'Big Ben', catch: 'Catch Big Ben!', kind: 'landmark' },
    opera: { name: 'Sydney Opera House', say: 'Sydney Opera House', catch: 'Catch the Sydney Opera House!', kind: 'landmark' },
    redeemer: { name: 'Christ the Redeemer', say: 'Christ the Redeemer', catch: 'Catch Christ the Redeemer!', kind: 'landmark' },
    taj: { name: 'Taj Mahal', say: 'Taj Mahal', catch: 'Catch the Taj Mahal!', kind: 'landmark' },
    colosseum: { name: 'Colosseum', say: 'Colosseum', catch: 'Catch the Colosseum!', kind: 'landmark' },
    rushmore: { name: 'Mount Rushmore', say: 'Mount Rushmore', catch: 'Catch Mount Rushmore!', kind: 'landmark' },
    goldengate: { name: 'Golden Gate Bridge', say: 'Golden Gate Bridge', catch: 'Catch the Golden Gate Bridge!', kind: 'landmark' },
    mackinac: { name: 'Mackinac Bridge', say: 'Mackinac Bridge', catch: 'Catch the Mackinac Bridge!', kind: 'landmark' },
    sleepingbear: { name: 'Sleeping Bear Dunes', say: 'Sleeping Bear Dunes', catch: 'Catch Sleeping Bear Dunes!', kind: 'landmark' },
    tahqua: { name: 'Tahquamenon Falls', say: 'Tahquamenon Falls', catch: 'Catch Tahquamenon Falls!', kind: 'landmark' }
  };

  const SAY = {
    mackinac: 'Mackinaw Bridge',
    huron: 'Lake Huron',
    tahqua: 'Tahquamenon Falls',
    eiffel: 'Eiffel Tower',
    redeemer: 'Christ the Redeemer',
    colosseum: 'Colosseum',
    rushmore: 'Mount Rushmore',
    goldengate: 'Golden Gate Bridge',
    sleepingbear: 'Sleeping Bear Dunes',
    opera: 'Sydney Opera House',
    liberty: 'Statue of Liberty',
    greatwall: 'Great Wall',
    bigben: 'Big Ben',
    taj: 'Taj Mahal',
    pyramids: 'Pyramids',
    michiganlake: 'Lake Michigan',
    namerica: 'North America',
    samerica: 'South America',
    antarctica: 'Antarctica',
    australia: 'Australia',
    pacific: 'Pacific Ocean',
    atlantic: 'Atlantic Ocean',
    indian: 'Indian Ocean',
    southern: 'Southern Ocean',
    arctic: 'Arctic Ocean',
    peninsula: 'Peninsula',
    usa: 'United States'
  };

  function item(id) { return ITEMS[id] || { name: id, say: id, catch: 'Catch it!', kind: 'pic' }; }
  function Q(ans, pool, extra) {
    const it = item(ans);
    return Object.assign({ ans, show: ans, pool: pool.slice(), prompt: it.catch, say: 'geo_' + ans }, extra || {});
  }
  function matchQ(show, ans, pool, prompt, say) {
    return { ans, show, pool: pool.slice(), prompt, say };
  }
  function pack(list) { return list; }
  function ten(rows, rounds) {
    const g = rows.slice();
    while (g.length < 10) g.push(rows[g.length % rows.length]);
    return g.slice(0, 10).map(items => ({ items, rounds: rounds || 6 }));
  }
  const LW = ['land', 'water'];
  const LWI = ['land', 'water', 'island'];
  const LWIP = ['land', 'water', 'island', 'peninsula'];
  const LANDF = ['mountain', 'hill', 'valley', 'plain'];
  const WATERF = ['river', 'lake', 'ocean', 'waterfall'];
  const LAKESF = ['lake', 'pond', 'island', 'bay'];
  const MAPG = ['map', 'globe', 'compass'];
  const SYMS = ['mtn_symbol', 'water_symbol', 'tree_symbol', 'road_symbol', 'city_symbol'];
  const DIRS = ['north', 'south', 'east', 'west'];
  const CONTS = ['namerica', 'samerica', 'europe', 'africa', 'asia', 'australia', 'antarctica'];
  const OCEANS = ['pacific', 'atlantic', 'indian', 'southern', 'arctic'];
  const GLAKES = ['superior', 'michiganlake', 'huron', 'erie', 'ontario'];
  const NA = ['usa', 'canada', 'mexico'];
  const FLAGS1 = ['flag_usa', 'flag_canada', 'flag_mexico', 'flag_uk', 'flag_france', 'flag_japan'];
  const FLAGS2 = ['flag_brazil', 'flag_australia', 'flag_italy', 'flag_germany', 'flag_spain', 'flag_india', 'flag_china', 'flag_egypt', 'flag_ireland', 'flag_greece'];
  const FLAGS = FLAGS1.concat(FLAGS2);
  const LANDMARKS = ['liberty', 'eiffel', 'greatwall', 'pyramids', 'bigben', 'opera', 'redeemer', 'taj', 'colosseum', 'rushmore', 'goldengate'];
  const MI = ['michigan', 'mackinac', 'sleepingbear', 'tahqua', 'lakes'];

  const GEOGRAPHY = [
    { id: 'g1', name: 'Land and Water Bay', mode: 'geo', theme: 'beach', title: 'Land and Water',
      levels: ten([
        pack([Q('land', LW), Q('water', LW)]),
        pack([Q('land', LW), Q('water', LW), Q('land', LW)]),
        pack([Q('land', LWI), Q('water', LWI), Q('island', LWI)]),
        pack([Q('island', LWI), Q('land', LWI), Q('water', LWI)]),
        pack([Q('peninsula', LWIP), Q('island', LWIP), Q('land', LWIP)]),
        pack([Q('water', LWIP), Q('peninsula', LWIP), Q('island', LWIP)]),
        pack([Q('land', LWIP), Q('water', LWIP), Q('island', LWIP), Q('peninsula', LWIP)]),
        pack([Q('island', LWIP), Q('peninsula', LWIP), Q('water', LWIP)]),
        pack([Q('peninsula', LWIP), Q('land', LWIP), Q('island', LWIP)]),
        pack([Q('land', LWIP), Q('water', LWIP), Q('island', LWIP), Q('peninsula', LWIP)])
      ], 6) },
    { id: 'g2', name: 'Michigan Mitten', mode: 'geo', theme: 'lakeshore', title: 'Michigan Shape',
      levels: ten([
        pack([Q('michigan', ['michigan', 'land']), Q('land', ['michigan', 'land'])]),
        pack([Q('michigan', ['michigan', 'island']), Q('island', ['michigan', 'island'])]),
        pack([Q('michigan', ['michigan', 'florida', 'land']), Q('florida', ['michigan', 'florida', 'land'])]),
        pack([Q('michigan', ['michigan', 'florida', 'island']), Q('florida', ['michigan', 'florida', 'island'])]),
        pack([Q('lakes', ['lakes', 'ocean', 'river']), Q('michigan', ['michigan', 'florida', 'island'])]),
        pack([Q('michigan', ['michigan', 'florida', 'canada']), Q('lakes', ['lakes', 'map', 'globe'])]),
        pack([Q('michigan', ['michigan', 'florida', 'usa']), Q('usa', ['usa', 'canada', 'mexico'])]),
        pack([Q('lakes', ['lakes', 'ocean', 'lake']), Q('michigan', ['michigan', 'florida', 'peninsula'])]),
        pack([Q('michigan', ['michigan', 'florida', 'canada', 'mexico']), Q('florida', ['michigan', 'florida', 'island'])]),
        pack([Q('michigan', ['michigan', 'florida', 'usa']), Q('lakes', ['lakes', 'ocean', 'globe']), Q('usa', NA)])
      ], 6) },
    { id: 'g3', name: 'Great Lakes Trail', mode: 'geo', theme: 'lakeshore', title: 'Five Great Lakes', obstacles: 1,
      levels: ten([
        pack([Q('superior', GLAKES), Q('michiganlake', GLAKES)]),
        pack([Q('huron', GLAKES), Q('erie', GLAKES)]),
        pack([Q('ontario', GLAKES), Q('superior', GLAKES)]),
        pack([Q('michiganlake', GLAKES), Q('huron', GLAKES), Q('erie', GLAKES)]),
        pack([Q('superior', GLAKES), Q('ontario', GLAKES), Q('michiganlake', GLAKES)]),
        pack([Q('erie', GLAKES), Q('huron', GLAKES), Q('ontario', GLAKES)]),
        pack([Q('superior', GLAKES), Q('michiganlake', GLAKES), Q('huron', GLAKES), Q('erie', GLAKES)]),
        pack([Q('ontario', GLAKES), Q('superior', GLAKES), Q('erie', GLAKES)]),
        pack([Q('michiganlake', GLAKES), Q('huron', GLAKES), Q('ontario', GLAKES)]),
        pack(GLAKES.map(id => Q(id, GLAKES)))
      ], 6) },
    { id: 'g4', name: 'Mountain Meadow', mode: 'geo', theme: 'mountain', title: 'Mountains Hills and Valleys',
      levels: ten([
        pack([Q('mountain', ['mountain', 'hill']), Q('hill', ['mountain', 'hill'])]),
        pack([Q('mountain', LANDF), Q('hill', LANDF)]),
        pack([Q('valley', LANDF), Q('plain', LANDF)]),
        pack([Q('mountain', LANDF), Q('valley', LANDF), Q('hill', LANDF)]),
        pack([Q('plain', LANDF), Q('mountain', LANDF), Q('valley', LANDF)]),
        pack([Q('hill', LANDF), Q('plain', LANDF), Q('mountain', LANDF)]),
        pack(LANDF.map(id => Q(id, LANDF))),
        pack([Q('valley', LANDF), Q('hill', LANDF), Q('plain', LANDF)]),
        pack([Q('mountain', LANDF), Q('plain', LANDF), Q('valley', LANDF)]),
        pack(LANDF.map(id => Q(id, LANDF)))
      ], 6) },
    { id: 'g5', name: 'River Run', mode: 'geo', theme: 'creek', title: 'Rivers Lakes and Oceans', obstacles: 1,
      levels: ten([
        pack([Q('river', ['river', 'lake']), Q('lake', ['river', 'lake'])]),
        pack([Q('ocean', ['river', 'lake', 'ocean']), Q('river', WATERF)]),
        pack([Q('waterfall', WATERF), Q('lake', WATERF)]),
        pack([Q('river', WATERF), Q('ocean', WATERF), Q('waterfall', WATERF)]),
        pack(WATERF.map(id => Q(id, WATERF))),
        pack([Q('lake', WATERF), Q('river', WATERF), Q('ocean', WATERF)]),
        pack([Q('waterfall', WATERF), Q('ocean', WATERF), Q('lake', WATERF)]),
        pack(WATERF.map(id => Q(id, WATERF))),
        pack([Q('river', WATERF), Q('waterfall', WATERF), Q('ocean', WATERF)]),
        pack(WATERF.map(id => Q(id, WATERF)))
      ], 6) },
    { id: 'g6', name: 'Lake Lagoon', mode: 'geo', theme: 'ocean', title: 'Lakes Ponds Islands and Bays', obstacles: 1,
      levels: ten([
        pack([Q('lake', ['lake', 'pond']), Q('pond', ['lake', 'pond'])]),
        pack([Q('island', LAKESF), Q('bay', LAKESF)]),
        pack([Q('lake', LAKESF), Q('pond', LAKESF), Q('island', LAKESF)]),
        pack(LAKESF.map(id => Q(id, LAKESF))),
        pack([Q('bay', LAKESF), Q('lake', LAKESF), Q('pond', LAKESF)]),
        pack([Q('island', LAKESF), Q('bay', LAKESF), Q('lake', LAKESF)]),
        pack(LAKESF.map(id => Q(id, LAKESF))),
        pack([Q('pond', LAKESF), Q('island', LAKESF), Q('bay', LAKESF)]),
        pack([Q('lake', LAKESF), Q('bay', LAKESF), Q('pond', LAKESF)]),
        pack(LAKESF.map(id => Q(id, LAKESF)))
      ], 6) },
    { id: 'g7', name: 'Map Maker', mode: 'geo', theme: 'library', title: 'Maps Globes and Symbols', obstacles: 1,
      levels: ten([
        pack([Q('map', ['map', 'globe']), Q('globe', ['map', 'globe'])]),
        pack([Q('map', MAPG), Q('globe', MAPG), Q('compass', MAPG)]),
        pack([Q('mtn_symbol', SYMS), Q('water_symbol', SYMS)]),
        pack([Q('tree_symbol', SYMS), Q('road_symbol', SYMS), Q('city_symbol', SYMS)]),
        pack(SYMS.map(id => Q(id, SYMS))),
        pack([Q('map', MAPG), Q('mtn_symbol', SYMS), Q('water_symbol', SYMS)]),
        pack([Q('globe', MAPG), Q('tree_symbol', SYMS), Q('city_symbol', SYMS)]),
        pack(SYMS.concat(['map', 'globe']).map(id => Q(id, SYMS.concat(['map', 'globe'])))),
        pack([Q('compass', MAPG), Q('map', MAPG), Q('road_symbol', SYMS)]),
        pack([Q('map', MAPG), Q('globe', MAPG)].concat(SYMS.map(id => Q(id, SYMS))))
      ], 6) },
    { id: 'g8', name: 'Compass Cove', mode: 'geo', theme: 'island', title: 'North South East West', obstacles: 1,
      levels: ten([
        pack([Q('north', ['north', 'south']), Q('south', ['north', 'south'])]),
        pack([Q('east', ['east', 'west']), Q('west', ['east', 'west'])]),
        pack([Q('north', DIRS), Q('east', DIRS)]),
        pack([Q('south', DIRS), Q('west', DIRS)]),
        pack(DIRS.map(id => Q(id, DIRS))),
        pack([matchQ('compass_n', 'north', DIRS, 'Catch north!', 'geo_north'), matchQ('compass_s', 'south', DIRS, 'Catch south!', 'geo_south')]),
        pack([matchQ('compass_e', 'east', DIRS, 'Catch east!', 'geo_east'), matchQ('compass_w', 'west', DIRS, 'Catch west!', 'geo_west')]),
        pack(DIRS.map(id => matchQ('compass_' + id[0], id, DIRS, item(id).catch, 'geo_' + id))),
        pack(DIRS.map(id => Q(id, DIRS))),
        pack(DIRS.map(id => matchQ('compass_' + id[0], id, DIRS, item(id).catch, 'geo_' + id)))
      ], 6) },
    { id: 'g9', name: 'Continent Quest', mode: 'geo', theme: 'galaxy', title: 'Seven Continents', obstacles: 1, bossLast: true,
      levels: ten([
        pack([Q('namerica', ['namerica', 'samerica']), Q('samerica', ['namerica', 'samerica'])]),
        pack([Q('africa', ['africa', 'europe', 'asia']), Q('europe', ['africa', 'europe', 'asia'])]),
        pack([Q('asia', CONTS), Q('australia', CONTS)]),
        pack([Q('antarctica', CONTS), Q('namerica', CONTS)]),
        pack([Q('samerica', CONTS), Q('africa', CONTS), Q('europe', CONTS)]),
        pack(CONTS.slice(0, 4).map(id => Q(id, CONTS))),
        pack(CONTS.slice(3).map(id => Q(id, CONTS))),
        pack(CONTS.map(id => Q(id, CONTS))),
        pack([Q('australia', CONTS), Q('antarctica', CONTS), Q('asia', CONTS), Q('namerica', CONTS)]),
        pack(CONTS.map(id => Q(id, CONTS)))
      ], 6) },
    { id: 'g10', name: 'Ocean Odyssey', mode: 'geo', theme: 'ocean', title: 'Five Oceans', obstacles: 1, bossLast: true,
      levels: ten([
        pack([Q('pacific', ['pacific', 'atlantic']), Q('atlantic', ['pacific', 'atlantic'])]),
        pack([Q('indian', OCEANS), Q('arctic', OCEANS)]),
        pack([Q('southern', OCEANS), Q('pacific', OCEANS)]),
        pack(OCEANS.map(id => Q(id, OCEANS))),
        pack([Q('atlantic', OCEANS), Q('indian', OCEANS), Q('southern', OCEANS)]),
        pack([Q('arctic', OCEANS), Q('pacific', OCEANS), Q('atlantic', OCEANS)]),
        pack(OCEANS.map(id => Q(id, OCEANS))),
        pack([Q('southern', OCEANS), Q('arctic', OCEANS), Q('indian', OCEANS)]),
        pack(OCEANS.map(id => Q(id, OCEANS))),
        pack(OCEANS.map(id => Q(id, OCEANS)))
      ], 6) },
    { id: 'g11', name: 'North America', mode: 'geo', theme: 'park', title: 'United States Canada Mexico', obstacles: 1, bossLast: true,
      levels: ten([
        pack([Q('usa', NA), Q('canada', NA)]),
        pack([Q('mexico', NA), Q('usa', NA)]),
        pack(NA.map(id => Q(id, NA))),
        pack([Q('flag_usa', ['flag_usa', 'flag_canada', 'flag_mexico']), Q('flag_canada', ['flag_usa', 'flag_canada', 'flag_mexico'])]),
        pack([Q('flag_mexico', ['flag_usa', 'flag_canada', 'flag_mexico']), Q('flag_usa', ['flag_usa', 'flag_canada', 'flag_mexico'])]),
        pack([matchQ('usa', 'flag_usa', ['flag_usa', 'flag_canada', 'flag_mexico'], 'Catch the United States flag!', 'geo_flag_usa'),
          matchQ('canada', 'flag_canada', ['flag_usa', 'flag_canada', 'flag_mexico'], 'Catch the Canada flag!', 'geo_flag_canada')]),
        pack([matchQ('mexico', 'flag_mexico', ['flag_usa', 'flag_canada', 'flag_mexico'], 'Catch the Mexico flag!', 'geo_flag_mexico'),
          matchQ('flag_usa', 'usa', NA, 'Catch the United States!', 'geo_usa')]),
        pack(NA.map(id => Q(id, NA)).concat([Q('flag_canada', ['flag_usa', 'flag_canada', 'flag_mexico'])])),
        pack([Q('canada', NA), Q('mexico', NA), Q('flag_usa', ['flag_usa', 'flag_canada', 'flag_mexico'])]),
        pack(NA.map(id => Q(id, NA)).concat(['flag_usa', 'flag_canada', 'flag_mexico'].map(id => Q(id, ['flag_usa', 'flag_canada', 'flag_mexico']))))
      ], 6) },
    { id: 'g12', name: 'Country Catch', mode: 'geo', theme: 'city', title: 'Well-Known Countries', obstacles: 1, bossLast: true,
      levels: ten([
        pack([Q('flag_usa', FLAGS1), Q('flag_japan', FLAGS1)]),
        pack([Q('flag_france', FLAGS1), Q('flag_uk', FLAGS1), Q('flag_canada', FLAGS1)]),
        pack(FLAGS1.map(id => Q(id, FLAGS1))),
        pack([Q('flag_brazil', FLAGS2), Q('flag_australia', FLAGS2), Q('flag_italy', FLAGS2)]),
        pack([Q('flag_china', FLAGS2), Q('flag_india', FLAGS2), Q('flag_egypt', FLAGS2)]),
        pack(FLAGS2.slice(0, 5).map(id => Q(id, FLAGS2))),
        pack(FLAGS2.slice(5).map(id => Q(id, FLAGS2))),
        pack(FLAGS.slice(0, 8).map(id => Q(id, FLAGS))),
        pack(FLAGS.slice(6).map(id => Q(id, FLAGS))),
        pack(FLAGS.map(id => Q(id, FLAGS)))
      ], 6) },
    { id: 'g13', name: 'Flag Parade', mode: 'geo', theme: 'playground', title: 'Flags of the World', obstacles: 1, bossLast: true,
      levels: ten([
        pack([Q('flag_italy', ['flag_italy', 'flag_ireland', 'flag_france']), Q('flag_ireland', ['flag_italy', 'flag_ireland', 'flag_france'])]),
        pack([Q('flag_germany', FLAGS), Q('flag_spain', FLAGS), Q('flag_greece', FLAGS)]),
        pack([matchQ('japan', 'flag_japan', FLAGS1, 'Catch the Japan flag!', 'geo_flag_japan'),
          matchQ('france', 'flag_france', FLAGS1, 'Catch the France flag!', 'geo_flag_france')]),
        pack([matchQ('brazil', 'flag_brazil', FLAGS, 'Catch the Brazil flag!', 'geo_flag_brazil'),
          matchQ('australia', 'flag_australia', FLAGS, 'Catch the Australia flag!', 'geo_flag_australia')]),
        pack(FLAGS1.map(id => Q(id, FLAGS))),
        pack(FLAGS2.map(id => Q(id, FLAGS))),
        pack([matchQ('italy', 'flag_italy', FLAGS, 'Catch the Italy flag!', 'geo_flag_italy'),
          matchQ('india', 'flag_india', FLAGS, 'Catch the India flag!', 'geo_flag_india'),
          matchQ('china', 'flag_china', FLAGS, 'Catch the China flag!', 'geo_flag_china')]),
        pack(FLAGS.map(id => Q(id, FLAGS))),
        pack([Q('flag_uk', FLAGS), Q('flag_greece', FLAGS), Q('flag_egypt', FLAGS), Q('flag_mexico', FLAGS)]),
        pack(FLAGS.map(id => Q(id, FLAGS)))
      ], 6) },
    { id: 'g14', name: 'Landmark Lane', mode: 'geo', theme: 'castle', title: 'Famous Landmarks', obstacles: 1, bossLast: true,
      levels: ten([
        pack([Q('liberty', LANDMARKS), Q('eiffel', LANDMARKS)]),
        pack([Q('pyramids', LANDMARKS), Q('greatwall', LANDMARKS)]),
        pack([Q('bigben', LANDMARKS), Q('opera', LANDMARKS), Q('taj', LANDMARKS)]),
        pack([Q('redeemer', LANDMARKS), Q('colosseum', LANDMARKS), Q('rushmore', LANDMARKS)]),
        pack([Q('goldengate', LANDMARKS), Q('liberty', LANDMARKS), Q('eiffel', LANDMARKS)]),
        pack(LANDMARKS.slice(0, 6).map(id => Q(id, LANDMARKS))),
        pack(LANDMARKS.slice(5).map(id => Q(id, LANDMARKS))),
        pack(LANDMARKS.map(id => Q(id, LANDMARKS))),
        pack([Q('taj', LANDMARKS), Q('opera', LANDMARKS), Q('pyramids', LANDMARKS), Q('greatwall', LANDMARKS)]),
        pack(LANDMARKS.map(id => Q(id, LANDMARKS)))
      ], 6) },
    { id: 'g15', name: 'Michigan Hometown', mode: 'geo', theme: 'lakeshore', title: 'Michigan Places', obstacles: 1, bossLast: true,
      levels: ten([
        pack([Q('mackinac', MI), Q('michigan', MI)]),
        pack([Q('sleepingbear', MI), Q('tahqua', MI)]),
        pack([Q('lakes', MI), Q('mackinac', MI), Q('superior', GLAKES)]),
        pack([Q('michiganlake', GLAKES), Q('huron', GLAKES), Q('michigan', ['michigan', 'florida', 'island'])]),
        pack(MI.map(id => Q(id, MI))),
        pack([Q('tahqua', MI), Q('sleepingbear', MI), Q('mackinac', MI)]),
        pack([Q('erie', GLAKES), Q('ontario', GLAKES), Q('lakes', ['lakes', 'ocean', 'river'])]),
        pack(MI.concat(['liberty', 'goldengate']).map(id => Q(id, MI.concat(['liberty', 'goldengate'])))),
        pack([Q('mackinac', MI), Q('michigan', MI), Q('superior', GLAKES), Q('michiganlake', GLAKES)]),
        pack(MI.map(id => Q(id, MI)))
      ], 6) },
    { id: 'g16', name: 'Where in the World', mode: 'geo', theme: 'city', title: 'Landmarks and Countries', obstacles: 1, bossLast: true,
      levels: ten([
        pack([matchQ('liberty', 'flag_usa', FLAGS1, 'Catch the United States flag!', 'geo_flag_usa'),
          matchQ('eiffel', 'flag_france', FLAGS1, 'Catch the France flag!', 'geo_flag_france')]),
        pack([matchQ('bigben', 'flag_uk', FLAGS1, 'Catch the United Kingdom flag!', 'geo_flag_uk'),
          matchQ('greatwall', 'flag_china', FLAGS, 'Catch the China flag!', 'geo_flag_china')]),
        pack([matchQ('pyramids', 'flag_egypt', FLAGS, 'Catch the Egypt flag!', 'geo_flag_egypt'),
          matchQ('taj', 'flag_india', FLAGS, 'Catch the India flag!', 'geo_flag_india')]),
        pack([matchQ('opera', 'flag_australia', FLAGS, 'Catch the Australia flag!', 'geo_flag_australia'),
          matchQ('redeemer', 'flag_brazil', FLAGS, 'Catch the Brazil flag!', 'geo_flag_brazil')]),
        pack([matchQ('colosseum', 'flag_italy', FLAGS, 'Catch the Italy flag!', 'geo_flag_italy'),
          matchQ('eiffel', 'flag_france', FLAGS, 'Catch the France flag!', 'geo_flag_france')]),
        pack([matchQ('rushmore', 'flag_usa', FLAGS, 'Catch the United States flag!', 'geo_flag_usa'),
          matchQ('goldengate', 'flag_usa', FLAGS, 'Catch the United States flag!', 'geo_flag_usa')]),
        pack([matchQ('flag_japan', 'japan', ['japan', 'france', 'italy', 'china'], 'Catch Japan!', 'geo_japan'),
          matchQ('flag_france', 'france', ['japan', 'france', 'italy', 'china'], 'Catch France!', 'geo_france')]),
        pack([matchQ('liberty', 'usa', NA.concat(['france']), 'Catch the United States!', 'geo_usa'),
          matchQ('mackinac', 'michigan', ['michigan', 'florida', 'usa'], 'Catch Michigan!', 'geo_michigan')]),
        pack([matchQ('pyramids', 'flag_egypt', FLAGS, 'Catch the Egypt flag!', 'geo_flag_egypt'),
          matchQ('opera', 'flag_australia', FLAGS, 'Catch the Australia flag!', 'geo_flag_australia'),
          matchQ('taj', 'flag_india', FLAGS, 'Catch the India flag!', 'geo_flag_india')]),
        pack([matchQ('eiffel', 'flag_france', FLAGS, 'Catch the France flag!', 'geo_flag_france'),
          matchQ('greatwall', 'flag_china', FLAGS, 'Catch the China flag!', 'geo_flag_china'),
          matchQ('colosseum', 'flag_italy', FLAGS, 'Catch the Italy flag!', 'geo_flag_italy'),
          matchQ('liberty', 'flag_usa', FLAGS, 'Catch the United States flag!', 'geo_flag_usa')])
      ], 6) },
    { id: 'g17', name: 'Globe Spinner', mode: 'geo', theme: 'galaxy', title: 'Continents and Oceans', obstacles: 2, speed: 1.06, bossLast: true,
      levels: ten([
        pack([Q('namerica', CONTS), Q('pacific', OCEANS)]),
        pack([Q('africa', CONTS), Q('atlantic', OCEANS), Q('indian', OCEANS)]),
        pack([Q('asia', CONTS), Q('europe', CONTS), Q('arctic', OCEANS)]),
        pack([Q('australia', CONTS), Q('southern', OCEANS), Q('antarctica', CONTS)]),
        pack(CONTS.slice(0, 4).map(id => Q(id, CONTS)).concat(OCEANS.slice(0, 2).map(id => Q(id, OCEANS)))),
        pack(OCEANS.map(id => Q(id, OCEANS))),
        pack(CONTS.map(id => Q(id, CONTS))),
        pack([Q('samerica', CONTS), Q('pacific', OCEANS), Q('africa', CONTS), Q('atlantic', OCEANS)]),
        pack(CONTS.concat(OCEANS).filter((_, i) => i % 2 === 0).map(id => Q(id, CONTS.includes(id) ? CONTS : OCEANS))),
        pack(CONTS.map(id => Q(id, CONTS)).concat(OCEANS.map(id => Q(id, OCEANS))))
      ], 6) },
    { id: 'g18', name: 'Flag and Country', mode: 'geo', theme: 'city', title: 'Match Flags to Countries', obstacles: 1, speed: 1.05, bossLast: true,
      levels: ten([
        pack([matchQ('flag_usa', 'usa', NA, 'Catch the United States!', 'geo_usa'),
          matchQ('flag_canada', 'canada', NA, 'Catch Canada!', 'geo_canada')]),
        pack([matchQ('flag_japan', 'japan', ['japan', 'china', 'india', 'australia'], 'Catch Japan!', 'geo_japan'),
          matchQ('flag_france', 'france', ['france', 'italy', 'spain', 'germany'], 'Catch France!', 'geo_france')]),
        pack([matchQ('usa', 'flag_usa', FLAGS, 'Catch the United States flag!', 'geo_flag_usa'),
          matchQ('japan', 'flag_japan', FLAGS, 'Catch the Japan flag!', 'geo_flag_japan')]),
        pack([matchQ('brazil', 'flag_brazil', FLAGS, 'Catch the Brazil flag!', 'geo_flag_brazil'),
          matchQ('egypt', 'flag_egypt', FLAGS, 'Catch the Egypt flag!', 'geo_flag_egypt'),
          matchQ('india', 'flag_india', FLAGS, 'Catch the India flag!', 'geo_flag_india')]),
        pack([
          matchQ('flag_usa', 'usa', ['usa', 'canada', 'mexico', 'uk', 'france', 'japan'], 'Catch the United States!', 'geo_usa'),
          matchQ('flag_canada', 'canada', ['usa', 'canada', 'mexico', 'uk', 'france', 'japan'], 'Catch Canada!', 'geo_canada'),
          matchQ('flag_mexico', 'mexico', ['usa', 'canada', 'mexico', 'uk', 'france', 'japan'], 'Catch Mexico!', 'geo_mexico'),
          matchQ('flag_uk', 'uk', ['usa', 'canada', 'mexico', 'uk', 'france', 'japan'], 'Catch the United Kingdom!', 'geo_uk'),
          matchQ('flag_france', 'france', ['usa', 'canada', 'mexico', 'uk', 'france', 'japan'], 'Catch France!', 'geo_france'),
          matchQ('flag_japan', 'japan', ['usa', 'canada', 'mexico', 'uk', 'france', 'japan'], 'Catch Japan!', 'geo_japan')
        ]),
        pack([Q('flag_germany', FLAGS), Q('flag_spain', FLAGS), Q('flag_greece', FLAGS), Q('flag_ireland', FLAGS)]),
        pack([matchQ('italy', 'flag_italy', FLAGS, 'Catch the Italy flag!', 'geo_flag_italy'),
          matchQ('china', 'flag_china', FLAGS, 'Catch the China flag!', 'geo_flag_china'),
          matchQ('australia', 'flag_australia', FLAGS, 'Catch the Australia flag!', 'geo_flag_australia')]),
        pack(FLAGS.map(id => Q(id, FLAGS))),
        pack([matchQ('flag_uk', 'uk', ['uk', 'france', 'ireland', 'greece'], 'Catch the United Kingdom!', 'geo_uk'),
          matchQ('flag_mexico', 'mexico', NA, 'Catch Mexico!', 'geo_mexico'),
          matchQ('flag_canada', 'canada', NA, 'Catch Canada!', 'geo_canada')]),
        pack(FLAGS.map(id => Q(id, FLAGS)))
      ], 6) },
    { id: 'g19', name: 'Landmark Mix', mode: 'geo', theme: 'castle', title: 'Landmarks Flags and Maps', obstacles: 2, speed: 1.06, bossLast: true,
      levels: ten([
        pack([Q('liberty', LANDMARKS), Q('flag_usa', FLAGS), Q('namerica', CONTS)]),
        pack([Q('eiffel', LANDMARKS), Q('flag_france', FLAGS), Q('europe', CONTS)]),
        pack([Q('pyramids', LANDMARKS), Q('africa', CONTS), Q('flag_egypt', FLAGS)]),
        pack([Q('greatwall', LANDMARKS), Q('asia', CONTS), Q('flag_china', FLAGS)]),
        pack([Q('opera', LANDMARKS), Q('australia', CONTS.concat(['australia'])), Q('flag_australia', FLAGS)]),
        pack([Q('mackinac', MI), Q('michigan', MI), Q('lakes', MI)]),
        pack([Q('map', MAPG), Q('globe', MAPG), Q('north', DIRS), Q('compass', MAPG)]),
        pack(LANDMARKS.slice(0, 5).map(id => Q(id, LANDMARKS)).concat(FLAGS1.map(id => Q(id, FLAGS)))),
        pack([Q('taj', LANDMARKS), Q('redeemer', LANDMARKS), Q('colosseum', LANDMARKS), Q('pacific', OCEANS)]),
        pack(LANDMARKS.map(id => Q(id, LANDMARKS)))
      ], 6) },
    { id: 'g20', name: 'Geography Summit', mode: 'geo', theme: 'mountain', title: 'Geography Mix', obstacles: 2, speed: 1.08, bossLast: true,
      levels: ten([
        pack([Q('land', LWIP), Q('mountain', LANDF), Q('river', WATERF)]),
        pack([Q('michigan', ['michigan', 'florida', 'usa']), Q('superior', GLAKES), Q('lakes', MI)]),
        pack([Q('north', DIRS), Q('map', MAPG), Q('globe', MAPG)]),
        pack(CONTS.slice(0, 4).map(id => Q(id, CONTS))),
        pack(OCEANS.map(id => Q(id, OCEANS))),
        pack(NA.map(id => Q(id, NA)).concat([Q('flag_usa', FLAGS)])),
        pack(FLAGS1.map(id => Q(id, FLAGS))),
        pack(LANDMARKS.slice(0, 6).map(id => Q(id, LANDMARKS))),
        pack([Q('mackinac', MI), Q('eiffel', LANDMARKS), Q('antarctica', CONTS), Q('arctic', OCEANS)]),
        pack([Q('michigan', MI), Q('namerica', CONTS), Q('flag_japan', FLAGS), Q('liberty', LANDMARKS), Q('pacific', OCEANS)])
      ], 6) }
  ];

  const ENDLESS = [
    { id: 'gE', name: 'Star Geography Circuit', mode: 'geo', theme: 'galaxy', title: 'Replayable Geography Mix', endless: true, side: 'geography', obstacles: 1, speed: 1.08,
      levels: GEOGRAPHY[19].levels.map(lv => ({ items: lv.items, rounds: 6 })) }
  ];
  const FREEPLAY = [
    { id: 'gF', name: 'Map Nap', mode: 'geo', theme: 'lakeshore', title: 'Free Play Geography', freeplay: true, side: 'geography', obstacles: 0, speed: 0.82,
      levels: GEOGRAPHY[0].levels.map(lv => ({ items: lv.items, rounds: 4 })) }
  ];

  const FACTS = {
    land: 'Land is the ground!', water: 'Water is wet!', island: 'Water is all around!', peninsula: 'Land with water on three sides!',
    michigan: 'Michigan looks like a mitten!', florida: 'Florida looks like a thumb!', usa: 'We live in the United States!',
    canada: 'Canada is north of us!', mexico: 'Mexico is south of us!', lakes: 'Michigan touches four Great Lakes!',
    superior: 'Superior is the biggest Great Lake!', michiganlake: 'Lake Michigan is all in the USA!',
    huron: 'Lake Huron has a mitten shape!', erie: 'Lake Erie is the shallowest!', ontario: 'Lake Ontario is the smallest!',
    mountain: 'A mountain is very tall!', hill: 'A hill is lower than a mountain!', valley: 'A valley sits between hills!',
    plain: 'A plain is wide and flat!', river: 'A river flows to a lake or ocean!', lake: 'A lake has land all around!',
    ocean: 'An ocean is huge and salty!', waterfall: 'Water falls down a cliff!', pond: 'A pond is a small lake!',
    bay: 'A bay is water with land around it!', map: 'A map is a picture of a place!', globe: 'A globe is a round map!',
    compass: 'A compass shows directions!', mtn_symbol: 'This map mark means mountain!', water_symbol: 'This map mark means water!',
    tree_symbol: 'This map mark means trees!', road_symbol: 'This map mark means a road!', city_symbol: 'This map mark means a city!',
    north: 'North is up on most maps!', south: 'South is down on most maps!', east: 'East is right on most maps!', west: 'West is left on most maps!',
    namerica: 'We live in North America!', samerica: 'South America is south of us!', europe: 'Europe is across the Atlantic!',
    africa: 'Africa is a big continent!', asia: 'Asia is the biggest continent!', australia: 'Australia is also a country!',
    antarctica: 'Antarctica is icy and at the bottom!', pacific: 'The Pacific is the biggest ocean!',
    atlantic: 'The Atlantic is east of America!', indian: 'The Indian Ocean is south of Asia!',
    southern: 'The Southern Ocean circles Antarctica!', arctic: 'The Arctic Ocean is at the top!',
    flag_usa: 'The USA flag has stars and stripes!', flag_canada: 'Canada has a maple leaf!', flag_mexico: 'Mexico is green, white, and red!',
    flag_uk: 'The UK flag is called the Union Jack!', flag_france: 'France is blue, white, and red!', flag_japan: 'Japan has a red circle!',
    flag_brazil: 'Brazil is green with a yellow diamond!', flag_australia: 'Australia has the Southern Cross!',
    flag_italy: 'Italy is green, white, and red!', flag_germany: 'Germany is black, red, and gold!', flag_spain: 'Spain is red and yellow!',
    flag_india: 'India has a blue wheel!', flag_china: 'China is red with yellow stars!', flag_egypt: 'Egypt is red, white, and black!',
    flag_ireland: 'Ireland is green, white, and orange!', flag_greece: 'Greece is blue and white!',
    uk: 'Big Ben is in the United Kingdom!', france: 'The Eiffel Tower is in France!', japan: 'Japan is an island country!',
    brazil: 'Christ the Redeemer is in Brazil!', italy: 'The Colosseum is in Italy!', germany: 'Germany is in Europe!',
    spain: 'Spain is next to France!', india: 'The Taj Mahal is in India!', china: 'The Great Wall is in China!',
    egypt: 'The pyramids are in Egypt!', ireland: 'Ireland is a green island!', greece: 'Greece has many islands!',
    liberty: 'The Statue of Liberty is in New York!', eiffel: 'The Eiffel Tower is in Paris!',
    greatwall: 'The Great Wall is in China!', pyramids: 'The pyramids are in Egypt!', bigben: 'Big Ben is a clock tower in London!',
    opera: 'The Opera House is in Sydney!', redeemer: 'Christ the Redeemer is in Rio!', taj: 'The Taj Mahal is in India!',
    colosseum: 'The Colosseum is in Rome!', rushmore: 'Mount Rushmore has four faces!', goldengate: 'The Golden Gate Bridge is in California!',
    mackinac: 'The Mackinac Bridge joins Michigan!', sleepingbear: 'Sleeping Bear Dunes are in Michigan!',
    tahqua: 'Tahquamenon Falls are in Michigan!'
  };
  function clueShow(ans) {
    if (CONTS.indexOf(ans) >= 0 || OCEANS.indexOf(ans) >= 0) return 'world_' + ans;
    if (GLAKES.indexOf(ans) >= 0) return 'lakes_' + ans;
    return null;
  }
  function reteach(worlds) {
    worlds.forEach(w => {
      w.levels.forEach((lv, li) => {
        lv.items = lv.items.map(it => {
          if (it.show && it.show !== it.ans && String(it.show).indexOf('compass_') !== 0) return Object.assign({ ask: 'clue' }, it);
          if (li === 0) return Object.assign({}, it, { ask: 'intro', show: GLAKES.indexOf(it.ans) >= 0 ? 'lakes_' + it.ans : it.ans });
          const clue = li >= 3 ? clueShow(it.ans) : null;
          if (clue && GLAKES.indexOf(it.ans) < 0) return Object.assign({}, it, { ask: 'clue', show: clue });
          if (clue && li % 2 === 1) return Object.assign({}, it, { ask: 'clue', show: clue });
          return Object.assign({}, it, { ask: 'recall', show: 'listen' });
        });
      });
    });
  }
  reteach(GEOGRAPHY);
  ENDLESS[0].levels = GEOGRAPHY[19].levels.map(lv => ({ items: lv.items, rounds: 6 }));
  FREEPLAY[0].levels = GEOGRAPHY[0].levels.map(lv => ({ items: lv.items, rounds: 4 }));

  const PHRASES = { geography: 'Geography Dash!', listen_again: 'Listen!' };
  Object.keys(ITEMS).forEach(id => {
    PHRASES['geo_' + id] = ITEMS[id].catch;
    PHRASES['geoname_' + id] = ITEMS[id].say + '!';
    if (FACTS[id]) PHRASES['fact_' + id] = FACTS[id];
  });
  PHRASES.geo_japan = 'Catch Japan!';
  PHRASES.geo_france = 'Catch France!';
  PHRASES.geo_uk = 'Catch the United Kingdom!';
  PHRASES.geo_canada = 'Catch Canada!';
  PHRASES.geo_mexico = 'Catch Mexico!';
  GEOGRAPHY.concat(ENDLESS, FREEPLAY).forEach(w => { PHRASES['world_' + w.id] = w.name + '!'; });

  const SONGS_FOR = {
    g1: 'rowboat', g2: 'bingo', g3: 'saints', g4: 'mountain', g5: 'london', g6: 'mary',
    g7: 'twinkle', g8: 'yankee', g9: 'happy', g10: 'clementine', g11: 'home', g12: 'skip',
    g13: 'camptown', g14: 'wheels', g15: 'michigan?', g16: 'macdonald', g17: 'buffalo',
    g18: 'turkey', g19: 'shortnin', g20: 'grace', gE: 'entertainer', gF: 'polly'
  };
  SONGS_FOR.g15 = 'susanna';

  const G = { ITEMS, SAY, FACTS, GEOGRAPHY, ENDLESS, FREEPLAY, PHRASES, SONGS_FOR, item };
  if (typeof module !== 'undefined') module.exports = G; else root.DD_GEO = G;
})(this);
