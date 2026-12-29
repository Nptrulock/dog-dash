#!/usr/bin/env python3
"""Dog Dash v2 verification: Chrome (iPad 1024x768 landscape, iPad-UA emulation with audio that never resolves),
real WebKit (iPad landscape), portrait overlay at 768x1024, iPhone landscape smoke.
Usage: python3 tools/test.py [base_url]   (default http://127.0.0.1:8765/)"""
import sys, os, time, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8765/'
QUICK = '--quick' in sys.argv
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SHOTS = os.path.join(R, 'shots'); os.makedirs(SHOTS, exist_ok=True)
IPAD_UA = 'Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
results = []
def rec(name, ok, info=''):
    results.append((name, bool(ok))); print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  -> ' + str(info)[:400]), flush=True)
def wait_for(pg, js, ms=60000, step=100):
    t = time.time()
    while (time.time() - t) * 1000 < ms:
        if pg.evaluate(js): return True
        pg.wait_for_timeout(step)
    return False
NEVER_AUDIO = """(() => { const never = () => new Promise(() => {});
  HTMLMediaElement.prototype.play = function () { return never(); };
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) { AC.prototype.decodeAudioData = function () { return never(); }; }
  if (window.speechSynthesis) { speechSynthesis.speak = function () {}; }
  const f = window.fetch; window.fetch = function (u) { if (String(u && u.url || u).includes('/audio/')) return never(); return f.apply(this, arguments); };
  window.__neverAudio = true; })();"""
ON_SCREEN = "(()=>{const g=DDGame.state();return !!g&&g.ents.some(e=>e.k==='bub'&&!e.gone&&e.wx-g.dist<DDGame.W()-20&&e.wx-g.dist>0)})()"
def watch(pg, errs, bad):
    pg.on('pageerror', lambda e: errs.append('pageerror ' + str(e)))
    pg.on('console', lambda m: m.type == 'error' and errs.append('console ' + m.text))
    pg.on('requestfailed', lambda r: ('/audio/' not in r.url) and bad.append('failed ' + r.url + ' ' + str(r.failure)))
    pg.on('response', lambda r: r.status >= 400 and bad.append(f'{r.status} ' + r.url))
def boot(pg, clear=True):
    pg.goto(BASE, wait_until='load')
    if clear: pg.evaluate("localStorage.clear()"); pg.reload(wait_until='load')
    pg.wait_for_timeout(400)
    pg.evaluate("document.querySelector('#startBtn').click()"); pg.wait_for_timeout(500)
STATE = "(()=>{const g=DDGame.state();return g&&{t:+g.t.toFixed(1),ended:g.ended,paused:g.paused,round:g.round,n:g.rounds.length,fin:g.finishWx,cross:g.crossedAt,dist:g.dist|0}})()"
def run_auto(pg, wid, lv, scale=4, restart=True, ms=120000):
    new_level(pg, f"window.__ddLast=null; DDGame.T.auto=true; DDGame.T.fast=true; DDGame.T.timeScale={scale}; __dd.playLevel(__dd.byId('{wid}'),{lv},{'true' if restart else 'false'})")
    ok = wait_for(pg, "!!window.__ddLast", ms, 250)
    if not ok: return ok, {'timeout_state': pg.evaluate(STATE), 'red': -1, 'redSpawned': -1, 'crossed': False, 'groups': None}
    return ok, pg.evaluate("window.__ddLast && (()=>{const g=DDGame.state();return {stars:__ddLast.stars, red:__ddLast.red, mistakes:__ddLast.mistakes, perfect:__ddLast.perfect, redSpawned:g.redSpawned, crossed:g.crossedAt>0 && g.crossedAt-g.finishT0<9, t:+g.t.toFixed(1), groups:g.gTotal, feats:g.featTypes}})()")
NEWG = "(()=>{const g=DDGame.state();return !!g&&g!==window.__prevG&&!g.ended})()"
def new_level(pg, js):
    pg.evaluate("window.__prevG=DDGame.state()"); pg.evaluate(js); wait_for(pg, NEWG, 5000, 20)
def spawn_check(pg, tag, worlds):
    for wid in worlds:
        new_level(pg, f"DDGame.T.auto=false; DDGame.T.fast=false; DDGame.T.timeScale=1; __dd.playLevel(__dd.byId('{wid}'),0,true)")
        t = time.time(); ok = wait_for(pg, ON_SCREEN, 3000, 50); dt = time.time() - t
        gt = pg.evaluate("DDGame.state().t")
        rec(f'{tag}: {wid} L1 targets on screen within 1.5 s of level start (wall {dt:.2f}s, game {gt:.2f}s)', ok and dt <= 1.5, (ok, dt))
    pg.evaluate("DDGame.stop()")
