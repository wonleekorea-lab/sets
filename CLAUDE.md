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
- 設定項目を増やさない。Quest は全身約30分の3つ（A Squat / B Deadlift / C Bench）だけ。上半身（胸・背中・肩）寄り。
  1周＝A・B・Cを好きな順に。済んだものは DONE、3つ済んだら次の周。5つの測定種目を全部どこかに含める。
- セット数と休憩は筋肉の大きさで決まる（`cls`）。脚の重い種目は4セット・90秒、上半身の多関節は4セット・75秒、
  小さい筋肉は3セット・45秒。TRAIN の SETS / REST は「脚の重い種目の値」で、他はそこから導く。
- タイマーは種目ごとに READY 画面で止まる（時計は動かない）。丸い START → 10秒 → セット。種目名と重さは常時表示。
  READY 画面の SWAP で同じ狙いの別種目に替えられる（`ALT`）。種目間の自動カウントダウンは廃止済み。
- 日本語の文言は「体のどこを・どうする」を平叙文で書く。英語の比喩の直訳（床を割る、オレンジを潰す等）は却下済み。
  日本語は細いウェイト（本文400、cueだけ600）＋ palt。800 は使わない。
- LOG の一番上は身体の図（NOW＝白塗り、目標と先の段＝線画）。筋量は測定の位置から、体格は身長・体重から描く。
- LOG の Momentum は 0〜100 のタンク（1回 +35、1日 −8）。横軸は日付。旧 Condition（±スコア）は「わからない」で却下済み。
- 成長の物差しは1本だけ：闘士と神話の10段（Mortal→Recruit→Soldier→Spartan→Gladiator→Champion→Achilles→Hercules→Atlas→Titan）。
  各段は I→X と進んで次の段へ。Beginner/Novice、Lv、TOP n%、相撲の番付は却下済み。別の呼び名を画面に足さない。
  内部の物差しは「鍛えている人の上位何%か」（種目ごとに 1RM÷体重 を基準表で補間、5種目平均）。段の境目は STAGES。
  各段に「意味」と目安の重さを1行。結果画面の Ladder に YOU と GOAL を置く。
  半年目標は測定から自動（真ん中より下は+25%、上位20%まで+12%、以上+6%、182日後）で `profile.goal`。
  練習でも位置が動く（全セット完了・HARD以外なら 1RM ≥ 重さ÷0.70）。
- 説明文は足さない。やり方はタイル長押しのカードに寄せる。
- 記録画面にカレンダーや表を増やさない。
