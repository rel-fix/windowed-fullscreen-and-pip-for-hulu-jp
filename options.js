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