def resume_checks(pg, tag, wid='r1', lv=0, full=True):
    n = pg.evaluate(f"__dd.byId('{wid}').levels[{lv}].rounds")
    for r in range(0, n + 2):
        new_level(pg, f"(()=>{{const S=__dd.S(); S.resume={{w:'{wid}',l:{lv},r:{r},red:1}}; __dd.save(); DDGame.T.auto=false; DDGame.T.fast=false; DDGame.T.timeScale=1; __dd.playLevel(__dd.byId('{wid}'),{lv})}})()")
        ok = wait_for(pg, ON_SCREEN, 3000, 50)
        st = pg.evaluate("(()=>{const g=DDGame.state();return {round:g.round,len:g.rounds.length}})()")
        exp = r if 0 < r < st['len'] else 0
        good = ok and st['round'] == exp
        if full and (r >= n - 1 or r == 0):
            pg.evaluate("window.__ddLast=null; DDGame.T.auto=true; DDGame.T.fast=true; DDGame.T.timeScale=4")
            done = wait_for(pg, "!!window.__ddLast", 120000, 250); good = good and done
            if not done: st['timeout_state'] = pg.evaluate(STATE)
        rec(f'{tag}: resume at checkpoint {r}/{n} -> starts at round {st["round"]}, targets appear' + (', level completes' if full and (r >= n - 1 or r == 0) else ''), good, (ok, st, exp))
    # direct engine guard (bypassing the save validation) + failsafe
    bad = pg.evaluate(f"""(()=>{{const w=__dd.byId('{wid}'),out=[];for(const fr of [6,7,99,-1,NaN,'x',1e9]){{DDGame.start(w,{lv},{{fromRound:fr,char:{{}},opts:{{}}}});out.push(DDGame.state().round)}}DDGame.stop();return out}})()""")
    rec(f'{tag}: engine restarts from round 0 for stale/garbage fromRound (>= last checkpoint, NaN, negative)', all(x == 0 for x in bad), bad)
    new_level(pg, f"window.__ddLast=null; DDGame.T.auto=false; DDGame.T.fast=false; DDGame.T.timeScale=3; __dd.playLevel(__dd.byId('{wid}'),{lv},true)"); pg.wait_for_timeout(600)
    pg.evaluate("(()=>{const g=DDGame.state(); g.round=g.rounds.length; })()")
    rec(f'{tag}: failsafe - nothing left to catch -> finish line appears and level completes', wait_for(pg, "!!window.__ddLast", 15000, 200), pg.evaluate("(()=>{const g=DDGame.state();return {fin:g.finishWx,t:g.t}})()"))
    pg.evaluate("DDGame.T.timeScale=1")
