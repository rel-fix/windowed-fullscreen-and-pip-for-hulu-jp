"""モックの Hulu プレーヤー構造で拡張を実ブラウザ検証する。
実ページの構造（2026-12-27 メインPCで確認）:
  .hulu-player > .hulu-player-container > .video-js > video
               > #vtt-overlay / .controlsContainer > button[name=fullScreen]
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright

EXT = str(pathlib.Path(__file__).resolve().parent.parent)
HTML = """<!doctype html><html><head><meta charset=utf-8><style>
 body{margin:0;height:2000px;background:#222}
 .hulu-player{position:relative;width:800px;height:450px;margin:100px auto;background:#000;overflow:hidden}
 .hulu-player-container,.video-js{width:100%;height:100%;position:relative}
 video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
 #vtt-overlay{position:absolute;inset:0}
 .controlsContainer{position:absolute;inset:0}
 .rightBtn{position:absolute;right:0;bottom:0;display:flex}
 ._player-control-button_x{width:54px;height:68px;background:none;border:0;color:#fff}
</style></head><body>
<div class="hulu-player">
  <div class="hulu-player-container"><div class="video-js"><video></video></div></div>
  <div id="vtt-overlay"></div>
  <div class="controlsContainer"><div class="rightBtn">
    <button type="button" class="_player-control-button_x" name="settings" aria-label="設定">⚙</button>
    <button type="button" class="_player-control-button_x" name="fullScreen" aria-label="フルスクリーン">⛶</button>
  </div></div>
</div>
<input id="search" value="">
</body></html>"""

def rect(page, sel):
    return page.evaluate("""sel => { const r = document.querySelector(sel).getBoundingClientRect();
        return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }""", sel)

with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(
        "", headless=False, viewport={"width": 1280, "height": 800},
        executable_path=os.environ.get("CHROME_BIN") or None,
        args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
    page = ctx.pages[0] if ctx.pages else ctx.new_page()
    page.route("https://www.hulu.jp/**", lambda r: r.fulfill(content_type="text/html", body=HTML))
    page.goto("https://www.hulu.jp/watch/1")
    page.wait_for_selector(".hwf-button")
    order = page.evaluate("""[...document.querySelector('.rightBtn').children]
        .map(c => c.getAttribute('aria-label'))""")
    assert order == ["設定", "ウィンドウ内フルスクリーン", "フルスクリーン"], order
    assert rect(page, ".hulu-player") == [233, 100, 800, 450], rect(page, ".hulu-player")

    page.click(".hwf-button")  # ボタンでON
    assert rect(page, ".hulu-player") == [0, 0, 1280, 800], rect(page, ".hulu-player")
    assert rect(page, "video") == [0, 0, 1280, 800]
    assert page.get_attribute(".hwf-button", "aria-pressed") == "true"
    page.keyboard.press("Escape")  # EscでOFF
    assert rect(page, ".hulu-player") == [233, 100, 800, 450]

    page.keyboard.press("w")  # WでON
    assert rect(page, ".hulu-player") == [0, 0, 1280, 800]
    page.keyboard.press("w")  # WでOFF
    assert rect(page, ".hulu-player") == [233, 100, 800, 450]

    page.focus("#search"); page.keyboard.type("w")  # 入力欄では効かない
    assert page.input_value("#search") == "w"
    assert rect(page, ".hulu-player") == [233, 100, 800, 450]
    ctx.close()
print("all ok")
