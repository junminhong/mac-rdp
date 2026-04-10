<div align="center">
  <h1>💻 Mac RDP</h1>
  <p>A modern, high-performance Remote Desktop client built with Tauri and React.</p>
  
  <p>
    <a href="https://tauri.app/"><img src="https://img.shields.io/badge/Tauri-v2-24C8DB?logo=tauri&style=flat-square" alt="Tauri"></a>
    <a href="https://reactjs.org/"><img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&style=flat-square" alt="React"></a>
    <a href="https://www.rust-lang.org/"><img src="https://img.shields.io/badge/Rust-Ready-black?logo=rust&style=flat-square" alt="Rust"></a>
    <img src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square" alt="License: MIT">
  </p>

  <p>
    <b>English</b> | <a href="./README.zh-TW.md">繁體中文</a>
  </p>
</div>

---

## 📌 About

**Mac RDP** is an open-source Remote Desktop Protocol (RDP) client designed **exclusively for macOS**, providing a seamless, native-feeling experience. Leveraging the power of [Tauri](https://tauri.app/) and [Rust](https://www.rust-lang.org/) for core performance and network protocol handling, and [React](https://react.dev/) + [Vite](https://vitejs.dev/) for a buttery-smooth developer and user experience.

## ✨ Features

- **Blazing Fast**: Uses Rust back-end to handle high-performance desktop streaming.
- **Small Footprint**: Powered by Webview, replacing electron with a much lighter alternative.
- **Native Experience**: Native OS menus, window management, and shortcuts.
- **Modern UI**: Clean and intuitive React-based user interface.

<p align="center">
  <img src="images/demo01.png" alt="Mac RDP Screenshot" width="800">
</p>


---

## 🚀 Getting Started

### Prerequisites

Before you start, make sure you have the following installed:
- [Node.js](https://nodejs.org/en/) (v24+)
- [pnpm](https://pnpm.io/) (Recommended package manager)
- [Rust & Cargo](https://rustup.rs/) (Required for compiling the Tauri backend)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/junminhong/mac-rdp.git
   cd mac-rdp
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Run in Development Mode:**
   ```bash
   pnpm tauri dev
   ```
   > This command will compile the Rust backend and start the Vite dev server. The app window will spawn automatically.

---

## 📦 Building for Production

To create a release build (e.g., an `.app` or `.dmg` file for macOS):

```bash
pnpm tauri build
```
Once the build is complete, you can find the generated installer inside `src-tauri/target/release/bundle/`.

---

## 🛠️ Tech Stack

- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vitejs.dev/)
- **Backend / Core**: [Tauri](https://tauri.app/), [Rust](https://www.rust-lang.org/)
- **Package Manager**: [pnpm](https://pnpm.io/)

---

## 🤝 Contributing

Contributions, issues, and feature requests are always welcome! 

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.