with sync_playwright() as p:
    chrome = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
    # ================= Chrome iPad landscape (main) =================
    tag = 'chrome-ipad'
    ctx = chrome.new_context(viewport={'width': 1024, 'height': 768}, has_touch=True, device_scale_factor=2, service_workers='block')
    pg = ctx.new_page(); errs = []; bad = []; watch(pg, errs, bad)
    boot(pg)
    rec(f'{tag}: map shows after Tap to Play', pg.is_visible('#map'))
    rec(f'{tag}: rotate overlay hidden in landscape', not pg.is_visible('#rotate'))
    rec(f'{tag}: welcome voice clip played', wait_for(pg, "__AU.log.some(l=>l.src&&l.src.endsWith('p/welcome.mp3'))", 5000))
    n0 = pg.evaluate("DDAudio.musicState().notes"); pg.wait_for_timeout(1500); ms = pg.evaluate("DDAudio.musicState()")
    rec(f'{tag}: map music playing (woof-sung "{ms["name"]}", notes scheduling)', ms['on'] and ms['song'] == 'entertainer' and ms['notes'] > n0 and ms['ctx'] == 'running', ms)
    songs = pg.evaluate("Object.keys(DDAudio.SONGS).map(k=>DDAudio.SONGS[k].name)")
    rec(f'{tag}: public-domain songs compile (bass/chords/drums/counter-melody + dog voice)', len(songs) >= 14 and pg.evaluate("Object.keys(DDAudio.SONGS).every(k=>{const c=DDAudio.compile(k);return c.notes.length>10&&c.chords.length>3})"), songs)
    rec(f'{tag}: every world has a song', pg.evaluate("(()=>{const D=DD_DATA,ids=D.READING.concat(D.MATH,D.GEOGRAPHY||[],D.BONUS,D.ENDLESS,D.FREEPLAY||[]).map(w=>D.SONGS_FOR[w.id]);return ids.every(s=>DDAudio.SONGS[s])})()"))
    # ---- unlocks ----
    unl = pg.evaluate("""(()=>{const out=[];for(const side of ['reading','math','geography']){const S=__dd.S();S.side=side;const ws=__dd.worldsFor(side);ws.forEach((w,i)=>{__dd.setWorld(side,i);__dd.renderMap();const nodes=[...document.querySelectorAll('#mapNodes .node')];out.push([w.id,nodes.length===10,!nodes[0].classList.contains('locked'),nodes[1].classList.contains('locked')])})}const S=__dd.S();S.side='reading';__dd.setWorld('reading',0);__dd.renderMap();return out})()""")
    rec(f'{tag}: first level of EVERY world open from the start (all modes), level 2 locked', len(unl) >= 64 and all(n and a and b for _, n, a, b in unl), unl)
    rec(f'{tag}: map has 10 nodes + portal + 5 rotating squishy cameos', pg.evaluate("document.querySelectorAll('#mapNodes .node').length==10 && document.querySelectorAll('.portalHit').length==1 && document.querySelectorAll('.cameoHit').length==5"))
    rec(f'{tag}: every world has 10 levels', pg.evaluate("DD_DATA.READING.concat(DD_DATA.MATH,DD_DATA.GEOGRAPHY||[],DD_DATA.BONUS,DD_DATA.ENDLESS,DD_DATA.FREEPLAY||[]).every(w=>w.levels.length===10)"))
    rec(f'{tag}: 20 reading + 20 math + 20 geography worlds, 740 levels total', pg.evaluate("DD_DATA.READING.length===20 && DD_DATA.MATH.length===20 && DD_DATA.GEOGRAPHY.length===20 && DD_DATA.READING.concat(DD_DATA.MATH,DD_DATA.GEOGRAPHY,DD_DATA.BONUS,DD_DATA.ENDLESS,DD_DATA.FREEPLAY).reduce((n,w)=>n+w.levels.length,0)===740"))
    rec(f'{tag}: Geography Dash tab is on the map', pg.evaluate("!!document.querySelector('.tab[data-side=\"geography\"]')"))
    rec(f'{tag}: geography catch and name clips exist in the audio manifest', pg.evaluate("Object.keys(DD_DATA.GEO_ITEMS).every(id=>AUDIO_MANIFEST.p.includes('geo_'+id)&&AUDIO_MANIFEST.p.includes('geoname_'+id)) && AUDIO_MANIFEST.p.includes('geography')"))
    rec(f'{tag}: medal badge shows finished levels out of 10', pg.evaluate("document.querySelector('#wBadge').textContent.includes('/10')"))
    rec(f'{tag}: cameo spots rotate through all squishies', pg.evaluate("(()=>{const n=DD_DATA.SQUISHIES.length,s=new Set();for(let t=0;t<8000*n;t+=8000)__dd.cameoIds(t).forEach(i=>s.add(i));return n>=40 && s.size===n})()"))
    # ---- speed / pacing ----
    new_level(pg, "__dd.playLevel(__dd.byId('r1'),0,true)"); pg.wait_for_timeout(500)
    sp = pg.evaluate("(()=>{const g=DDGame.state();return {v:g.speed,W:DDGame.W()}})()")
    rec(f'{tag}: Normal scroll {sp["v"]:.0f} px/s over {sp["W"]:.0f}px wide -> crosses the screen in {sp["W"]/sp["v"]:.2f}s (target 2-3 s)', 2.0 <= sp['W'] / sp['v'] <= 3.0, sp)
    rec(f'{tag}: music switches to the world song in-level', pg.evaluate("DDAudio.musicState().song") == 'bingo')
    pg.evaluate("document.querySelector('#gameCanvas').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:500,clientY:400,pointerId:1}))"); pg.wait_for_timeout(120)
    j = pg.evaluate("(()=>{const P=DDGame.state().pup;return {vy:P.vy,ground:P.ground,feet:P.feet}})()")
    rec(f'{tag}: tap on the track makes the pup jump', (not j['ground']) and j['feet'] < 530, j)
    pg.evaluate("document.querySelector('#gameCanvas').dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}))")
    rec(f'{tag}: TAP hint markers in the first level of a world', wait_for(pg, "DDGame.state().hints.length>0", 4000))
    rec(f'{tag}: restart button visible in the HUD', pg.is_visible('#restartBtn') and pg.is_visible('#pauseBtn'))
    pg.wait_for_timeout(300); pg.evaluate("DDGame.state().round=1"); pg.locator('#restartBtn').click(force=True); pg.wait_for_timeout(500)
    rec(f'{tag}: restart button starts the level over', pg.evaluate("(()=>{const g=DDGame.state();return g.round===0&&g.t<1})()"))
    # ---- spawns never depend on audio ----
    spawn_check(pg, tag, ['r1', 'r2', 'r3', 'r4', 'r5', 'm1', 'm2', 'm3', 'm4', 'g1', 'g2'])
    # ---- P0 regression: resume at every checkpoint ----
    hookspy = "window.__ck=[]; const h=DDGame.hooks.onCheckpoint; DDGame.hooks.onCheckpoint=(r,red)=>{__ck.push(r); h(r,red)};"
    pg.evaluate(hookspy)
    resume_checks(pg, tag, 'r1', 0, full=not QUICK)
    ck = pg.evaluate("__ck"); rec(f'{tag}: a checkpoint is never saved at/after the last round (finishing clears resume)', all(c is None or (0 < c < 6) for c in ck) and pg.evaluate("__dd.S().resume") is None, ck[-8:])
    # ---- full level at real speed: duration, red stars, finish line ----
    pg.evaluate("(()=>{const S=__dd.fresh();})()"); pg.evaluate("__dd.S().set.tipSeen=0")
    if not QUICK:
        pg.evaluate("window.__ddLast=null; DDGame.T.auto=true; DDGame.T.fast=false; DDGame.T.timeScale=1; __dd.playLevel(__dd.byId('r1'),0,true)")
        # pause for the screenshot when a red star, a platform and the targets are all on screen
        pg.evaluate("""(()=>{const tick=()=>{const g=DDGame.state();if(!g||g.ended)return;const W=DDGame.W(),d=g.dist;
          const red=g.ents.some(e=>e.k==='red'&&!e.gone&&e.wx-d>240&&e.wx-d<W-150), bub=g.ents.filter(e=>e.k==='bub'&&!e.gone&&e.wx-d<W-50&&e.wx-d>260).length>=2, plat=g.plats.some(p=>p.x0-d<W&&p.x1-d>0);
          if(red&&bub&&plat&&!window.__snapped){window.__snapped=g.t;DDGame.pause(true);return}requestAnimationFrame(tick)};requestAnimationFrame(tick)})()""")
        if wait_for(pg, "!!window.__snapped", 40000, 50):
            pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(SHOTS, 'v2-level.png')); pg.evaluate("DDGame.pause(false)")
        rec(f'{tag}: captured v2-level.png with platforms + red star + targets', pg.evaluate("!!window.__snapped"))
        ok = wait_for(pg, "!!window.__ddLast", 70000, 250)
        res = pg.evaluate("(()=>{const g=DDGame.state();return {t:g.t,red:g.red,redSpawned:g.redSpawned,crossed:g.crossedAt>0&&g.crossedAt-g.finishT0<9,bar:document.querySelectorAll('#hudProg .pbRed.on').length,spikes:g.featTypes.filter(f=>f==='spikes').length,feats:g.featTypes}})()")
        rec(f'{tag}: Normal-speed level is a short run: {res["t"]:.1f}s start-to-finish (target 35-45 s)', ok and 33 <= res['t'] <= 47, res)
        rec(f'{tag}: exactly 3 red stars per level, all collected, shown on the top progress bar', res['redSpawned'] == 3 and res['red'] == 3 and res['bar'] == 3, res)
        rec(f'{tag}: checkered finish line crossed (guaranteed finish trigger)', res['crossed'], res)
        rec(f'{tag}: hazards (spike rows / ledges / pits) every beat', len(res['feats']) >= 8 and res['spikes'] >= 1, res['feats'])
        pg.wait_for_timeout(1500)
        rec(f'{tag}: rainbow level-complete screen with big Next + 3 red stars', pg.is_visible('#dNext') and pg.evaluate("document.querySelectorAll('#doneStars i.on').length") == 3)
        pg.screenshot(path=os.path.join(SHOTS, 'v2-done.png'))
    else:
        ok, res = run_auto(pg, 'r1', 0); rec(f'{tag}: r1 L1 completes with 3 red stars', ok and res['red'] == 3, res)
    st = pg.evaluate("__dd.S()")
    rec(f'{tag}: best red stars saved + level marked done', st['best']['r1'][0] == 3 and st['done']['r1'][0], (st['best']['r1'], st['done']['r1']))
    pg.evaluate("document.querySelector('#dMap').click()"); pg.wait_for_timeout(500)
    rec(f'{tag}: finishing level 1 opens level 2 (only)', pg.evaluate("(()=>{const n=[...document.querySelectorAll('#mapNodes .node')];return !n[1].classList.contains('locked')&&n[2].classList.contains('locked')})()"))
    rec(f'{tag}: map node shows its 3 red stars', pg.evaluate("document.querySelectorAll('#mapNodes .node[data-level=\"0\"] .stars.red i.on').length") == 3)
    # ---- more levels: red stars always 3, finish always reached ----
    for wid, lv in ([('r2', 0), ('m1', 0), ('m2', 0)] if QUICK else [('r2', 0), ('r3', 0), ('r4', 0), ('r5', 0), ('m1', 0), ('m2', 0), ('m3', 0), ('m4', 0), ('r1', 1)]):
        ok, res = run_auto(pg, wid, lv)
        rec(f'{tag}: {wid} L{lv+1} completes via the finish line, 3 red stars spawned+collected ({res and res["groups"]} targets)', ok and res['redSpawned'] == 3 and res['red'] == 3 and res['crossed'], res)
    rec(f'{tag}: math equation spoken', pg.evaluate("__AU.log.some(l=>l.src&&/p\\/(plus|minus|plus_what_makes)\\.mp3/.test(l.src))"))
    rec(f'{tag}: math prompts do not spend the window on \"What is\"', pg.evaluate("!__AU.log.some(l=>l.src&&/p\\/(what_is|missing|catch_number)\\.mp3/.test(l.src))"))
    # Live prompt dispatch: numbers must be spoken as the group appears, before the catch cancels the line.
    VOICE_WORLDS = [('m1', 'number'), ('m2', 'add'), ('m3', 'sub'), ('m6', 'miss'), ('m7', 'number'), ('m8', 'number'), ('mE', 'mix')]
    for wid, kind in VOICE_WORLDS:
        pg.evaluate("__AU.log.length=0; __AU.lastSay=null")
        new_level(pg, f"DDGame.T.auto=false; DDGame.T.fast=false; DDGame.T.timeScale=1; __dd.playLevel(__dd.byId('{wid}'),0,true)")
        wait_for(pg, "!!(__AU.lastSay&&__AU.lastSay.length)", 4000, 40)
        snap = pg.evaluate("""(()=>{const s=__AU.lastSay||[], g=DDGame.state(), r=g&&g.rounds[g.round];
          return {texts:s.map(x=>x.text), ids:s.map(x=>x.k+':'+x.id), type:r&&r.type, miss:!!(r&&r.miss), a:r&&r.a, b:r&&r.b, n:r&&r.n, op:r&&r.op};})()""")
        texts = [t.lower() for t in (snap.get('texts') or [])]
        lead_ok = bool(texts) and texts[0] not in ('what is', 'what number is missing?', 'catch the number', 'ready? go!')
        if kind == 'number':
            good = lead_ok and snap.get('n') is not None and any(str(snap['n']) == i.split(':')[-1] for i in snap.get('ids') or [])
        elif kind == 'miss' or snap.get('miss'):
            good = lead_ok and 'plus what makes' in texts and str(snap.get('a')) in ''.join(snap.get('ids') or [])
        elif kind == 'sub' or snap.get('op') == '-':
            good = lead_ok and 'minus' in texts
        else:
            good = lead_ok and ('plus' in texts or 'minus' in texts or 'plus what makes' in texts)
        heard = wait_for(pg, """(()=>{const s=__AU.lastSay||[]; if(!s.length) return false;
          const need=s.filter(x=>x.k==='n').map(x=>x.src).filter(Boolean);
          return need.length && need.every(src=>__AU.log.some(l=>l.src===src && l.ok!==false));})()""", 3500, 40)
        rec(f'{tag}: {wid} prompt leads with the problem and number clips start ({" / ".join(texts)})', good and heard, snap)
        pg.evaluate("DDGame.stop()")
    pg.evaluate("__AU.log.length=0; __AU.lastSay=null")
    new_level(pg, "DDGame.T.auto=false; DDGame.T.fast=false; DDGame.T.timeScale=1; __dd.playLevel(__dd.byId('r1'),0,true)")
    wait_for(pg, "!!(__AU.lastSay&&__AU.lastSay.length)", 4000, 40)
    rec(f'{tag}: Reading Dash still says Catch the letter', pg.evaluate("(__AU.lastSay||[]).some(x=>x.id==='catch_letter')"), pg.evaluate("__AU.lastSay"))
    pg.evaluate("DDGame.stop()")
    pg.evaluate("__AU.log.length=0; __AU.lastSay=null")
    new_level(pg, "DDGame.T.auto=false; DDGame.T.fast=false; DDGame.T.timeScale=1; __dd.playLevel(__dd.byId('g1'),0,true)")
    wait_for(pg, "!!(__AU.lastSay&&__AU.lastSay.length)", 4000, 40)
    geo_prompt = pg.evaluate("""(()=>{const s=__AU.lastSay||[], g=DDGame.state(), r=g&&g.rounds[g.round];
      return {texts:s.map(x=>x.text), ids:s.map(x=>x.k+':'+x.id), type:r&&r.type, say:r&&r.say, show:r&&r.show, ans:r&&r.ans,
        pics:g&&g.ents.filter(e=>e.k==='bub'&&e.geo).length, hud:!!document.querySelector('#hudTarget canvas.tgGeo')};})()""")
    geo_texts = [t.lower() for t in (geo_prompt.get('texts') or [])]
    rec(f'{tag}: Geography prompt leads with the catch question, pictures on HUD and bubbles', geo_prompt.get('type') == 'geo' and geo_texts and geo_texts[0].startswith('catch ') and 'what is' not in geo_texts[0] and geo_prompt.get('pics', 0) >= 2 and geo_prompt.get('hud'), geo_prompt)
    pg.evaluate("DDGame.stop()")
    new_level(pg, "DDGame.T.auto=false; DDGame.T.fast=false; DDGame.T.timeScale=1; __dd.playLevel(__dd.byId('g1'),2,true)")
    wait_for(pg, "!!DDGame.state() && DDGame.state().rounds[DDGame.state().round] && DDGame.state().ents.filter(e=>e.k==='bub'&&e.geo).length>=2", 4000, 40)
    recall = pg.evaluate("""(()=>{const g=DDGame.state(), r=g.rounds[g.round]; return {ask:r.ask, show:r.show, ans:r.ans, hud:document.querySelector('#hudTarget canvas.tgGeo')&&document.querySelector('#hudTarget canvas.tgGeo').dataset.geo, pics:g.ents.filter(e=>e.k==='bub'&&e.geo).length};})()""")
    rec(f'{tag}: later geography rounds ask by voice instead of matching the same picture', recall.get('ask') == 'recall' and recall.get('show') == 'listen' and recall.get('hud') == 'speaker' and recall.get('pics', 0) >= 2, recall)
    named = pg.evaluate("""(()=>{const name=(document.querySelector('#hudTarget .tgGeoName')||{}).textContent||''; const ans=DDGame.state().rounds[DDGame.state().round].ans; const item=DD_DATA.geoItem(ans); return {name, want:item&&item.name, say:!!document.querySelector('#sayBtn')};})()""")
    rec(f'{tag}: recall prompt shows the written name and the replay button', named.get('name') == named.get('want') and named.get('say'), named)
    pg.evaluate("DDGame.stop()")
    compass = pg.evaluate("""(()=>{
      const tips={north:[0,-12], east:[12,0], south:[0,12], west:[-12,0]};
      const out={};
      for (const dir of ['north','east','south','west']) {
        const cv=document.createElement('canvas'); cv.width=160; cv.height=160;
        const c=cv.getContext('2d'); c.translate(80,80); DDGeoArt.drawPic(c, dir);
        const sample=(x,y)=>[...c.getImageData(80+x,80+y,1,1).data];
        const dark=p=>p[0]<90 && p[1]<70 && p[2]<110;
        const cream=p=>p[0]>220 && p[1]>210 && p[2]>180;
        out[dir]={};
        for (const side of ['north','east','south','west']) {
          const px=sample(tips[side][0], tips[side][1]);
          out[dir][side]= side===dir ? dark(px) : cream(px);
        }
      }
      return out;
    })()""")
    rec(f'{tag}: compass icons point north, east, south, and west',
        all(compass[dir][side] for dir in compass for side in compass[dir]), compass)

    rec(f'{tag}: no TAP hints after level 1 of a world', pg.evaluate("(()=>{__dd.playLevel(__dd.byId('r1'),1,true);return true})()") and (pg.wait_for_timeout(1500) or True) and pg.evaluate("DDGame.state().hints.length===0"))
    pg.evaluate("DDGame.stop(); __dd.show('map')"); pg.wait_for_timeout(300)
    rec(f'{tag}: other worlds stay open without finishing earlier worlds', pg.evaluate("(()=>{const S=__dd.S();S.side='math';__dd.setWorld('math',3);__dd.renderMap();return !document.querySelector('#mapNodes .node[data-level=\"0\"]').classList.contains('locked')})()"))
    pg.evaluate("(()=>{const S=__dd.S();S.side='reading';__dd.setWorld('reading',0);__dd.renderMap()})()"); pg.wait_for_timeout(700)
    pg.screenshot(path=os.path.join(SHOTS, 'v2-map.png'))
    # ---- volume ----
    pg.evaluate("__dd.show('map'); document.querySelector('#setBtn').click()"); pg.wait_for_timeout(200)
    pg.evaluate("const v=document.querySelector('#sVol'); v.value='0'; v.dispatchEvent(new Event('input'))"); pg.wait_for_timeout(700)
    g0 = pg.evaluate("DDAudio.musicState().gain")
    pg.evaluate("const v=document.querySelector('#sVol'); v.value='100'; v.dispatchEvent(new Event('input'))"); pg.wait_for_timeout(700)
    g1 = pg.evaluate("DDAudio.musicState().gain"); pg.evaluate("document.querySelector('#sClose').click()")
    rec(f'{tag}: music volume slider works (0% -> {g0:.3f}, 100% -> {g1:.3f})', g0 < .02 and g1 > .3, (g0, g1))
    # ---- shop: 24 squishies, buy + equip new one ----
    pg.evaluate("__dd.S().stars=5000; __dd.save(); __dd.show('shop'); __dd.setTab('squish')"); pg.wait_for_timeout(700)
    rec(f'{tag}: Squishy shop lists every friend', pg.evaluate("document.querySelectorAll('#shopGrid .item').length") == pg.evaluate("DD_DATA.SQUISHIES.length") and pg.evaluate("DD_DATA.SQUISHIES.length") >= 40)
    pg.screenshot(path=os.path.join(SHOTS, 'v2-squishy-shop.png'))
    newids = pg.evaluate("DD_DATA.SQUISHIES.slice(5).map(q=>q.id)")
    pr = pg.evaluate("DD_DATA.SQUISHIES.map(q=>q.price)"); rec(f'{tag}: squishy prices start at 0 and later friends cost stars', pr[0] == 0 and min(pr[5:]) >= 10 and max(pr) <= 120, pr)
    bought = []
    for sid in newids:
        before = pg.evaluate("__dd.S().stars")
        pg.locator(f'#shopGrid .item[data-id="{sid}"] button').click(force=True); pg.wait_for_timeout(60)
        pg.locator(f'#shopGrid .item[data-id="{sid}"] button').click(force=True); pg.wait_for_timeout(60)
        st = pg.evaluate("__dd.S()")
        bought.append(sid in st['owned']['squish'] and st['eq']['char'] == 'sq:' + sid and st['stars'] < before)
    rec(f'{tag}: later squishies purchasable and equippable', all(bought), list(zip(newids, bought)))
    rec(f'{tag}: squishy name clip spoken (AvaNeural)', wait_for(pg, "__AU.log.some(l=>l.src&&/p\\/sq_(duck|rainbowmush|octopus)\\.mp3/.test(l.src))", 4000))
    rec(f'{tag}: all squishy name clips exist in the audio manifest', pg.evaluate("DD_DATA.SQUISHIES.every(q=>AUDIO_MANIFEST.p.includes('sq_'+q.id))"))
    pg.evaluate("(()=>{const S=__dd.S(); S.eq.char='sq:duck'; __dd.save();})()")
    ok, res = run_auto(pg, 'r2', 1); rec(f'{tag}: play a level as a new squishy (Puddles Duck)', ok and pg.evaluate("__dd.S().eq.char") == 'sq:duck', res)
    pg.evaluate("__dd.show('album')"); pg.wait_for_timeout(300)
    rec(f'{tag}: squishy album lists every friend', pg.evaluate("document.querySelectorAll('#albumGrid .item').length") == pg.evaluate("DD_DATA.SQUISHIES.length"))
    pg.evaluate("__dd.show('map')")
    for wid, lv in [('r13', 0), ('m13', 0), ('m15', 0), ('m16', 0), ('rF', 0), ('g1', 0), ('g3', 0), ('g8', 0), ('g9', 0), ('g12', 0), ('g15', 0), ('g20', 9)]:
        ok, res = run_auto(pg, wid, lv)
        rec(f'{tag}: {wid} L{lv+1} completes via the finish line', ok and res.get('crossed'), res)
    # bonus world
    pg.evaluate("document.querySelector('#doneMenu').classList.add('hidden'); __dd.show('shop'); __dd.setTab('areas')"); pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector('#shopGrid .item[data-id=\"b1\"] button').click()"); pg.wait_for_timeout(300)
    rec(f'{tag}: bonus world level 1 playable once owned', pg.evaluate("(()=>{const ws=__dd.worldsFor('reading');const i=ws.findIndex(w=>w.id==='b1');return i>=0&&__dd.worldUnlocked('reading',i)&&__dd.levelUnlocked(ws[i],0)&&!__dd.levelUnlocked(ws[i],1)})()"))
    pg.evaluate("(()=>{const S=__dd.S();S.owned.areas=['b1','b2'];S.side='math';S.done.b2=[true,true,true,false,false,false,false,false,false,false];S.best.b2=[3,3,2,0,0,0,0,0,0,0];__dd.setWorld('math',__dd.worldsFor('math').findIndex(w=>w.id==='b2'));__dd.save();__dd.show('map');})()"); pg.wait_for_timeout(400)
    rec(f'{tag}: Treat Island shows 10 level nodes, badge 3/10, portal locked until all 10 done', pg.evaluate("(()=>{const nodes=[...document.querySelectorAll('#mapNodes .node')];return nodes.length===10 && document.querySelector('#wBadge').textContent.includes('3/10') && document.querySelector('#wName').textContent==='Treat Island' && !__dd.worldFinished(__dd.byId('b2'));})()"))
    pg.screenshot(path=os.path.join(SHOTS, 'treat-island.png'))
    rec(f'{tag}: 0 console/page errors', not errs, errs[:5]); rec(f'{tag}: 0 network errors', not bad, bad[:5])
    ctx.close()
    # ================= save migration v1 -> v2 =================
    tag = 'migration'
    v1 = {'v': 1, 'stars': 345, 'earned': 900, 'best': {'r1': [3, 2, 0, 0, 0, 0, 0, 0], 'm1': [1, 0, 0, 0, 0, 0, 0, 0]}, 'plays': {'r1': [4, 2]}, 'mastery': {'r1': 2},
          'owned': {'pups': ['golden', 'corgi'], 'squish': ['toastee', 'doughnut'], 'hats': ['none', 'crown'], 'trails': ['none'], 'areas': []},
          'eq': {'char': 'pup:corgi', 'hat': 'crown', 'trail': 'none'}, 'side': 'reading', 'world': {'reading': 0, 'math': 0}, 'resume': {'w': 'r1', 'l': 0, 'r': 6}, 'set': {'music': 1, 'sfx': 1, 'voice': 1, 'speed': 1.25, 'letterAudio': 'both'}}
    ctx = chrome.new_context(viewport={'width': 1024, 'height': 768}, service_workers='block')
    ctx.add_init_script("if(!sessionStorage.getItem('seed')){sessionStorage.setItem('seed','1');localStorage.clear();localStorage.setItem('dogdash.save.v1'," + json.dumps(json.dumps(v1)) + ")}")
    pg = ctx.new_page(); errs = []; bad = []; watch(pg, errs, bad)
    pg.goto(BASE, wait_until='load'); pg.wait_for_timeout(400)
    st = pg.evaluate("__dd.S()")
    rec(f'{tag}: v1 save migrated to v2 keeping stars/items/settings', st['v'] == 2 and st['stars'] == 345 and 'doughnut' in st['owned']['squish'] and 'corgi' in st['owned']['pups'] and st['eq']['hat'] == 'crown' and st['set']['speed'] == 1.25 and st['mastery']['r1'] == 2, {k: st[k] for k in ['v', 'stars', 'owned', 'eq']})
    rec(f'{tag}: v1 finishes become "done" (levels 1-3 open), red-star best starts at 0', st['done']['r1'][:3] == [True, True, False] and st['done']['m1'][0] and st['best']['r1'] == [0] * 10 and pg.evaluate("__dd.levelUnlocked(__dd.byId('r1'),2) && !__dd.levelUnlocked(__dd.byId('r1'),3)"), (st['done']['r1'], st['best']['r1']))
    rec(f'{tag}: stale mid-level resume (checkpoint 6 of 6) cleared', st['resume'] is None, st['resume'])
    rec(f'{tag}: v1 save padded to 10 levels without losing stars', st['stars'] == 345 and len(st['done']['r1']) == 10 and st['done']['b2'] == [False] * 10, (st['stars'], st['done']['r1'], st['done'].get('b2')))
    rec(f'{tag}: v1 save left in place as a backup; v2 written', pg.evaluate("!!localStorage.getItem('dogdash.save.v1') && JSON.parse(localStorage.getItem('dogdash.save.v2')).v===2"))
    ctx2 = chrome.new_context(viewport={'width': 1024, 'height': 768}, service_workers='block')
    ctx2.add_init_script("if(!sessionStorage.getItem('seed')){sessionStorage.setItem('seed','1');localStorage.clear();localStorage.setItem('dogdash.save.v2','{broken')}")
    pg2 = ctx2.new_page(); e2 = []; watch(pg2, e2, []); pg2.goto(BASE, wait_until='load'); pg2.wait_for_timeout(400)
    rec(f'{tag}: corrupt save does not crash; raw copy kept as backup', pg2.evaluate("Object.keys(localStorage).some(k=>k.startsWith('dogdash.save.bak.'))") and not e2, e2[:3]); ctx2.close()
    rec(f'{tag}: 0 errors', not errs and not bad, (errs + bad)[:5]); ctx.close()
    tag = 'wesley-save'
    v2 = {'v': 2, 'stars': 13391, 'earned': 13391, 'best': {'r1': [3, 3, 3, 3, 3, 3, 3, 3], 'm4': [3, 3, 3, 3, 3, 3, 3, 3], 'b2': [3, 2, 3]},
          'plays': {'r1': [2, 2, 2, 2, 2, 2, 2, 2], 'b2': [1, 1, 1]}, 'done': {'r1': [True] * 8, 'm4': [True] * 8, 'b2': [True, True, True]},
          'mastery': {'r1': 4, 'b2': 0}, 'owned': {'pups': ['golden', 'corgi', 'space'], 'squish': ['toastee', 'duck'], 'hats': ['none', 'crown'], 'trails': ['none', 'rainbow'], 'areas': ['b1', 'b2']},
          'eq': {'char': 'pup:space', 'hat': 'crown', 'trail': 'rainbow'}, 'side': 'math', 'world': {'reading': 5, 'math': 4},
          'set': {'music': 1, 'sfx': 1, 'voice': 1, 'speed': 1, 'letterAudio': 'both'}, 'unlockAll': False}
    ctx = chrome.new_context(viewport={'width': 1024, 'height': 768}, service_workers='block')
    ctx.add_init_script("if(!sessionStorage.getItem('seed')){sessionStorage.setItem('seed','1');localStorage.clear();localStorage.setItem('dogdash.save.v2'," + json.dumps(json.dumps(v2)) + ")}")
    pg = ctx.new_page(); errs = []; bad = []; watch(pg, errs, bad)
    pg.goto(BASE, wait_until='load'); pg.wait_for_timeout(400)
    st = pg.evaluate("__dd.S()")
    rec(f'{tag}: 13391 stars, owned pups/hats/bonus worlds kept', st['stars'] == 13391 and 'space' in st['owned']['pups'] and 'b2' in st['owned']['areas'] and st['eq']['char'] == 'pup:space', {k: st[k] for k in ['stars', 'owned', 'eq']})
    rec(f'{tag}: old 8-level worlds padded to 10; Treat Island 3 done + 7 new locked-open chain', st['done']['r1'][:8] == [True] * 8 and st['done']['r1'][8:] == [False, False] and st['done']['b2'][:3] == [True, True, True] and st['done']['b2'][3:] == [False] * 7 and len(st['best']['b2']) == 10, (st['done']['r1'], st['done']['b2']))
    rec(f'{tag}: math world index 4 migrates to Treat Island id b2', st['worldId']['math'] == 'b2' and st['worldId']['reading'] == 'b1', st.get('worldId'))
    rec(f'{tag}: new worlds padded empty; stars and owned squishies kept', st['stars'] == 13391 and 'duck' in st['owned']['squish'] and st['done']['r13'] == [False] * 10 and st['done']['m20'] == [False] * 10 and st['done']['rF'] == [False] * 10 and len(st['best']['r1']) == 10, (st['stars'], st['owned']['squish'], st['done'].get('r13')))
    rec(f'{tag}: geography worlds padded empty without touching stars, progress, or purchases', st['stars'] == 13391 and st['done']['g1'] == [False] * 10 and st['done']['g20'] == [False] * 10 and st['done']['gE'] == [False] * 10 and st['done']['gF'] == [False] * 10 and st['worldId'].get('geography') == 'g1' and 'space' in st['owned']['pups'] and st['eq']['hat'] == 'crown', (st['stars'], st['done'].get('g1'), st.get('worldId'), st['owned']))
    pg.evaluate("document.querySelector('#startBtn').click()"); pg.wait_for_timeout(500)
    rec(f'{tag}: Treat Island map after migrate shows 10 nodes and 3/10', pg.evaluate("document.querySelector('#wName').textContent==='Treat Island' && document.querySelectorAll('#mapNodes .node').length===10 && document.querySelector('#wBadge').textContent.includes('3/10') && document.querySelector('#mapStars').textContent==='13391'"))
    rec(f'{tag}: 0 errors', not errs and not bad, (errs + bad)[:5]); ctx.close()
    # ================= Chrome emulating iPad Safari: iPad UA + touch + audio that never resolves =================
    tag = 'ipad-emul-never-audio'
    ctx = chrome.new_context(viewport={'width': 1024, 'height': 768}, user_agent=IPAD_UA, has_touch=True, is_mobile=True, device_scale_factor=2, service_workers='block')
    ctx.add_init_script(NEVER_AUDIO); pg = ctx.new_page(); errs = []; bad = []; watch(pg, errs, bad)
    boot(pg); rec(f'{tag}: stub active (voice never finishes)', pg.evaluate("window.__neverAudio===true"))
    spawn_check(pg, tag, ['r1', 'r2', 'r4', 'm1', 'm2', 'g1'])
    resume_checks(pg, tag, 'r1', 0, full=False)
    ok, res = run_auto(pg, 'r1', 0); rec(f'{tag}: level completes with voice hung', ok and res['crossed'], res)
    rec(f'{tag}: 0 errors', not errs and not bad, (errs + bad)[:5]); ctx.close()
    # ================= portrait overlay 768x1024 =================
    tag = 'portrait'
    ctx = chrome.new_context(viewport={'width': 768, 'height': 1024}, has_touch=True, device_scale_factor=2, service_workers='block'); pg = ctx.new_page(); errs = []; bad = []; watch(pg, errs, bad)
    boot(pg)
    rec(f'{tag}: "Turn me sideways!" overlay covers the screen in portrait', pg.is_visible('#rotate') and 'sideways' in pg.inner_text('#rotate'))
    pg.evaluate("__dd.playLevel(__dd.byId('r1'),0,true)"); pg.wait_for_timeout(800)
    d0 = pg.evaluate("DDGame.state().dist"); pg.wait_for_timeout(600); d1 = pg.evaluate("DDGame.state().dist")
    rec(f'{tag}: game paused while portrait', pg.evaluate("DDGame.state().paused===true") and d0 == d1, (d0, d1))
    pg.screenshot(path=os.path.join(SHOTS, 'v2-portrait-overlay.png'))
    pg.set_viewport_size({'width': 1024, 'height': 768}); pg.wait_for_timeout(700)
    d2 = pg.evaluate("DDGame.state().dist")
    rec(f'{tag}: rotating to landscape hides overlay and resumes', (not pg.is_visible('#rotate')) and pg.evaluate("!DDGame.state().paused") and d2 > d1, d2)
    man = pg.evaluate("fetch('manifest.webmanifest').then(r=>r.json())")
    rec(f'{tag}: manifest orientation = landscape', man.get('orientation') == 'landscape', man.get('orientation'))
    rec(f'{tag}: 0 errors', not errs and not bad, (errs + bad)[:5]); ctx.close()
    # ================= iPhone landscape smoke =================
    tag = 'iphone-landscape'
    ctx = chrome.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True, device_scale_factor=3, service_workers='block'); pg = ctx.new_page(); errs = []; bad = []; watch(pg, errs, bad)
    boot(pg); rec(f'{tag}: map visible, no rotate overlay', pg.is_visible('#map') and not pg.is_visible('#rotate'))
    pg.screenshot(path=os.path.join(SHOTS, 'v2-iphone-map.png'))
    spawn_check(pg, tag, ['r1'])
    ok, res = run_auto(pg, 'm1', 0); rec(f'{tag}: level completes', ok and res['red'] == 3, res)
    rec(f'{tag}: 0 errors', not errs and not bad, (errs + bad)[:5]); ctx.close()
    chrome.close()
    # ================= real WebKit (Safari engine), iPad landscape, audio never resolves =================
    try:
        wk = p.webkit.launch()
    except Exception as e:
        wk = None; rec('webkit: launch', False, e)
    if wk:
        for tag, stub in [('webkit-ipad', False), ('webkit-ipad-never-audio', True)]:
            ctx = wk.new_context(viewport={'width': 1024, 'height': 768}, user_agent=IPAD_UA, has_touch=True, is_mobile=False, device_scale_factor=2, service_workers='block')
            if stub: ctx.add_init_script(NEVER_AUDIO)
            pg = ctx.new_page(); errs = []; bad = []; watch(pg, errs, bad)
            boot(pg); rec(f'{tag}: map shows', pg.is_visible('#map'))
            spawn_check(pg, tag, ['r1', 'r2', 'r3', 'r4', 'r5', 'm1', 'm2', 'm3', 'm4', 'g1'])
            resume_checks(pg, tag, 'r1', 0, full=not stub and not QUICK)
            ok, res = run_auto(pg, 'r1', 0); rec(f'{tag}: r1 L1 completes via finish line with 3 red stars', ok and res['crossed'] and res['red'] == 3, res)
            if not stub:
                pg.set_viewport_size({'width': 768, 'height': 1024}); pg.wait_for_timeout(500)
                rec(f'{tag}: portrait overlay in WebKit', pg.is_visible('#rotate'))
            rec(f'{tag}: 0 console/page/network errors', not errs and not bad, (errs + bad)[:5]); ctx.close()
        wk.close()
npass = sum(1 for _, ok in results if ok)
print(f'\n{npass}/{len(results)} checks passed')
sys.exit(0 if npass == len(results) else 1)
