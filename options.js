// 寄付ページのURL。
const DONATION_URLS = {
  kofi: "https://ko-fi.com/rel_fix",
  ofuse: "https://ofuse.me/f9357f40",
};

for (const [key, id] of [["kofi", "donate-kofi"], ["ofuse", "donate-ofuse"]]) {
  const link = document.getElementById(id);
  if (DONATION_URLS[key]) {
    link.href = DONATION_URLS[key];
  } else {
    link.removeAttribute("href");
    link.setAttribute("aria-disabled", "true");
    link.textContent += "（準備中）";
  }
}

// ボタン表示の切り替え。PiP側とウィンドウ内フルスクリーン側で独立に保存する。
for (const [id, key] of [["show-pip", "hpipShowButton"], ["show-windowed", "hwfShowButton"]]) {
  const checkbox = document.getElementById(id);
  chrome.storage.sync.get({ [key]: true }, (items) => { checkbox.checked = items[key]; });
  checkbox.addEventListener("change", () => chrome.storage.sync.set({ [key]: checkbox.checked }));
}

// ショートカットキーの変更。入力欄で押したキーを保存し、Backspaceで無効化する。
for (const [id, key, fallback] of [["key-windowed", "hwfKey", "w"], ["key-pip", "hpipKey", "p"]]) {
  const input = document.getElementById(id);
  const show = (value) => { input.value = value ? value.toUpperCase() : "（なし）"; };
  chrome.storage.sync.get({ [key]: fallback }, (items) => show(items[key]));
  input.addEventListener("keydown", (event) => {
    event.preventDefault();
    if (event.key === "Backspace" || event.key === "Delete") {
      chrome.storage.sync.set({ [key]: "" });
      show("");
      return;
    }
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
    const value = event.key.toLowerCase();
    chrome.storage.sync.set({ [key]: value });
    show(value);
  });
}
