import os
from playwright.sync_api import sync_playwright
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':512,'height':512})
    pg.goto('file://'+R+'/tools/icons.html'); pg.wait_for_timeout(300); pg.locator('#c').screenshot(path=R+'/icons/icon-512.png'); b.close()
im=Image.open(R+'/icons/icon-512.png').convert('RGB')
for s in (192,180): im.resize((s,s),Image.LANCZOS).save(R+f'/icons/icon-{s}.png')
im.save(R+'/icons/icon-512.png'); print('ok')
