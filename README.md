# Windowed Fullscreen for Hulu.jp

Hulu.jp のプレーヤーを、OS の全画面にせずブラウザウィンドウいっぱいに広げる
Chrome／Brave／Edge 拡張（Manifest V3）。

![通常表示](store-assets/screenshot-1-before.png)
![ウィンドウ内フルスクリーン](store-assets/screenshot-2-windowed.png)

## 使い方

- プレーヤー右下、設定とフルスクリーンの間に増えるボタンで切り替え
- `W` キーでも切り替え、`Esc` で解除
- ツールバーの拡張アイコンでも切り替え（Hulu.jp のタブのみ）
- 本物のフルスクリーン（`F`／フルスクリーンボタン）は従来どおり使える。
  ウィンドウ内表示中に全画面へ入って `Esc` で戻ると、ウィンドウ内表示に戻る

映像は縦横比を保ったまま最大化され、余りは黒帯になる。字幕とコントロールも
一緒に広がる。解除すると元のスクロール位置に戻る。

## 入れ方

ストア版: Chrome Web Store / Microsoft Edge Add-ons（公開後にリンクを入れる）

手動で入れる場合:

1. `brave://extensions`（Chrome は `chrome://extensions`、Edge は `edge://extensions`）を開く
2. デベロッパーモードをオンにする
3. 「パッケージ化されていない拡張機能を読み込む」でこのフォルダを選ぶ
4. Hulu.jp の再生ページを再読み込みする

## 仕組みと確認記録

- 対象は `https://www.hulu.jp/*` と `https://hulu.jp/*`。権限の追加要求なし
  （コンテンツスクリプトとツールバーアイコンのみ。外部送信なし）
- Hulu.jp の再生ページでは `.hulu-player` の中に映像・字幕・コントロールが
  すべて入っており、内側の各層は親いっぱいに広がる
- そのため切り替えは `.hulu-player` を表示領域いっぱいに固定する CSS の
  着脱だけで済む
- `test/test_extension.py` は実ページと同じ構造のモックで拡張を読み込み、
  ボタン位置・ボタン／`W`／`Esc` の切り替え・入力欄で `W` が効かないことを
  Chromium で検証する

## 既知の制限

- ホットキーは `W` 固定（Hulu の既存ショートカット Space／F／Esc／矢印／M／S と
  衝突しないため）。変更したくなったら設定画面を足す
- Hulu 側が `.hulu-player` や `button[name="fullScreen"]` の名前を変えると
  ボタンが出なくなる。その場合は実ページを再確認してセレクタを直す

## 開発の応援

この拡張機能は無料です。役に立ったら寄付で応援いただけると助かります。

- Ko-fi: https://ko-fi.com/rel_fix
- OFUSE: https://ofuse.me/f9357f40

## プライバシーと免責

データの収集や外部送信は行いません。詳細は [PRIVACY.md](PRIVACY.md) を参照してください。

本拡張機能は非公式であり、HJホールディングス株式会社およびHulu公式とは関係ありません。

## ライセンス

MIT License（[LICENSE](LICENSE)）
