# ENIGMA 個人網站

## 更新《二六年，四月二十的謀殺日》

直接把每章文字貼進 `二六年，四月二十的謀殺日/章節/第一章.txt`、`第二章.txt` 等檔案。新增章節時依序新增同名文字檔即可。也可以建立 `第三章/正文.txt` 這樣的資料夾。文字檔請使用 UTF-8，段落與換行會保留。

將變更上傳到 GitHub 的 `main` 分支後，GitHub Actions 會產生章節頁並重新發佈。空白章節和還沒新增的章節會顯示原本的 404 頁面。章節列表至少顯示前 34 章，並會隨更新延伸。閱讀頁會自動顯示上一章、下一章和章節列表。

## 修改文字

請直接用文字編輯器改 `dist/content/` 裡的 `.txt` 檔。每個檔案只放正文；空一行就會分成下一段。維持 UTF-8 編碼，不用碰 HTML、CSS 或 JavaScript。

已分開的內容檔：

- `home/`：首頁標題、自介、戲圈資訊與聯絡文字
- `themes/`：題材名稱與介紹
- `portfolio/`：作品標題與摘要
- `articles/`：文章全文；`murder.txt` 目前留空，待補上原稿

網站保留多頁結構。頁面 HTML 在 `dist/`，樣式在 `dist/style.css`，互動在 `dist/site.js`。

## Python 後端

本機需要 Python 3，不需另外安裝套件：

```bash
python3 server.py
```

接著開啟 `http://localhost:8000`。Python 伺服器提供 `/api/content/...` 文字 API，前端也可直接讀取 `/content/...` 的純文字檔，因此靜態網站照樣能顯示你更新的內容。

## 上傳 GitHub

把 `sites/enter-cloud-enigma/` 整個資料夾放進 GitHub 專案。文字內容直接編輯 `dist/content/`，不用調整格式。GitHub Pages 可直接發布 `dist/`；若使用 Python 主機，啟動指令是 `python3 server.py`。

目前連到 Codex Sites 的發布是靜態主機，無法在遠端執行 Python。Python 後端檔案已備好，可在本機或支援 Python 的主機執行；靜態發布仍能直接讀取同一批文字檔。
