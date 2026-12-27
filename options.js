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
