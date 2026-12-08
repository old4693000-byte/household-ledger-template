# 家庭記帳空白範本

把一筆「午餐 120 元」記進 Google Sheets，在手機日曆查到當天明細，再到月報看它歸入飲食開銷。這套繁中範本提供兩位成員的空白帳本、228 組預設分類，以及可自己部署的手機版。一個人也可以使用。

## 一筆支出怎麼入帳

```mermaid
flowchart TB
    accTitle: 一筆支出的記帳流程
    accDescr: 手機和 Agent 是兩種記帳方式。資料寫入同一份 Google Sheet 的成員明細，讀回確認後就能看日曆和月報。
    Start(["午餐 120 元，現金"])
    Start -->|手機版| Phone["填表並送出記帳"]
    Start -->|Agent| Agent["說「記一筆」，核對資料與查重"]
    Phone --> Ledger[("Google Sheets<br/>寫入對應成員的明細")]
    Agent --> Ledger
    Ledger --> Review["回讀確認<br/>在日曆和月報查看"]
    classDef start fill:#e6f2ef,stroke:#397d70,color:#173d37
    classDef data fill:#e9eff7,stroke:#456286,color:#172f49
    class Start,Review start
    class Ledger data
```

同一筆支出選一種方式記一次。回讀成功時，手機顯示「已寫入總表」，Agent 回覆「已記」。[看圖解使用指南](docs/圖解使用指南.md) · [另存流程圖 PNG](docs/images/ledger-flow.png)

## 手機版長這樣

<p>
  <img src="docs/images/mobile-entry.png" width="230" alt="手機記帳頁，顯示日期、金額、分類、帳戶和備註">
  <img src="docs/images/mobile-calendar.png" width="230" alt="手機日曆，選日期後查看當天的帳目和合計">
  <img src="docs/images/mobile-report.png" width="230" alt="手機報表，按支出大項顯示金額，可切換月報、年報與旅遊">
</p>

上圖來自隨包的互動示範，交易與金額皆為假資料。正式下載的試算表以 **0 筆帳目**開始。[看試算表與手機完整畫面](docs/成品導覽.md)

## 第一次來，從這裡開始

從 [GitHub Releases 最新版](https://github.com/old4693000-byte/household-ledger-template/releases/latest) 下載 `household-ledger-template-v…zip` 發行包並解壓縮，再選你現在想做的事。

| 我想做什麼 | 打開哪裡 | 會看到什麼 |
| --- | --- | --- |
| **先試玩** | 用瀏覽器開 `mobile/Index.html` | 用假資料記一筆、查日曆、看月報／年報／旅遊。開檔即可操作，重開頁面會重置示意資料。 |
| **建立自己的帳本** | [第一次使用](docs/第一次使用.md) | 用 Excel 或把範本轉成自己的 Google Sheet，跟著範例填第一列，看月報更新。 |
| **從手機記進自己的帳本** | [手機部署指引](docs/手機部署指引.md) | 用自己的 Google 帳號綁定總表，取得自己的手機記帳網址。 |

只想用 Excel 或 Google Sheets 手動記帳，可以從第二項開始，之後再部署手機版。

## 帳本能做什麼

- **記帳**有兩份成員明細，共用同一份總表。記帳填日期、大小類、金額和帳戶，備註選填。退款以同分類負金額沖回。
- **看支出**可在試算表查各成員和家庭合計、分類、預算剩餘及旅遊。手機依登入成員顯示日曆、月報、年報及行程支出。預算填寫與既有明細修改在試算表進行。
- **調整分類**可以建立自己的記帳選項，保留舊資料的分類對照，或把幾種不同細類合併到同一報表分類。[分類客製指南](docs/分類客製指南.md)
- **存查與備份**以自己的 Google Sheet 為正式帳本，匯出 Excel 放在 Drive 同步的地端資料夾。[記帳架構](docs/記帳架構.md)

需要核對各分頁和欄位的關係，可以看 [總表欄位與報表](docs/總表欄位與報表.md)。

## 分享給自己的 Agent

把資料夾位置、自己的試算表網址和成員分頁提供給具備所需權限的 Agent，再貼上下面這段。

> 請從我指定的資料夾讀取「第一次使用」和「總表欄位與報表」，使用我提供的 Google Sheets 帳本與成員分頁。當我說「記一筆」時，請核對日期、金額、大小類、付款帳戶和備註，查重後寫到對應分頁的空白明細列。保留 K–N 欄公式，回讀成功再回覆「已記」。欄位不明、疑似重複或寫入狀態不明時，先向我確認。查帳或單純貼資料時，以唯讀方式處理。
