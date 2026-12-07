# SETS — 筋トレのインターバルタイマー（PWA）

単一HTMLのPWA。公開は GitHub Pages（`wonleekorea-lab/sets`、**公開リポジトリ**）。
push は本人が `git -C .../sets push origin main` で行う。

## 記録の正本と共有
- 正本は iPhone の localStorage（`sets.*`）。アプリは端末だけで完全に動く。
- **クラウド同期は SOKUGAN と同じ仕組み・同じアカウント**。Supabase の同じプロジェクトに `sets_state`
  テーブル（1ユーザー1行の JSONB、RLS、rev の楽観ロック）。定義は `supabase/schema.sql`。
- マージはアプリ側（`importSnap`）。セッションと測定は id で突き合わせ、新しい編集が勝ち、削除は墓標で残す。
  **上書きで解決しない**。
- `sets-config.js` に置けるのは公開してよい publishable（anon）キーだけ。service_role キーは置かない。

## 記録を読んで分析する（Claude 向け）
1. `node tools/fetch-records.js` を実行する。
   - このMacの環境変数 `SETS_SUPABASE_SERVICE_ROLE_KEY`（無ければ `SOKUGAN_SUPABASE_SERVICE_ROLE_KEY`）で読む。
   - 結果は `private/records.json`。`private/` は git 管理外（公開リポジトリのため）。
2. キーが無い、またはクラウドに行が無いときは、**数字を推測せずに**、本人に次のどちらかを頼む。
   - iPhone で LOG → Backup & sync → Cloud sync にサインインする。
   - BACKUP FILE で書き出したJSONをこのフォルダに置く。
3. データの形
   - `data.log[]`：セッション。`{date, mode, prog, work, rest, items:[{id, weight, sets, planned, feel, f}]}`。
     `feel` は 1=EASY、0=GOOD、−1=HARD。`f` はモードの重さ係数（Heavy 1.25、Light 0.9）。
   - `data.tests[]`：測定。`{date, bw, lifts:[{id, w, reps, e}]}`。`e` は Epley の推定1RM。
   - `data.profile`：`{bw, sex}`。

## 設計で変えないこと
- 音は機械式の tick とベル。電子音は却下済み。
- 設定項目を増やさない。Quest は全身40分の3つ（A Squat / B Deadlift / C Bench）だけ。
  1周＝A・B・Cを好きな順に。済んだものは DONE、3つ済んだら次の周。5つの測定種目を全部どこかに含める。
- ゲームの軸は「半年後の目標」。測定から各種目の目標1RM（Beginner/Novice +25%、Intermediate +12%、以上 +6%、
  2.5kg切り上げ、182日後）を `profile.goal` に作る。Lv は 1.0→10.0 を 0.5 刻み＝開始→目標の平均到達率。
  練習で上がる（全セット完了・HARD以外なら 1RM ≥ 重さ÷0.70）。目標達成か期限切れの後の再測定で次の目標。
- 説明文は足さない。やり方はタイル長押しのカードに寄せる。
- 記録画面にカレンダーや表を増やさない。
