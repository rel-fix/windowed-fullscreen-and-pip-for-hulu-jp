// ツールバーのアイコンを押したら、そのタブのコンテンツスクリプトへ切り替えを依頼する。
chrome.action.onClicked.addListener(async (tab) => {
  if (tab.id == null) return;
  try {
    await chrome.tabs.sendMessage(tab.id, { type: "hwf-toggle" });
  } catch {
    // Hulu.jp 以外のタブではコンテンツスクリプトが居ないので何もしない。
  }
});
