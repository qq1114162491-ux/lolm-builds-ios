# iOS 原生 `.ipa` 独立安装包构建指南（方案二）

项目已完整生成并调校好 **Capacitor 原生 iOS Xcode 工程**（[ios/App/App.xcodeproj](file:///C:/Users/Administrator/.gemini/antigravity/scratch/lolm-builds/ios/App/App.xcodeproj)），包含：
- **1024×1024 纯不透明海克斯鎏金 AppIcon**（符合 Apple 规范，系统自动圆角无黑边）
- **#070B12 暗黑海克斯原生启动屏**（零白屏闪烁）与浅色状态栏（`@capacitor/status-bar`）
- **iOS 独立直连腾讯官方 7.3 接口 + 内置离线快照**（开启 `CapacitorHttp`，脱离电脑也可独立实时同步全英雄/装备/国服梯度与手游符文大乱斗）
- 支持 **iPhone 竖屏** 与 **iPad 侧拉悬浮窗（Slide Over）**

---

## 方式 A（最简单，Windows 免装 Git、免 Mac 一键拿 `.ipa`）

已为你写好纯 Node 自动化脚本 `scripts/cloud-build-ios.mjs`，**无需安装 Git，无需苹果电脑**，直接用 GitHub 免费的 `macos-15` 苹果云端机编译并把 `.ipa` 自动下载回本机 `release/` 目录：

1. 打开浏览器生成 1 个 GitHub Token（勾选 `repo` 和 `workflow` 两个权限）：
   https://github.com/settings/tokens/new?scopes=repo,workflow&description=LOLM-iOS-Build
2. 在 PowerShell 运行以下命令并按提示粘贴刚才的 Token：
   ```powershell
   cd "C:\Users\Administrator\.gemini\antigravity\scratch\lolm-builds"
   npm.cmd run ios:cloud-build
   ```
3. 脚本会自动：创建 GitHub 仓库 → 上传源码（约 690KB）→ 触发云端 Xcode 编译（约 3~5 分钟）→ **自动把成品下载到 `release\LOLM-iOS-IPA-Artifact.zip`**！
4. 解压拿到 `LOLM-峡谷出装圣典-iOS-unsigned.ipa`。

---

## 方式 B（浏览器手动上传源码包触发编译）

若不想使用 Token，也可以直接用已打好的纯净源码包 `release\lolm-builds-ios-cloud-src.zip`（692 KB）：
1. 在 GitHub 新建一个公开仓库（公开库 Actions macOS 构建免费）。
2. 将压缩包解压后全部上传到仓库根目录（确保 `.github/workflows/build-ios.yml` 存在）。
3. 进入仓库 **Actions** 页面 → 点击 **Build iOS IPA (LOLM 峡谷出装圣典)** → 等待编译绿灯后在页面底部下载 `LOLM-iOS-IPA`。

---

## 方式 C（如果你有 Mac 电脑）

把整个目录（或 `release\lolm-builds-ios-cloud-src.zip`）拷到 Mac 上执行：
```bash
npm install
npm run build
npx cap sync ios
npx cap open ios
```
在 Xcode 中选自己的 Apple ID 签名并连接 iPhone，点 Run（▶）即可直装真机。

---

## 拿到 `.ipa` 后如何安装到 iPhone / iPad？
- **巨魔商店（TrollStore，iOS 14~17.0 支持）**：AirDrop / 微信传到手机 → 用 TrollStore 打开直接永久免签安装，永不掉签！
- **标准未越狱 iPhone（任意 iOS 版本）**：在 Windows 电脑用 **Sideloadly**、**AltStore** 或 **爱思助手（IPA 签名）**，登录自己的 Apple ID 签入并安装到手机（免费个人 Apple ID 每 7 天续签一次，拥有开发者证书则 1 年有效）。
