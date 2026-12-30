// ピクチャー・イン・ピクチャー専用。ウィンドウ内フルスクリーン側（windowed.js）とはコードを共有しない。
// 小さい重複（ボタン差し込み・キー判定・設定読み取り）は、片方だけ直せるよう意図的に持つ。
(() => {
  "use strict";

  const BUTTON_CLASS = "hpip-button";
  let showButton = true;
  let hotkey = "p";
  const player = () => document.querySelector(".hulu-player");
  const video = () => document.querySelector(".hulu-player video");
  const isOn = () => document.pictureInPictureElement != null;

  function syncButton() {
    const button = document.querySelector(`.${BUTTON_CLASS}`);
    if (!button) return;
    button.setAttribute("aria-pressed", String(isOn()));
    const keyLabel = hotkey ? ` (${hotkey.toUpperCase()})` : "";
    button.title = (isOn() ? "ピクチャー・イン・ピクチャーを終了" : "ピクチャー・イン・ピクチャー") + keyLabel;
  }

  // Hulu 側のプレーヤー（Video.js）は PiP に入った直後に exitPictureInPicture() を
  // 呼んで小窓を閉じてしまう。ページ側（メイン世界）でその呼び出しだけを止める。
  // こちらの終了操作のときは目印を立てて通す。小窓の閉じるボタンはこの経路を通らない。
  function installExitGuard() {
    const script = document.createElement("script");
    script.textContent = `(() => {
      const orig = document.exitPictureInPicture.bind(document);
      document.exitPictureInPicture = () =>
        document.documentElement.dataset.hpipAllowExit === "1"
          ? orig()
          : Promise.resolve();
    })();`;
    document.documentElement.append(script);
    script.remove();
  }

  async function toggle() {
    try {
      if (isOn()) {
        document.documentElement.dataset.hpipAllowExit = "1";
        try {
          await document.exitPictureInPicture();
        } finally {
          delete document.documentElement.dataset.hpipAllowExit;
        }
        return;
      }
      const v = video();
      if (!v || !document.pictureInPictureEnabled) return;
      // Hulu 側が PiP 禁止属性を付けていた場合だけ外してから要求する。
      if (v.disablePictureInPicture) v.disablePictureInPicture = false;
      await v.requestPictureInPicture();
    } catch (error) {
      // DRM 側で拒否された場合は理由をボタンに残し、再生には触らない。
      const button = document.querySelector(`.${BUTTON_CLASS}`);
      if (button) button.title = `ピクチャー・イン・ピクチャーを開けませんでした: ${error.name}`;
      console.warn("[hulu-pip]", error);
    } finally {
      syncButton();
    }
  }

  // 大きな画面の右下に小さな画面、という絵で PiP を表す。
  const ICON = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em"
         viewBox="0 0 50 50" fill="none" stroke="currentColor"
         stroke-width="4" stroke-linejoin="round" aria-hidden="true">
      <rect x="4" y="8" width="42" height="34" rx="3"/>
      <rect x="26" y="26" width="16" height="12" rx="2" fill="currentColor" stroke="none"/>
    </svg>`;

  function ensureButton() {
    if (!showButton) {
      document.querySelector(`.${BUTTON_CLASS}`)?.remove();
      return;
    }
    if (document.querySelector(`.${BUTTON_CLASS}`)) return;
    const fullscreenButton = document.querySelector('button[name="fullScreen"]');
    if (!fullscreenButton || !player()) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = `${fullscreenButton.className} ${BUTTON_CLASS}`;
    button.setAttribute("aria-label", "ピクチャー・イン・ピクチャー");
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
    if (
      hotkey && event.key.toLowerCase() === hotkey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      player()
    ) {
      event.preventDefault();
      event.stopPropagation();
      toggle();
    }
  }

  document.addEventListener("keydown", onKeydown, true);
  document.addEventListener("enterpictureinpicture", syncButton, true);
  document.addEventListener("leavepictureinpicture", syncButton, true);

  const observer = new MutationObserver(ensureButton);
  observer.observe(document.documentElement, { childList: true, subtree: true });

  chrome.runtime.onMessage.addListener((message) => {
    if (message?.type === "hpip-toggle") toggle();
  });
  chrome.storage.sync.get({ hpipShowButton: true, hpipKey: "p" }, (items) => {
    showButton = items.hpipShowButton;
    hotkey = items.hpipKey;
    ensureButton();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    if (changes.hpipShowButton) {
      showButton = changes.hpipShowButton.newValue;
      ensureButton();
    }
    if (changes.hpipKey) {
      hotkey = changes.hpipKey.newValue;
      syncButton();
    }
  });
  installExitGuard();
  ensureButton();
})();
