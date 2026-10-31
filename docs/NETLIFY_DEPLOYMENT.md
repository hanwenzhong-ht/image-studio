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
- HTTPS：使用 Netlify 托管的 Let's Encrypt，签发需要 DNS 生效。此次记录建立时证书仍等待传播后验证。

后续发布应更新此现有项目，不要再次创建新项目。当前 GitHub push 不会自动更新 Netlify；可上传新的 dist 发布包或另行配置持续部署。

旧 Sites 地址仍保留。浏览器草稿按域名隔离，迁移旧草稿需先在旧站导出项目备份，再在新站恢复。
