#!/usr/bin/env python3
"""Headless Chrome verification for Dog Dash (iPad landscape 1024x768 + iPhone 390x844).
Usage: python3 tools/test.py [base_url]   (default http://127.0.0.1:8765/)"""
import sys, os, json, time
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8765/'
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SHOTS = os.path.join(R, 'shots'); os.makedirs(SHOTS, exist_ok=True)
results = []
def rec(name, ok, info=''):
    results.append((name, bool(ok))); print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  -> ' + str(info)[:300]), flush=True)
def wait_for(pg, js, ms=60000, step=250):
    t = time.time()
    while (time.time() - t) * 1000 < ms:
        if pg.evaluate(js): return True
        pg.wait_for_timeout(step)
    return False
def run_level(pg, wid, lv, scale=4):
    pg.evaluate(f"window.__ddLast=null; DDGame.T.auto=true; DDGame.T.fast=true; DDGame.T.timeScale={scale}; __dd.playLevel(__dd.byId('{wid}'),{lv},true)")
    ok = wait_for(pg, "!!window.__ddLast", 90000)
    return ok, pg.evaluate("window.__ddLast && {stars:__ddLast.stars, rating:__ddLast.rating, mistakes:__ddLast.mistakes}")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
    for tag, vp in [('ipad', {'width': 1024, 'height': 768}), ('iphone', {'width': 390, 'height': 844})]:
        pre = '' if tag == 'ipad' else 'iphone-'
        ctx = b.new_context(viewport=vp, has_touch=True, device_scale_factor=2, service_workers='block')
        pg = ctx.new_page(); errs = []; bad = []
        pg.on('pageerror', lambda e: errs.append('pageerror ' + str(e)))
        pg.on('console', lambda m: m.type == 'error' and errs.append('console ' + m.text))
        pg.on('requestfailed', lambda r: bad.append('failed ' + r.url + ' ' + str(r.failure)))
        pg.on('response', lambda r: r.status >= 400 and bad.append(f'{r.status} ' + r.url))
        pg.goto(BASE, wait_until='networkidle'); pg.evaluate("localStorage.clear()"); pg.reload(wait_until='networkidle'); pg.wait_for_timeout(500)
        pg.screenshot(path=os.path.join(SHOTS, pre + 'start.png'))
        pg.locator('#startBtn').click(force=True); pg.wait_for_timeout(1200)
        rec(f'{tag}: map shows after Tap to Play', pg.is_visible('#map'))
        rec(f'{tag}: welcome voice clip played', wait_for(pg, "__AU.log.some(l=>l.src&&l.src.endsWith('p/welcome.mp3'))", 5000), pg.evaluate("__AU.log.slice(0,3)"))
        rec(f'{tag}: Web Audio running', pg.evaluate("DDAudio.ctx() && DDAudio.ctx().state==='running'"))
        # --- world map, reading + math ---
        n = pg.evaluate("document.querySelectorAll('#mapNodes .node').length")
        rec(f'{tag}: reading map has 8 level nodes + portal + 5 squishy cameos', n == 8 and pg.evaluate("document.querySelectorAll('.portalHit').length==1 && document.querySelectorAll('.cameoHit').length==5"), n)
        rec(f'{tag}: only level 1 unlocked for a new player', pg.evaluate("[...document.querySelectorAll('#mapNodes .node')].filter(n=>!n.classList.contains('locked')).length") == 1)
        pg.wait_for_timeout(400); pg.screenshot(path=os.path.join(SHOTS, pre + 'world-map.png'))
        pg.locator('.tab[data-side=math]').click(force=True); pg.wait_for_timeout(600)
        rec(f'{tag}: Math Dash tab shows Number Meadow', pg.inner_text('#wName') == 'Number Meadow', pg.inner_text('#wName'))
        pg.screenshot(path=os.path.join(SHOTS, pre + 'world-map-math.png'))
        pg.locator('.tab[data-side=reading]').click(force=True); pg.wait_for_timeout(300)
        rec(f'{tag}: Reading Dash tab shows Sunny Backyard', pg.inner_text('#wName') == 'Sunny Backyard')
        pg.locator('.cameoHit[data-sq=bluekitty]').click(force=True); pg.wait_for_timeout(900)
        rec(f'{tag}: tapping Blue Kitty cameo says her name', pg.evaluate("__AU.log.some(l=>l.src&&l.src.endsWith('p/sq_bluekitty.mp3'))"))
        # --- letter gameplay (World 1) ---
        ok, res = run_level(pg, 'r1', 0)
        rec(f'{tag}: Letter & Phonics level completes', ok and res and res['rating'] >= 1, res)
        rec(f'{tag}: letter names + phonics clips spoken during play', pg.evaluate("__AU.log.some(l=>/audio\\/ln\\//.test(l.src)) && __AU.log.some(l=>/audio\\/ls\\//.test(l.src))"))
        st = pg.evaluate("__dd.S()")
        rec(f'{tag}: level completion awards stars + best rating saved', st['stars'] > 0 and st['best']['r1'][0] >= 1 and st['plays']['r1'][0] == 1, (st['stars'], st['best']['r1']))
        stars_before = st['stars']
        pg.locator('#dMap').click(force=True); pg.wait_for_timeout(400)
        rec(f'{tag}: level 2 unlocked after finishing level 1', pg.evaluate("!document.querySelector('#mapNodes .node[data-level=\"1\"]').classList.contains('locked')"))
        # --- CVC word gameplay screenshot (real speed) ---
        pg.evaluate("window.__ddLast=null; DDGame.T.auto=true; DDGame.T.fast=false; DDGame.T.timeScale=1; __dd.playLevel(__dd.byId('r2'),0,true)")
        wait_for(pg, "(()=>{const g=DDGame.state();const r=g&&g.rounds[g.round];return r&&r.step>=1&&g.ents.filter(e=>e.k==='bub'&&!e.gone&&e.x<g.ents.length*0+900).length>=2})()", 30000, 100)
        pg.wait_for_timeout(450); pg.screenshot(path=os.path.join(SHOTS, pre + 'word-play.png'))
        rec(f'{tag}: word HUD shows letter boxes with progress', pg.evaluate("document.querySelectorAll('#hudTarget .tgWord b.on').length>=1"))
        pg.evaluate("DDGame.T.fast=true; DDGame.T.timeScale=4")
        ok = wait_for(pg, "!!window.__ddLast", 90000); res = pg.evaluate("window.__ddLast")
        rec(f'{tag}: CVC Word Builder level completes + whole word spoken', ok and pg.evaluate("__AU.log.some(l=>/audio\\/w\\//.test(l.src))"))
        pg.locator('#dMap').click(force=True); pg.wait_for_timeout(300)
        # --- sentence gameplay ---
        ok, res = run_level(pg, 'r4', 0)
        rec(f'{tag}: Sentence Dash level completes + full sentence read aloud', ok and pg.evaluate("__AU.log.some(l=>/audio\\/s\\//.test(l.src))"), res)
        pg.locator('#dMap').click(force=True); pg.wait_for_timeout(300)
        # --- big words + super reader mix ---
        ok, res = run_level(pg, 'r3', 4); rec(f'{tag}: Blends & Big Words level completes', ok, res); pg.locator('#dMap').click(force=True); pg.wait_for_timeout(200)
        ok, res = run_level(pg, 'r5', 0); rec(f'{tag}: Super Reader Mix level completes', ok, res); pg.locator('#dMap').click(force=True); pg.wait_for_timeout(200)
        # --- math gameplay screenshot ---
        pg.evaluate("window.__ddLast=null; DDGame.T.auto=false; DDGame.T.fast=false; DDGame.T.timeScale=1; __dd.playLevel(__dd.byId('m2'),1,true)")
        wait_for(pg, "(()=>{const g=DDGame.state();return g&&g.ents.filter(e=>e.k==='bub'&&!e.gone&&e.x<window.innerWidth/ (window.innerHeight/600) - 120).length>=3})()", 30000, 100)
        pg.screenshot(path=os.path.join(SHOTS, pre + 'math-play.png'))
        rec(f'{tag}: math HUD shows equation + bone helpers', pg.evaluate("!!document.querySelector('#hudTarget .tgEq') && document.querySelectorAll('#hudTarget .tgBones i').length>=1"))
        pg.evaluate("DDGame.T.auto=true")
        spoke = wait_for(pg, "DDGame.state().round>=1 && __AU.log.some(l=>l.src.endsWith('p/equals.mp3'))", 25000, 100)
        rec(f'{tag}: math answer -> full equation spoken ("two plus three equals five")', spoke and pg.evaluate("__AU.log.some(l=>l.src.endsWith('p/plus.mp3')) && __AU.log.some(l=>/audio\\/n\\//.test(l.src))"))
        pg.evaluate("DDGame.T.fast=true; DDGame.T.timeScale=4")
        ok = wait_for(pg, "!!window.__ddLast", 90000)
        rec(f'{tag}: Puppy Addition level completes', ok)
        pg.locator('#dMap').click(force=True); pg.wait_for_timeout(200)
        for wid in ['m1', 'm3', 'm4']:
            ok, res = run_level(pg, wid, 0); rec(f'{tag}: {wid} level completes', ok, res); pg.locator('#dMap').click(force=True); pg.wait_for_timeout(200)
        # --- wrong catch is gentle ---
        pg.evaluate("window.__ddLast=null; DDGame.T.auto=false; DDGame.T.fast=true; DDGame.T.timeScale=1; __dd.playLevel(__dd.byId('r1'),0,true)")
        wait_for(pg, "DDGame.state().ents.some(e=>e.k==='bub'&&!e.ok&&!e.gone)", 20000, 100)
        pg.evaluate("(()=>{const g=DDGame.state();const w=g.ents.find(e=>e.k==='bub'&&!e.ok&&!e.gone);g.pup.ty=g.pup.y=w.y+6;})()")
        wait_for(pg, "DDGame.state().mistakes>=1", 15000, 50)
        rec(f'{tag}: wrong letter -> gentle "Oops, try again!" (no game over)', pg.evaluate("DDGame.state().mistakes>=1 && !DDGame.state().ended") and wait_for(pg, "__AU.log.some(l=>/p\\/oops_\\d\\.mp3$/.test(l.src))", 4000))
        pg.evaluate("DDGame.stop()")
        # --- checkpoint respawn (World 5 has bonk obstacles) ---
        pg.evaluate("window.__ddLast=null; DDGame.T.auto=true; DDGame.T.fast=true; DDGame.T.timeScale=4; __dd.playLevel(__dd.byId('r5'),1,true)")
        wait_for(pg, "DDGame.state().round>=1", 60000)
        pg.evaluate("DDGame.T.auto=false; DDGame.T.timeScale=1")
        rnd = pg.evaluate("DDGame.state().round"); saved = pg.evaluate("__dd.S().resume")
        rec(f'{tag}: checkpoint saved after round ({rnd})', saved and saved['r'] == rnd and saved['w'] == 'r5', saved)
        wait_for(pg, "(()=>{const g=DDGame.state();const r=g.rounds[g.round];return r&&r.step>=1})()", 1, 50)
        pg.evaluate("(()=>{const g=DDGame.state();g.pup.hurt=0;g.ents.push({k:'obs',kind:'bee',x:DDGame.PUPX()+150,y:g.pup.y,base:g.pup.y,r:26,vy:0,bonk:true});})()")
        hit = wait_for(pg, "DDGame.state().respawns>=1", 8000, 50)
        st = pg.evaluate("(()=>{const g=DDGame.state();return {round:g.round,step:g.rounds[g.round].step,ended:g.ended,hurt:g.pup.hurt}})()")
        rec(f'{tag}: bee bump -> instant respawn at checkpoint (round kept, no delay)', hit and st['round'] == rnd and st['step'] == 0 and not st['ended'], st)
        pg.locator('#pauseBtn').click(force=True); pg.wait_for_timeout(200); pg.locator('#pMap').click(force=True); pg.wait_for_timeout(300)
        pg.evaluate("__dd.playLevel(__dd.byId('r5'),1)"); pg.wait_for_timeout(600)
        rec(f'{tag}: re-entering level continues from checkpoint', pg.evaluate("DDGame.state().round") == rnd, pg.evaluate("DDGame.state().round"))
        pg.evaluate("DDGame.stop()"); pg.locator('#pauseBtn').click(force=True); pg.wait_for_timeout(100); pg.locator('#pMap').click(force=True); pg.wait_for_timeout(300)
        # --- Pup Shop ---
        pg.evaluate("__dd.S().stars = Math.max(__dd.S().stars, 400); __dd.save()")
        pg.locator('#shopBtn').click(force=True); pg.wait_for_timeout(500)
        rec(f'{tag}: Pup Shop lists 8 pups', pg.evaluate("document.querySelectorAll('#shopGrid .item').length") == 8)
        s0 = pg.evaluate("__dd.S().stars")
        pg.locator('#shopGrid .item[data-id=corgi] .act').click(force=True); pg.wait_for_timeout(400)
        st = pg.evaluate("__dd.S()")
        rec(f'{tag}: buy Corgi -> owned, equipped, stars spent', 'corgi' in st['owned']['pups'] and st['eq']['char'] == 'pup:corgi' and st['stars'] == s0 - 40, (st['eq'], st['stars'], s0))
        pg.locator('.stab[data-tab=squish]').click(force=True); pg.wait_for_timeout(400)
        rec(f'{tag}: Squishy Friends tab lists all 5 (Toastee free)', pg.evaluate("document.querySelectorAll('#shopGrid .item').length") == 5 and 'toastee' in st['owned']['squish'])
        pg.screenshot(path=os.path.join(SHOTS, pre + 'squishy-shop.png'))
        pg.locator('#shopGrid .item[data-id=bluekitty] .act').click(force=True); pg.wait_for_timeout(900)
        st = pg.evaluate("__dd.S()")
        rec(f'{tag}: unlock Blue Kitty -> playable + name spoken', st['eq']['char'] == 'sq:bluekitty' and pg.evaluate("__AU.log.some(l=>l.src.endsWith('p/sq_bluekitty.mp3'))") and pg.inner_text('#heroName') == 'Blue Kitty')
        pg.locator('.stab[data-tab=hats]').click(force=True); pg.wait_for_timeout(300)
        pg.locator('#shopGrid .item[data-id=crown] .act').click(force=True); pg.wait_for_timeout(300)
        pg.locator('.stab[data-tab=trails]').click(force=True); pg.wait_for_timeout(300)
        pg.locator('#shopGrid .item[data-id=rainbow] .act').click(force=True); pg.wait_for_timeout(300)
        pg.locator('.stab[data-tab=pups]').click(force=True); pg.wait_for_timeout(300)
        pg.locator('#shopGrid .item[data-id=corgi] .act').click(force=True); pg.wait_for_timeout(1000)
        st = pg.evaluate("__dd.S()")
        rec(f'{tag}: hat + trail bought & equipped, re-equip owned Corgi free', st['eq'] == {'char': 'pup:corgi', 'hat': 'crown', 'trail': 'rainbow'}, st['eq'])
        pg.screenshot(path=os.path.join(SHOTS, pre + 'pup-shop.png'))
        pg.locator('.stab[data-tab=areas]').click(force=True); pg.wait_for_timeout(300)
        pg.locator('#shopGrid .item[data-id=b1] .act').click(force=True); pg.wait_for_timeout(300)
        rec(f'{tag}: bonus world bought with stars', 'b1' in pg.evaluate("__dd.S().owned.areas"))
        pg.locator('#shopBack').click(force=True); pg.wait_for_timeout(300)
        # --- persistence ---
        snap = pg.evaluate("JSON.stringify({b:__dd.S().best,o:__dd.S().owned,e:__dd.S().eq,s:__dd.S().stars})")
        pg.reload(wait_until='networkidle'); pg.wait_for_timeout(500)
        rec(f'{tag}: localStorage progress persists across reload', pg.evaluate("JSON.stringify({b:__dd.S().best,o:__dd.S().owned,e:__dd.S().eq,s:__dd.S().stars})") == snap)
        pg.locator('#startBtn').click(force=True); pg.wait_for_timeout(500)
        # gameplay with squishy + rainbow trail screenshot
        pg.evaluate("__dd.S().eq.char='sq:toastee'; __dd.save(); window.__ddLast=null; DDGame.T.auto=true; DDGame.T.fast=false; DDGame.T.timeScale=1; __dd.playLevel(__dd.byId('r3'),0,true)")
        pg.wait_for_timeout(6000); pg.screenshot(path=os.path.join(SHOTS, pre + 'squishy-play.png'))
        pg.evaluate("DDGame.stop()")
        au = pg.evaluate("__AU.errors")
        rec(f'{tag}: 0 audio decode/playback errors', len(au) == 0, au)
        rec(f'{tag}: 0 console errors / uncaught exceptions', len(errs) == 0, errs)
        rec(f'{tag}: 0 failed network/audio requests', len(bad) == 0, bad)
        ctx.close()
    # ---------- audio content audit: every spoken item has a recorded clip ----------
    ctx = b.new_context(); pg = ctx.new_page(); pg.goto(BASE, wait_until='networkidle')
    miss = pg.evaluate("""(()=>{const D=DD_DATA, c=DDAudio.clip, miss=[]; const chk=(k,id)=>{if(!c(k,id).src)miss.push(k+':'+id)};
      D.LETTERS.forEach(l=>{chk('ln',l);chk('ls',l)}); for(let i=0;i<=20;i++)chk('n',i); Object.keys(D.PHRASES).forEach(p=>chk('p',p));
      D.READING.concat(D.BONUS).forEach(w=>w.levels.forEach(lv=>{ if(w.mode==='word')lv.items.forEach(x=>chk('w',x)); if(w.mode==='sentence'||w.mode==='mix'){lv.items.forEach(s=>{chk('s',s);D.sentWords(s).forEach(x=>chk('w',x))});(lv.sight||[]).forEach(x=>chk('w',x))} }));
      return miss})()""")
    rec('audio audit: every letter/phonics/word/sentence/number/phrase has an AvaNeural clip', len(miss) == 0, miss)
    files = pg.evaluate("(()=>{const M=AUDIO_MANIFEST;return ['ln','ls','w','s','n','p'].flatMap(k=>M[k].map(x=>'audio/'+k+'/'+x+'.mp3'))})()")
    bad = pg.evaluate("async (fs)=>{const out=[];for(const f of fs){const r=await fetch(f,{method:'HEAD'});if(!r.ok)out.push(f)}return out}", files)
    rec(f'audio audit: all {len(files)} manifest clips are served (HTTP 200)', len(bad) == 0, bad)
    b.close()
fails = [n for n, ok in results if not ok]
print(f"\n{len(results) - len(fails)}/{len(results)} checks passed")
if fails: print('FAILED:', fails); sys.exit(1)
