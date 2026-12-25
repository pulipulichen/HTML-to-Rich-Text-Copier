# HTML-to-Rich-Text-Copier 專案規則

這些規則是本工具的公開正式說明，涵蓋 HTML 解析、不受信任內容消毒、Rich Text 複製，以及更新發布方式。

## 1. 目的

HTML-to-Rich-Text-Copier 會把貼上的 HTML 片段或文件轉成可複製的 Rich Text。使用者貼上 HTML、分析內容、檢查擷取的文字與圖片、預覽消毒後的結果，再複製到 Google 文件或電子郵件等編輯器。

## 2. 解析規則

- 使用瀏覽器 DOM 解析 HTML，不依賴來源網站的 CSS class 名稱。
- 同時接受 HTML 片段與完整 HTML 文件。
- 保留標題、段落、清單、表格、連結、強調與換行的閱讀順序。
- 偵測 `img` 與 `picture` 結構中的圖片。
- 圖片網址依序採用延遲載入屬性（例如 `data-src`、`data-srcset`）、`src`、`srcset`，以及 `picture > source[srcset]`。
- 若有替代文字與尺寸，予以保留。

## 3. 安全規則

貼上的 HTML 視為不受信任的輸入。

- 不執行指令碼或嵌入的作用中內容。
- 移除 `onclick`、`onerror` 等事件處理屬性。
- 連結與圖片只允許安全的網址協定，並拒絕 `javascript:` 等不安全網址。
- 預覽放在沒有指令碼權限的隔離 iframe 中。
- 預覽與剪貼簿匯出前都必須先消毒。

## 4. 剪貼簿規則

- 只有在使用者明確操作後才寫入剪貼簿。
- 瀏覽器支援時，同時寫入 `text/html` 與 `text/plain`。
- 瀏覽器不支援或權限失敗時，顯示清楚訊息。
- 遠端圖片網址可能仍以外連方式保留。目標編輯器不一定會抓取或嵌入這些圖片。

## 5. PWA 規則

- 可安裝應用程式以 `assets/icon.png` 作為圖示原稿。
- Web App Manifest 提供名稱、短名稱、啟動網址、獨立顯示模式、主題色、背景色，以及一般與 maskable 圖示。
- Service Worker 會快取應用程式介面以便離線載入，並以網路優先策略避免舊版資源長期無法更新。
- 安裝與 Service Worker 註冊需要 HTTPS 或 localhost。

## 6. 發布規則

- 規則原稿放在 `docs/rules/`。
- GitHub Pages 會依這些原稿發布可閱讀的規則網站。
- 專案 README 會連到已發布的規則。
- 更新規則原稿並再次發布後，Pages 內容會跟著更新。

## 7. 使用流程

1. 貼上完整 HTML 片段。
2. 按下 **分析**。
3. 檢查擷取的文字、圖片與警告。
4. 檢視消毒後的預覽。
5. 按下 **複製 Rich Text**。
6. 貼到支援 Rich Text 的目標位置。
