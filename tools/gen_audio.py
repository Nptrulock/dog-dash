#!/usr/bin/env python3
"""Generate Dog Dash voice clips with edge-tts (en-US-AvaNeural), same pipeline as Wesley's Reading Adventure.
Letter names / phonics / shared words are copied from ../wesley-reading/audio when present (same voice).
Writes audio/manifest.js. Re-runnable (skips existing; --force regenerates)."""
import asyncio, json, os, subprocess, sys, re, shutil
import edge_tts, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, 'audio'); WR = os.path.join(ROOT, '..', 'wesley-reading', 'audio')
VOICE = 'en-US-AvaNeural'; FORCE = '--force' in sys.argv
D = json.loads(subprocess.check_output(['node', '-e', "console.log(JSON.stringify(require('./js/data.js')))"], cwd=ROOT))
GEO = json.loads(subprocess.check_output(['node', '-e', "console.log(JSON.stringify(require('./js/geo.js')))"], cwd=ROOT))
def key(w): return re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', w.lower().replace("'", '')))
words = {}
def addw(t): words.setdefault(key(t), t.lower())
for g in D['CVC']: [addw(w) for w in g]
for g in D['BIG']: [addw(w) for w in g]
for keyn in ('MAGICE', 'DIGRAPH', 'COMPOUND', 'TWOSYL', 'LONGV', 'BLEND', 'FAMILY', 'RHYME', 'SHAPES'):
    for w in D.get(keyn, []):
        if isinstance(w, list):
            for x in w: addw(x)
        else: addw(w)
for coin in ('penny', 'nickel', 'dime', 'quarter', 'circle', 'square', 'triangle', 'rectangle', 'star', 'heart', 'oval', 'diamond'):
    addw(coin)
sents = {}
for w in D['READING'] + D['BONUS'] + D.get('ENDLESS', []) + D.get('FREEPLAY', []) + D.get('MATH', []):
    for lv in w['levels']:
        if w['mode'] == 'word':
            for t in lv['items']: addw(t)
        if w['mode'] in ('sentence', 'mix'):
            for s in lv['items']:
                sents[key(s)] = s.lower().capitalize() + '.'
                for t in s.split(): addw(t)
            for t in lv.get('sight', []): addw(t)
        if w['mode'] in ('story', 'place', 'compare', 'coin'):
            for it in lv['items']:
                s = it['prompt'] if isinstance(it, dict) else str(it)
                sents[key(s)] = s if s.endswith('?') or s.endswith('.') else s
                for t in s.replace('?', ' ').replace('.', ' ').replace(',', ' ').split(): addw(t)
for t in D['SIGHT'] + D.get('SIGHT2', []): addw(t)
for it in GEO.get('ITEMS', {}).values():
    addw(it.get('say') or it.get('name') or '')
    for part in str(it.get('say') or '').replace('-', ' ').split():
        addw(part)
SAY = {'i': 'I', 'a': 'a', 'wesley': 'Wesley', 'smore': "s'more", 'toastee': 'Toastee', 'read': 'read', 'live': 'live', 'lives': 'lives', 'dad': 'Dad', 'mom': 'Mom', 'doughnut': 'Doughnut', 'creeper': 'Creeper',
       'mackinac': 'Mackinaw', 'huron': 'Huron', 'tahquamenon': 'Tahquamenon', 'eiffel': 'Eiffel', 'antarctica': 'Antarctica'}
for k, v in SAY.items():
    if k in words: words[k] = v
SENT_FIX = {"wesley": "Wesley", "toastee": "Toastee", "i ": "I "}
for k, s in sents.items():
    s = s.replace(' i ', ' I ').replace('wesley', 'Wesley').replace('Wesley', 'Wesley').replace('toastee', 'Toastee').replace('blue kitty', 'Blue Kitty').replace('creeper', 'Creeper').replace('doughnut', 'Doughnut')
    if s.startswith('I '): pass
    sents[k] = s[0].upper() + s[1:]
SEM = asyncio.Semaphore(8)
async def tts(text, out, rate):
    for attempt in range(6):
        try:
            async with SEM:
                c = edge_tts.Communicate(text, VOICE, rate=rate); audio = bytearray()
                async for ch in c.stream():
                    if ch['type'] == 'audio': audio += ch['data']
            if not audio: raise RuntimeError('empty')
            open(out, 'wb').write(audio); return
        except Exception as e:
            print('retry', text, e, file=sys.stderr); await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError('failed ' + text)
