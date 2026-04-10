<div align="center">
  <h1>💻 Mac RDP</h1>
  <p>一款使用 Tauri 和 React 打造的現代化高效能遠端桌面用戶端。</p>
  
  <p>
    <a href="https://tauri.app/"><img src="https://img.shields.io/badge/Tauri-v2-24C8DB?logo=tauri&style=flat-square" alt="Tauri"></a>
    <a href="https://reactjs.org/"><img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&style=flat-square" alt="React"></a>
    <a href="https://www.rust-lang.org/"><img src="https://img.shields.io/badge/Rust-Ready-black?logo=rust&style=flat-square" alt="Rust"></a>
    <img src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square" alt="License: MIT">
  </p>

  <p>
    <a href="./README.md">English</a> | <b>繁體中文</b>
  </p>
</div>

---

## 📌 關於專案

**Mac RDP** 是一款開源的遠端桌面協定 (RDP) 用戶端，**專為 macOS 獨家打造**，旨在提供流暢、原生的操作體驗。核心效能與網路協定處理利用 [Tauri](https://tauri.app/) 和 [Rust](https://www.rust-lang.org/) 建構，介面則透過 [React](https://react.dev/) + [Vite](https://vitejs.dev/) 提供絲滑順暢的開發與使用者體驗。

## ✨ 特色

- **極致效能**: 採用 Rust 後端處理高效能桌面串流。
- **輕量化體積**: 採用 Webview 驅動，取代龐大的 Electron 架構。
- **原生體驗**: 支援原生的系統選單、視窗管理及作業系統快捷鍵。
- **現代化設計**: 簡潔、直覺的 React 使用者介面。

<p align="center">
  <img src="images/demo01.png" alt="Mac RDP Screenshot" width="800">
</p>


---

## 🚀 快速上手

### 開發環境需求

在開始之前，請確保您的開發環境已安裝：
- [Node.js](https://nodejs.org/en/) (v24+)
- [pnpm](https://pnpm.io/) (推薦使用的套件管理器)
- [Rust & Cargo](https://rustup.rs/) (編譯 Tauri 後端所需)

### 安裝步驟

1. **複製原始碼：**
   ```bash
   git clone https://github.com/junminhong/mac-rdp.git
   cd mac-rdp
   ```

2. **安裝依賴套件：**
   ```bash
   pnpm install
   ```

3. **啟動開發模式：**
   ```bash
   pnpm tauri dev
   ```
   > 此指令將會編譯 Rust 後端並啟動 Vite 開發伺服器，完成後會自動彈出應用程式視窗。

---

## 📦 發布與打包

若要建立正式發布版本（例如 macOS 的 `.app` 應用程式包或 `.dmg` 安裝檔）：

```bash
pnpm tauri build
```
打包完成後，您可以在 `src-tauri/target/release/bundle/` 資料夾內找到產生的安裝檔。

---

## 🛠️ 技術棧

- **前端**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vitejs.dev/)
- **後端 / 核心**: [Tauri](https://tauri.app/), [Rust](https://www.rust-lang.org/)
- **套件管理**: [pnpm](https://pnpm.io/)

---

## 🤝 參與貢獻

歡迎任何形式的貢獻、問題回報以及新功能許願！

1. Fork 此專案
2. 建立您的功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交變更 (`git commit -m 'Add some AmazingFeature'`)
4. 推送至分支 (`git push origin feature/AmazingFeature`)
5. 建立 Pull Request

---

## 📝 授權條款

本專案採用 MIT License。詳細資訊請參見 `LICENSE` 檔案。
