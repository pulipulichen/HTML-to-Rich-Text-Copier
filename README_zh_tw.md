[English](./README.md) | [繁體中文](./README_zh_tw.md)

# HTML-to-Rich-Text-Copier

在瀏覽器中把貼上的 HTML 片段轉成可複製的 Rich Text。貼上 HTML、分析擷取的文字與圖片、預覽消毒後的結果，再複製到 Google 文件或電子郵件等編輯器。

- **線上網站**：[https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/](https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/)
- **專案規則**：[https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/rules/zh-tw.html](https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/rules/zh-tw.html)
- **儲存庫**：[https://github.com/pulipulichen/HTML-to-Rich-Text-Copier](https://github.com/pulipulichen/HTML-to-Rich-Text-Copier)

## 功能重點

- 直接貼上完整 HTML 片段或文件，不必上傳檔案
- 以 DOM 解析，不依賴來源網站的 CSS class 名稱
- 依閱讀順序擷取標題、段落、清單與表格文字
- 偵測 `img` 與 `picture` / `srcset` 圖片，並處理 `data-src` 等延遲載入屬性
- 預覽經過消毒，並與應用程式介面隔離
- **複製 Rich Text** 會在瀏覽器允許時同時寫入 `text/html` 與 `text/plain`
- 支援 English 與繁體中文介面
- 可安裝的 Progressive Web App

## 使用方式

1. 複製要重用的 HTML 原始碼。
2. 貼到輸入區。
3. 按下 **分析**，擷取文字與圖片。
4. 檢查分析清單、警告與預覽。
5. 按下 **複製 Rich Text**。
6. 貼到支援 Rich Text 的目標位置。

遠端圖片網址可能仍以外連方式保留。部分目標編輯器不會抓取或嵌入這些圖片。

## Progressive Web App

本專案是可安裝的 PWA。

- 圖示由 [`assets/icon.png`](./assets/icon.png) 產生。
- `manifest.json` 提供應用程式名稱、獨立顯示模式、主題色，以及一般與 maskable 圖示。
- `sw.js` 會快取應用程式介面，首次造訪後可離線載入。
- Service Worker 採網路優先與版本化快取，避免舊版資源長期無法更新。
- 安裝需要 HTTPS 或 localhost。是否出現安裝提示取決於瀏覽器與平台支援。
- 桌面版 Chrome 或 Edge 可使用網址列安裝圖示或瀏覽器選單。
- Android Chrome 可使用 **加到主畫面** 或安裝提示。

無論在瀏覽器分頁或已安裝的應用程式中，貼上、分析、預覽與複製功能都相同。

## 專案規則

正式規則存放在 [`docs/rules/`](./docs/rules/)，並發布到 GitHub Pages：

- English：[https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/rules/](https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/rules/)
- 繁體中文：[https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/rules/zh-tw.html](https://pulipulichen.github.io/HTML-to-Rich-Text-Copier/rules/zh-tw.html)

更新 Markdown 原稿並再次發布後，Pages 內容會跟著更新。

## 技術堆疊

- HTML、CSS 與原生 JavaScript
- 瀏覽器 DOMParser 與 Clipboard API
- Web App Manifest 與 Service Worker
- 以 Podman 執行的 Playwright E2E 測試

## 本機開發

以靜態檔案方式提供專案根目錄，再開啟 `http://localhost:8080`。

```bash
python3 -m http.server 8080
```

修改 `docs/rules/` 後，重新產生已發布的規則頁：

```bash
python3 scripts/build-rules.py
```

## E2E 測試

需要 Podman 與 `podman-compose`：

```bash
npm run start
```

此指令會執行 `podman compose up --build --exit-code-from test-runner`。