def ff(args): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + args, check=True)
def pcm(src):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-f', 's16le', '-ac', '1', '-ar', '24000', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768
def trim(src, dst):
    a = pcm(src); sr = 24000; win = 240
    fr = np.array([np.sqrt(np.mean(a[i:i + win] ** 2)) for i in range(0, max(1, len(a) - win), win)]) + 1e-9
    db = 20 * np.log10(fr); idx = np.where(db > db.max() - 35)[0]
    s0 = max(0, idx[0] * win - int(.06 * sr)); s1 = min(len(a), (idx[-1] + 1) * win + int(.15 * sr))
    ff(['-ss', '%.3f' % (s0 / sr), '-t', '%.3f' % ((s1 - s0) / sr), '-i', src, '-af', 'afade=t=out:st=%.3f:d=0.05' % max(0, (s1 - s0) / sr - .05), '-ac', '1', '-ar', '24000', '-b:a', '48k', dst])
    b = pcm(dst)
    if len(b) < .15 * sr or np.abs(b).max() < .1: raise RuntimeError('trim check failed ' + dst)
FAILED = []
async def make(folder, k, text, rate='-5%', copy=None):
    dst = os.path.join(A, folder, k + '.mp3')
    if os.path.exists(dst) and not FORCE: return
    if copy and os.path.exists(copy): shutil.copy(copy, dst); return
    try:
        tmp = dst + '.raw.mp3'; await tts(text, tmp, rate); trim(tmp, dst); os.remove(tmp)
    except Exception as e: FAILED.append((folder, k, str(e))); print('FAIL', folder, k, e, file=sys.stderr)
async def main():
    for d in ['ln', 'ls', 'w', 's', 'n', 'p']: os.makedirs(os.path.join(A, d), exist_ok=True)
    jobs = []
    for l in D['LETTERS']:
        jobs.append(make('ln', l, l.upper(), '-10%', os.path.join(WR, 'ln', l + '.mp3')))
        jobs.append(make('ls', l, l, '-10%', os.path.join(WR, 'ls', l + '.mp3')))
    for k, t in words.items(): jobs.append(make('w', k, t, '-5%', os.path.join(WR, 'w', k + '.mp3')))
    for k, t in sents.items(): jobs.append(make('s', k, t, '-12%'))
    for i, t in enumerate(D['NUM_WORDS']): jobs.append(make('n', str(i), t.capitalize(), '-5%'))
    phrases = dict(D['PHRASES']); phrases.update(GEO.get('PHRASES') or {})
    GEO_SAY = {
        'geo_mackinac': 'Catch the Mackinaw Bridge!',
        'geoname_mackinac': 'Mackinaw Bridge!',
        'geo_huron': 'Catch Lake Huron!',
        'geoname_huron': 'Lake Huron!',
        'geo_tahqua': 'Catch Tahquamenon Falls!',
        'geoname_tahqua': 'Tahquamenon Falls!',
        'geo_eiffel': 'Catch the Eiffel Tower!',
        'geoname_eiffel': 'Eiffel Tower!',
        'fact_mackinac': 'The Mackinaw Bridge joins Michigan!',
        'fact_huron': 'Lake Huron has a mitten shape!',
        'fact_tahqua': 'Tahquamenon Falls are in Michigan!',
        'fact_eiffel': 'The Eiffel Tower is in Paris!'
    }
    phrases.update(GEO_SAY)
    for k, t in phrases.items(): jobs.append(make('p', k, t, '+0%'))
    await asyncio.gather(*jobs)
    have = lambda f: sorted(x[:-4] for x in os.listdir(os.path.join(A, f)) if x.endswith('.mp3'))
    man = {'voice': VOICE, **{f: have(f) for f in ['ln', 'ls', 'w', 's', 'n', 'p']}}
    open(os.path.join(A, 'manifest.js'), 'w').write('window.AUDIO_MANIFEST=' + json.dumps(man, separators=(',', ':')) + ';\n')
    print('FAILED', FAILED); print({f: len(v) for f, v in man.items() if f != 'voice'})
asyncio.run(main())
