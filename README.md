# 精緻美甲模擬器（網站版）

每個月做指甲前參考和試款的美甲模擬器：顏色自己搭配（全部同色／無名指跳色／逐指選色／漸層），配好自動呼叫 AI 生成真實手圖；也能上傳自己的手照，用 AI 把款式合成到手上。

這是照規格重新寫的獨立網站專案（Vite + React + TypeScript），不是任何平台空間的匯出。

## 功能

- 左右版面：左邊大手圖預覽（點按全螢幕放大，雙指縮放、拖曳、點兩下、按鈕倍率），右邊選項區
- 底部分頁：推薦／參考圖／每月／自訂／我的手／收藏
- 自訂子分類：甲型／膠色／漸層／配飾；亮面、霧面、珍珠光、貓眼、鏡面
- 逐指選色五指按鍵手機一次全部看得到
- 推薦款（含不顯黑挑色指南）、手形選擇（纖長／自然／圓潤／骨感）、膚色與背景快選
- 收藏與每月計畫存在瀏覽器 localStorage（免登入；換裝置不會同步）
- 配方快取：做過的款切回去立刻顯示；連續換色只生成最後一款

## 本機啟動

```bash
npm install
npm run dev
```

打開終端顯示的網址（通常 http://localhost:5173）。
本機 `npm run dev` 沒有後端 API，會顯示佔位預覽並提示設定金鑰，這是正常的。

## AI 生圖（重要）：預設免費額度

預設接 **Google Gemini 生圖模型**（`gemini-2.5-flash-image`），沒金鑰或額度用完時自動切到免金鑰免費備援，網站不會中斷。

### 申請免費金鑰（約 2 分鐘）
1. 到 **https://aistudio.google.com/apikey**，用 Google 帳號登入。
2. 按「Create API key」建立金鑰（申請本身免費）。
3. 把金鑰填到部署後台的環境變數 **`GEMINI_API_KEY`**（Vercel：Settings → Environment Variables；Netlify：Site settings → Environment variables），然後重新部署。
4. 本機測試則把 `.env.example` 複製成 `.env` 填入（`.env` 已被 gitignore，不會上傳 GitHub）。

### 免費額度用完會怎樣（老實說）
- Gemini 生圖模型在免費層的額度依帳號與地區而定，**可能很少、甚至為 0**（Google 定價頁目前把生圖模型列為免費層不提供，需升級付費層才有穩定額度）。申請到金鑰不保證生圖免費額度夠用。
- 額度用完或沒填金鑰時，`/api/generate` 會**自動切到 Pollinations 免費備援**（免金鑰、免註冊）：圖照樣生成，但流量限制較嚴、速度較慢、可能有浮水印，品質不如 Gemini。畫面下方會提示目前用的是備援。
- 「我的手」合成要傳你的手照，不走免費備援（隱私與效果），需要有額度的 `GEMINI_API_KEY`；額度不足時會顯示提示，不會亂扣費——沒綁付款方式就不會被收費。
- 想關閉備援（額度用完就顯示錯誤）：環境變數 `FREE_FALLBACK=none`。

### 之後換付費服務
兩條路，都不用改程式碼，只改環境變數：
- **Gemini 升級付費層**：在 AI Studio 把專案綁定付款方式升級，同一把 `GEMINI_API_KEY` 繼續用，費用按生成次數計。公開上線前建議在 Google Cloud 後台設預算上限，避免被刷爆。
- **換 OpenAI 相容服務**：設 `IMAGE_PROVIDER=openai`、`IMAGE_API_KEY=<金鑰>`，視需要改 `IMAGE_API_BASE_URL` 與 `IMAGE_MODEL`（預設 `gpt-image-1`，費用按次計）。

| 環境變數 | 說明 |
| --- | --- |
| `IMAGE_PROVIDER` | `gemini`（預設）／`pollinations`（只用免費備援）／`openai`（付費） |
| `GEMINI_API_KEY` | AI Studio 申請的 Gemini 金鑰 |
| `GEMINI_IMAGE_MODEL` | 預設 `gemini-2.5-flash-image` |
| `FREE_FALLBACK` | `pollinations`（預設）／`none` |
| `IMAGE_API_KEY` 等 | 換付費 OpenAI 相容服務時才需要 |

## 部署

### Vercel（推薦，含 AI 後端）
1. 把這個專案推上 GitHub。
2. 到 vercel.com 用 GitHub 登入，Import 這個 repo，Framework 選 Vite（通常自動偵測）。
3. 在專案 Settings → Environment Variables 設定 `GEMINI_API_KEY`（見上）。
4. Deploy，拿到公開網址。`api/` 會自動變成後端 API。

### Netlify（含 AI 後端需小改）
1. 推上 GitHub 後到 netlify.com Import repo，Build command `npm run build`，Publish directory `dist`。
2. 把 `api/generate.ts`、`api/composite.ts` 移到 `netlify/functions/`，改成 Netlify handler 格式（回傳 `{ statusCode, body }`），並加 redirect 把 `/api/*` 導到 `/.netlify/functions/:splat`。
3. 在 Site settings → Environment variables 設定金鑰後重新部署。

### GitHub Pages（只有前端，沒有 AI）
1. repo Settings → Pages → Source 選 GitHub Actions，或本機 `npm run build` 後把 `dist/` 推到 `gh-pages` 分支。
2. GitHub Pages 是純靜態主機，**沒有後端、不能藏金鑰**，所以 AI 生圖與合成不會運作，只會顯示佔位預覽。要 AI 功能請用 Vercel/Netlify。

## 上傳 GitHub 步驟

```bash
cd nail-simulator-website
git init
git add .
git commit -m "精緻美甲模擬器網站版"
git branch -M main
git remote add origin https://github.com/<你的帳號>/<repo>.git
git push -u origin main
```

推完後照上面選一個平台部署、設定 `GEMINI_API_KEY`，網站就有 AI 算圖了（沒填也會先用免費備援）。

## 之後可擴充

- 帳號登入與資料庫（收藏跨裝置同步）
- 參考圖 AI 解析（上傳款式圖自動套用）
- 生成次數限制／付費牆，控制生圖成本
