# Image Studio

浏览器本地运行的图片与 PDF 工作台：导入、矫正、裁剪、批量扫描、动态排版及 PDF 导出。

## 快速运行

```sh
git clone https://github.com/hanwenzhong-ht/image-studio.git
cd image-studio
python3 -m http.server 8765 --directory dist
```

打开 http://localhost:8765 。无需构建或安装 npm 依赖。PDF.js 使用 ES modules，请勿用 `file://` 直接打开。建议使用现代桌面浏览器。

## 当前功能

- 图片与 PDF 混合导入，PDF 按页选择；JPG、PNG、WebP、BMP、GIF 首帧。
- 画板拖入、动态行布局、跨行移动、每页 1–12 行（默认 1 行）。
- 自由锚点、裁剪/矫正切换、四角透视与边缘辅助展平、双页折痕处理。
- 中心缩放、平移、旋转翻转并保留选区、输出比例、取景偏移和扫描滤镜。
- 自动边缘建议、选中素材批量旋转/扫描/矫正；样本预览、暂停/继续、停止、失败重试及手动结果保护。
- 150/300 DPI PDF 导出，低有效分辨率提示；未编辑 PDF 尽量保留矢量。
- 确认即应用并保存、IndexedDB 草稿恢复、JSON 项目备份/追加恢复、多标签页冲突提醒。

## 数据与边界

素材处理在浏览器本地完成。草稿属于当前站点和浏览器，清除网站数据会丢失草稿，请用项目备份保留重要工作。

自动边缘识别采用多阈值、明暗双极性区域与边缘评分的启发式算法，复杂背景或低对比度时仍需人工检查。复杂曲面不能保证完全展平。编辑最长边限制 3200 像素；高 DPI 不会恢复原图缺失的细节。大文件素材和历史仍会占用内存。

**尚未实现**：专用 HEIC/TIFF 解码、OCR、水印。设计图中的这些标注不代表已实现能力。

## 文档

- [Netlify、域名、HTTPS 与发布维护](docs/NETLIFY_DEPLOYMENT.md)

- [免费版与会员版规划](docs/PRICING_PLAN.md)
- [使用指南](docs/USER_GUIDE.md)
- [架构、测试与维护](docs/DEVELOPMENT.md)
- [蓝白视觉方向与批量工作流提案](docs/DESIGN_AND_WORKFLOW.md)
- [第三方依赖](THIRD_PARTY_NOTICES.md)

## 验证

```sh
node tests/layout.test.cjs
node tests/editor-interaction.test.cjs
node tests/boundary.test.cjs
node tests/detect.test.cjs
node tests/scan.test.cjs
```

GitHub Actions 执行语法与算法测试。这些不能替代浏览器上传、下载、拖拽和 IndexedDB 恢复测试。

v8 已采用蓝白工作台：素材处理与 PDF 排版分区，工作线程执行批量图像处理，状态筛选帮助审核批量结果。产品名称统一为 **Image Studio**。
