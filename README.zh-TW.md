# HTYF Skills

[English](README.md#english) · [简体中文](README.md#中文) · **繁體中文**

將既有小程式、應用、Taro 專案或 Godot、Cocos Creator 遊戲遷移到紅糖雲服，並在原始碼更新後繼續增量同步。此儲存庫提供 AI 執行規則，與負責建立、建置及偵錯的 CLI 分開安裝。

## 安裝

安裝器需要 Node.js 18.11.0 以上；CLI 需要 Node.js **22.13.0 以上**。將儲存庫複製到來源專案之外：

```sh
git clone https://github.com/htyf-mp-community/htyf-skills.git
cd htyf-skills
node scripts/install.mjs --help --lang zh-TW
node scripts/install.mjs --project /absolute/path/to/source-project --lang zh-TW --dry-run
node scripts/install.mjs --project /absolute/path/to/source-project --lang zh-TW
```

預設安裝到專案的 `.agents/skills/htyf-migration`，適用 Codex。Claude Code 使用 `--agent claude`，安裝到 `.claude/skills`；Cursor 使用 `--agent cursor`，安裝到 `.cursor/skills`。完整目錄包含規則、流程與代理設定；僅複製 `SKILL.md` 會遺失參考檔案。安裝器不覆寫既有安裝，包含符號連結。`--dry-run` 只顯示目的地，不寫入檔案。

安裝後在來源專案中開啟新的 AI 工作階段，確認已找到 `htyf-migration`。語言優先順序為 `--lang`、`HTYF_LANG`、`LC_ALL`、`LC_MESSAGES`、`LANG`，無法辨識時使用英文。

## 開始遷移

```text
使用 $htyf-migration，將目前專案的全部功能遷移到 HTYF。
目標使用目前專案下的 HTYF/，保留來源檔案。
先盤點功能，再使用官方範本逐項遷移。以繁體中文回報結果。
產品介面與文件支援 English、简体中文、繁體中文；驗證切換與錯誤狀態。
完成後回報實際測試結果、差異與未完成項目。
```

預設應用目標是 React Native；明確指定 Taro 時保留其多平台架構。Godot 使用 `game` 範本與 Godot 4.7；Cocos Creator 使用 `cocos` 範本與 Creator 3.8.8，分別匯出 iOS、Android 原生資源。

後續更新時要求「依上次來源基準增量遷移，重用既有 HTYF 目標」，避免重新初始化而覆蓋既有適配。

## 驗收與交付

逐項確認頁面、路由、互動、資料、權限、載入、空白與失敗狀態，以及膠囊和安全區。建置成功不等於實機功能驗證完成。原生能力缺口、未部署資源與未執行的實機測試，都必須列入報告。

目標文件提供英文、簡體中文、繁體中文等效說明；開頭包含預覽／分享連結、持久保存的 QR 圖片，以及下載紅糖雲服、掃描加入和開啟專案的步驟。先將資源與設定上傳至實際 URL，才可供遠端使用；建置本身不會發布。

- [執行入口](skills/htyf-migration/SKILL.md)
- [遷移規則](skills/htyf-migration/references/migration-rules.md)
- [國際化與語言規則](skills/htyf-migration/references/internationalization.md)
- [CLI 流程](skills/htyf-migration/references/cli-workflow.md)
- [Cocos 流程](skills/htyf-migration/references/cocos-workflow.md)

## 開發

```sh
npm test
```

[官網與文件](https://mp.dagouzhi.com) · [CLI](https://github.com/htyf-mp-community/htyf-cli) · [Taro](https://github.com/htyf-mp-community/htyf-taro)
