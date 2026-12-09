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
   - `data.acts[]`：ほかの運動。`{date, type, min}`。type は weights / hiit / cardio / sport / mobility。
   - `data.profile`：`{bw, sex}`。

## 設計で変えないこと
- 音は機械式の tick とベル。電子音は却下済み。
- 設定項目を増やさない。Quest は全身約30分の3つ（A Squat / B Deadlift / C Bench）だけ。上半身（胸・背中・肩）寄り。
  1周＝A・B・Cを好きな順に。済んだものは DONE、3つ済んだら次の周。5つの測定種目を全部どこかに含める。
- セット数と休憩は筋肉の大きさで決まる（`cls`）。脚の重い種目は4セット・90秒、上半身の多関節は4セット・75秒、
  小さい筋肉は3セット・45秒。TRAIN の SETS / REST は「脚の重い種目の値」で、他はそこから導く。
- タイマーは種目ごとに READY 画面で止まる（時計は動かない）。丸い START → 10秒 → セット。種目名と重さは常時表示。
  READY 画面の SWAP で同じ狙いの別種目に替えられる（`ALT`）。種目間の自動カウントダウンは廃止済み。
- 日本語の文言は「体のどこを・どうする」を平叙文で書く。英語の比喩の直訳（床を割る、オレンジを潰す等）は却下済み。
  日本語は細いウェイト（本文400、cueだけ600）＋ palt。800 は使わない。
- 種目の最終セットが終わるたびに EASY / GOOD / HARD を大きく1タップで聞く（次回の重さを各ボタンに出す）。
- 完了画面は CLEAR（3本そろえば ROUND CLEAR、途中終了は LOGGED）、白いフラッシュとチェック、日本語の一言、TIME / SETS / WORKOUT #n。
- ほかの運動（F45など）は種類5つ（Weights / HIIT / Cardio / Sport / Mobility）と分数だけ記録。週3回・カレンダー・Momentum に数え、段位には数えない。
- LOG：一番上に今の段（名前・情景の説明・次の段まで%・GOAL）、次に Obsidian の GROWTH 名言集から鍛錬・継続の名言41個（毎日替わる。決まった順で1日1つ進み、41日で一巡するまで同じものは出ない）、
  5週のカレンダー（クエスト＝白丸に A/B/C、ほかの運動と測定＝輪に頭文字）と累計・「n回、なりたい自分に投票した」。その下に Momentum。
  身体の図は「むしろ邪魔」で 12/9 に廃止。旧 Condition（±スコア）も却下済み。
- LOG の Momentum は 0〜100 のタンク（1回 +35、1日 −8）。横軸は日付。
- 成長の物差しは1本だけ：ジムでの呼ばれ方の10段（Noob→Newbie→Lifter→Gym Rat→Gym Bro→Swole→Tank→Beast→Gigachad→
  Olympian）。本人の選択（12/9）。最上段は神格化（本人の発案）＝オリンポスの神々と Mr. Olympia のかけ言葉。Absolute Unit は「上がらない」で却下、Final Boss・Gym God から差し替え。
  各段に「その段の暮らしの情景」を1文。段の中は % で進む。I→X の刻みは「Recruit X は微妙」で廃止。
  これまでに却下：Lv1→10、Beginner/Novice、TOP n%、相撲の番付、闘士と神話（Mortal→Titan）、動物（Pup→Silverback）、スーパーヒーロー（Hawkeye→Hulk、一度入れて差し替え）。別の呼び名を画面に足さない。
  内部の物差しは「鍛えている人の上位何%か」（種目ごとに 1RM÷体重 を基準表で補間、5種目平均）。段の境目は STAGES。
  結果画面の Ladder に YOU と GOAL を置く。
  半年目標は測定から自動（真ん中より下は+25%、上位20%まで+12%、以上+6%、182日後）で `profile.goal`。
  練習でも位置が動く（全セット完了・HARD以外なら 1RM ≥ 重さ÷0.70）。
- 説明文は足さない。やり方はタイル長押しのカードに寄せる。
- 記録画面のカレンダーは5週の1つだけ。表は増やさない。
