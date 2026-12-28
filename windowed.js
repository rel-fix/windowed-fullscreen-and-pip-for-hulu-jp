// ウィンドウ内フルスクリーン専用。PiP側（pip.js）とはコードを共有しない。
// 小さい重複（ボタン差し込み・キー判定・設定読み取り）は、片方だけ直せるよう意図的に持つ。
(() => {
  "use strict";

  const ROOT_CLASS = "hwf-on";
  const BUTTON_CLASS = "hwf-button";
  let savedScrollY = null;
  let showButton = true;
  let hotkey = "w";

  const player = () => document.querySelector(".hulu-player");
  const isOn = () => document.documentElement.classList.contains(ROOT_CLASS);

  function setOn(on) {
    if (on === isOn()) return;
    if (on) {
      if (!player()) return;
      savedScrollY = window.scrollY;
      document.documentElement.classList.add(ROOT_CLASS);
    } else {
      document.documentElement.classList.remove(ROOT_CLASS);
      if (savedScrollY != null) {
        window.scrollTo(0, savedScrollY);
        savedScrollY = null;
      }
    }
    syncButton();
  }

  const toggle = () => setOn(!isOn());

  function syncButton() {
    const button = document.querySelector(`.${BUTTON_CLASS}`);
    if (!button) return;
    button.setAttribute("aria-pressed", String(isOn()));
    const keyLabel = hotkey ? ` (${hotkey.toUpperCase()}${isOn() ? " / Esc" : ""})` : isOn() ? " (Esc)" : "";
    button.title = (isOn() ? "ウィンドウ内フルスクリーンを終了" : "ウィンドウ内フルスクリーン") + keyLabel;
  }

  // 四隅の枠＋中央の画面、という絵で「ウィンドウの中で全画面」を表す。
  const ICON = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em"
         viewBox="0 0 50 50" fill="none" stroke="currentColor"
         stroke-width="4" stroke-linecap="round" aria-hidden="true">
      <path d="M4 16V6a2 2 0 0 1 2-2h10M34 4h10a2 2 0 0 1 2 2v10M46 34v10a2 2 0 0 1-2 2H34M16 46H6a2 2 0 0 1-2-2V34"/>
      <rect x="15" y="17" width="20" height="16" rx="2" fill="currentColor" stroke="none"/>
    </svg>`;

  function ensureButton() {
    if (!showButton) {
      document.querySelector(`.${BUTTON_CLASS}`)?.remove();
      return;
    }
    if (document.querySelector(`.${BUTTON_CLASS}`)) return;
    // フルスクリーンボタンは name="fullScreen"。その左隣へ差し込む。
    const fullscreenButton = document.querySelector('button[name="fullScreen"]');
    if (!fullscreenButton || !player()) return;

    const button = document.createElement("button");
    button.type = "button";
    // 既存ボタンと同じクラスを付け、大きさと余白を Hulu 側の見た目に合わせる。
    button.className = `${fullscreenButton.className} ${BUTTON_CLASS}`;
    button.setAttribute("aria-label", "ウィンドウ内フルスクリーン");
    button.innerHTML = ICON;
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggle();
    });
    fullscreenButton.before(button);
    syncButton();
  }

  function onKeydown(event) {
    const target = event.target;
    const editing =
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
    if (editing) return;

    if (event.key === "Escape" && isOn() && !document.fullscreenElement) {
      // 本物の全画面中は Hulu／ブラウザ側の Esc に任せ、ここでは触らない。
      event.preventDefault();
      event.stopPropagation();
      setOn(false);
      return;
    }
    if (
      hotkey && event.key.toLowerCase() === hotkey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      event.stopPropagation();
      toggle();
    }
  }

  // 話数切り替えなどでプレーヤーが作り直されてもボタンを付け直す。
  // プレーヤー自体が消えたら、広げた状態も解除する。
  const observer = new MutationObserver(() => {
    if (isOn() && !player()) setOn(false);
    ensureButton();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  document.addEventListener("keydown", onKeydown, true);
  chrome.runtime.onMessage.addListener((message) => {
    if (message?.type === "hwf-toggle") toggle();
  });
  chrome.storage.sync.get({ hwfShowButton: true, hwfKey: "w" }, (items) => {
    showButton = items.hwfShowButton;
    hotkey = items.hwfKey;
    ensureButton();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    if (changes.hwfShowButton) {
      showButton = changes.hwfShowButton.newValue;
      ensureButton();
    }
    if (changes.hwfKey) {
      hotkey = changes.hwfKey.newValue;
      syncButton();
    }
  });
  ensureButton();
})();
