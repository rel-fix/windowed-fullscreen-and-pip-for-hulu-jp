// ページ側（メイン世界）で動く。Hulu 側のプレーヤー（Video.js）は PiP に
// 入った直後に exitPictureInPicture() を呼んで小窓を閉じてしまうため、
// その呼び出しだけを止める。拡張機能側の終了操作は目印を立てて通す。
// 小窓の閉じるボタンはこの経路を通らない。
(() => {
  "use strict";
  const orig = document.exitPictureInPicture.bind(document);
  document.exitPictureInPicture = () =>
    document.documentElement.dataset.hpipAllowExit === "1"
      ? orig()
      : Promise.resolve();
})();
