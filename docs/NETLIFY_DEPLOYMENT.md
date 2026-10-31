# Netlify 发布记录

日期：2026-11-01（Asia/Shanghai）。

- 生产项目：cute-gingersnap-3b100a
- 默认地址：https://cute-gingersnap-3b100a.netlify.app/
- 主域名：https://imgstudio.top/
- www 别名：www.imgstudio.top，Netlify 配置为跳转主域名。
- 控制台：https://app.netlify.com/projects/cute-gingersnap-3b100a/overview
- 首次部署 ID：6ae6186af27ff107777aaa5b
- 发布方式：通过 Netlify Drop 上传 dist 内容的 ZIP；不是 GitHub 自动发布。
- DNS 服务商：NameSilo，保留原 nameserver。
- 根域名：A，@ → 75.2.60.5（用户预先配置）。
- www：CNAME → cute-gingersnap-3b100a.netlify.app。
- HTTPS：使用 Netlify 托管的 Let's Encrypt，签发需要 DNS 生效。2026-11-01 已验证主域名 HTTPS 返回 200，证书校验通过。

后续发布应更新此现有项目，不要再次创建新项目。当前 GitHub push 不会自动更新 Netlify；可上传新的 dist 发布包或另行配置持续部署。

旧 Sites 地址仍保留。浏览器草稿按域名隔离，迁移旧草稿需先在旧站导出项目备份，再在新站恢复。

## 运行配置与维护

- Netlify Site ID：09c60600-2404-48d5-ab11-a9882297e17b。
- 资源目录：dist；无构建命令，无应用服务器、数据库或环境变量；图片在浏览器处理。
- 域名根记录 TTL：3603 秒；www CNAME TTL：7207 秒。
- HTTPS 由 Netlify / Let's Encrypt 托管；不要关闭证书校验排错。
- Powered by Netlify：Project configuration → General → Powered by Netlify badge，取消 Show the badge 并保存；这是平台设置，不是用 CSS 遮挡。
- 发布 ZIP 根目录必须直接包含 index.html、各 JS/CSS 和 vendor；不能把整个源码目录直接打包。
- 回滚：在 Netlify Deploys 选择此前成功部署并重新发布。
- 发布后验证：HTTPS 首页、www 跳转、Worker 与 PDF.js 资源、图片导入、拖动和 PDF 导出。
- GitHub 不会自动部署；持续部署尚未配置。旧 Sites 站点独立保留，不与新站自动同步。

## 2026-11-01 发布记录

- v8.4：拖动裁剪/矫正点时显示圆形原图放大镜，松手隐藏；边缘自动避让，放大镜不拦截鼠标。
- Netlify 发布 ID：`6ae67bfdff4ead096472724b`。
- 已验证正式域名 HTTPS 返回 200，www 跳转至主域名；线上 magnifier.js 与仓库文件一致。
