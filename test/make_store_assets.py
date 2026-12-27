"""ストア掲載用スクリーンショット（1280x800）をモック画面で作る。
実作品の映像やHuluの画面そのものは使わない。"""
import os, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
EXT = str(ROOT)
OUT = ROOT / "store-assets"
HTML = """<!doctype html><html><head><meta charset=utf-8><style>
 body{margin:0;height:1600px;background:#14181d;color:#e8ecef;font-family:sans-serif}
 header{height:56px;display:flex;align-items:center;padding:0 28px;font-size:20px;font-weight:700}
 .hulu-player{position:relative;width:960px;height:540px;margin:24px auto;background:#000;overflow:hidden;border-radius:6px}
 .hulu-player-container,.video-js{width:100%;height:100%;position:relative}
 .scene{position:absolute;inset:0;background:linear-gradient(135deg,#0f3d2e,#1ce783 55%,#0b1210)}
 .scene::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);
   border-left:64px solid rgba(255,255,255,.92);border-top:38px solid transparent;border-bottom:38px solid transparent}
 #vtt-overlay{position:absolute;inset:0}
 .controlsContainer{position:absolute;inset:0}
 .bar{position:absolute;left:0;right:0;bottom:0;height:64px;display:flex;align-items:center;
   justify-content:space-between;padding:0 14px;background:linear-gradient(transparent,rgba(0,0,0,.75))}
 .rightBtn{display:flex}
 ._player-control-button_x{width:54px;height:64px;background:none;border:0;color:#fff;font-size:22px}
 .caption{position:absolute;left:0;right:0;bottom:76px;text-align:center;font-size:24px;
   text-shadow:0 1px 4px #000}
</style></head><body>
<header>動画ページ（イメージ）</header>
<div class="hulu-player">
  <div class="hulu-player-container"><div class="video-js"><div class="scene"></div></div></div>
  <div id="vtt-overlay"><div class="caption">字幕も一緒に広がります</div></div>
  <div class="controlsContainer"><div class="bar">
    <button type="button" class="_player-control-button_x" aria-label="一時停止">❚❚</button>
    <div class="rightBtn">
      <button type="button" class="_player-control-button_x" name="settings" aria-label="設定">⚙</button>
      <button type="button" class="_player-control-button_x" name="fullScreen" aria-label="フルスクリーン">⛶</button>
    </div>
  </div></div>
</div>
</body></html>"""

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(
        "", headless=False, viewport={"width": 1280, "height": 800},
        executable_path=os.environ.get("CHROME_BIN") or None,
        args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    page = ctx.pages[0] if ctx.pages else ctx.new_page()
    page.route("https://www.hulu.jp/**", lambda r: r.fulfill(content_type="text/html", body=HTML))
    page.goto("https://www.hulu.jp/watch/1")
    page.wait_for_selector(".hwf-button")
    page.screenshot(path=str(OUT / "screenshot-1-before.png"))
    page.click(".hwf-button")
    page.wait_for_timeout(300)
    page.screenshot(path=str(OUT / "screenshot-2-windowed.png"))
    ctx.close()
print("screenshots ok")
