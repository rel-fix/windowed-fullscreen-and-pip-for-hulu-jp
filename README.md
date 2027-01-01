<div align="center">

# Windowed Fullscreen & PiP for Hulu.jp

[![version](https://img.shields.io/badge/version-0.2.1-blue)](https://github.com/rel-fix/windowed-fullscreen-and-pip-for-hulu-jp/releases)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
[![Ko-fiで寄付する](https://img.shields.io/badge/Ko--fi-%E5%AF%84%E4%BB%98%E3%81%99%E3%82%8B-FF5E5B?logo=kofi&logoColor=white)](https://ko-fi.com/rel_fix)
[![OFUSEで応援する](https://img.shields.io/badge/OFUSE-%E5%BF%9C%E6%8F%B4%E3%81%99%E3%82%8B-FF8C42)](https://ofuse.me/f9357f40)

</div>

Hulu.jp のプレーヤーを、OS の全画面にせずブラウザウィンドウいっぱいに広げる表示と、
ピクチャー・イン・ピクチャーの小窓表示を切り替える Chrome／Brave／Edge 拡張（Manifest V3）。

![通常表示](store-assets/screenshot-1-before.png)
![ウィンドウ内フルスクリーン](store-assets/screenshot-2-windowed.png)
![ピクチャー・イン・ピクチャー](store-assets/screenshot-3-pip.png)

## 機能

| 機能 | 操作 | 備考 |
|---|---|---|
| ウィンドウ内フルスクリーン | ボタン／<kbd>W</kbd>／ツールバーアイコン | 字幕・コントロールも一緒に広がる |
| ピクチャー・イン・ピクチャー | ボタン／<kbd>P</kbd> | 小窓に字幕は表示されない |
| ウィンドウ内フルスクリーンの解除 | <kbd>Esc</kbd>／同じ操作 | 元のスクロール位置に戻る |
| ピクチャー・イン・ピクチャーの解除 | ボタン／<kbd>P</kbd>／小窓の閉じるボタン | 小窓を閉じて再生ページに戻る |
| ボタン表示・キーの変更 | オプションページ | ボタンは個別に表示／非表示、キーは変更・無効化可 |

映像は縦横比を保ったまま最大化され、余りは黒帯になる。
本物のフルスクリーン（<kbd>F</kbd>／フルスクリーンボタン）は従来どおり使える。
ウィンドウ内表示中に全画面へ入って <kbd>Esc</kbd> で戻ると、ウィンドウ内表示に戻る。

切り替えボタンはプレーヤー右下、設定とフルスクリーンの間に増えます
（左がピクチャー・イン・ピクチャー、右がウィンドウ内フルスクリーン）。

ピクチャー・イン・ピクチャーは、映像だけを常に手前に表示される小窓へ移す機能です。
他のタブや他のアプリを見ながら再生を続けられます。小窓はドラッグで移動でき、
大きさも変えられます。小窓には字幕と再生コントロールは表示されません
（字幕は Hulu.jp の画面側で描かれているため）。

## 入れ方

ストア版: [Chrome Web Store](https://chromewebstore.google.com/detail/lphhkakdcmlceoopkcmefkifpolnkekj) で公開中（v0.2.0。v0.2.1 は更新提出前）。
Microsoft Edge Add-ons は未公開。

手動で入れる場合:

1. `brave://extensions`（Chrome は `chrome://extensions`、Edge は `edge://extensions`）を開く
2. デベロッパーモードをオンにする
3. 「パッケージ化されていない拡張機能を読み込む」でこのフォルダを選ぶ
4. Hulu.jp の再生ページを再読み込みする

## 仕組み

![仕組み](mechanism.png)

- 対象は `https://www.hulu.jp/*` と `https://hulu.jp/*`
- ウィンドウ内フルスクリーンは `windowed.js`、ピクチャー・イン・ピクチャーは
  `pip.js` と、機能ごとにファイルを分けている
- Hulu.jp の再生ページでは `.hulu-player` の中に映像・字幕・コントロールが
  すべて入っており、内側の各層は親いっぱいに広がる。そのため切り替えは
  `.hulu-player` を表示領域いっぱいに固定する CSS の着脱だけで済む

<details>
<summary>確認記録</summary>

- 実ページで CSS の着脱を検証済み（プレーヤーが表示領域いっぱいに広がり、
  解除で元の位置・大きさに戻ること、再生が途切れないこと）
- `test/test_extension.py` は実ページと同じ構造のモックで拡張を読み込み、
  ボタン位置・ボタン／<kbd>W</kbd>／<kbd>Esc</kbd> の切り替え・入力欄で <kbd>W</kbd> が
  効かないことを Chromium で検証する
- Hulu.jp をアプリとしてインストールしたウィンドウでもボタンが動作することを
  実機確認済み
- 実ページ（DRM再生中）でピクチャー・イン・ピクチャーの小窓が開くことを
  2026-12-30に確認済み

</details>

## 既知の制限

- ショートカットキーの既定は <kbd>W</kbd> と <kbd>P</kbd>（Hulu の既存ショートカット
  Space／F／Esc／矢印／M／S と衝突しないため）。オプションページで変更できる
- ツールバーアイコンで切り替わるのはウィンドウ内フルスクリーンだけ
- Hulu 側が `.hulu-player` や `button[name="fullScreen"]` の名前を変えると
  ボタンが出なくなる。その場合は実ページを再確認してセレクタを直す

## 開発の応援

この拡張機能は無料です。役に立ったら寄付で応援いただけると助かります。

[![Ko-fiで寄付する](https://img.shields.io/badge/Ko--fi-%E5%AF%84%E4%BB%98%E3%81%99%E3%82%8B-FF5E5B?logo=kofi&logoColor=white)](https://ko-fi.com/rel_fix)
[![OFUSEで応援する](https://img.shields.io/badge/OFUSE-%E5%BF%9C%E6%8F%B4%E3%81%99%E3%82%8B-FF8C42)](https://ofuse.me/f9357f40)

## プライバシーと免責

データの収集や外部送信は行いません。権限は `storage` のみで、
ボタン表示とショートカットキーの設定保存にだけ使います。
詳細は [PRIVACY.md](PRIVACY.md) を参照してください。

本拡張機能は非公式であり、HJホールディングス株式会社およびHulu公式とは関係ありません。

## ライセンス

MIT License（[LICENSE](LICENSE)）
