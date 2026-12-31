# Netlify 部署说明

本文记录自部署到 Netlify 时的通用配置，供复现本站的静态发布方式。站点名称、Site ID、Deploy ID 等具体标识请替换为你自己项目的值。

- 生产项目：`<your-netlify-site-name>`
- 默认地址：`https://<your-netlify-site-name>.netlify.app/`
- 主域名：https://imgstudio.top/
- www 别名：www.imgstudio.top，Netlify 配置为跳转主域名。
- 控制台：`https://app.netlify.com/projects/<your-netlify-site-name>/overview`
- 发布方式：通过 Netlify Drop 上传 dist 内容的 ZIP；不是 GitHub 自动发布。
- DNS：保留域名服务商原 nameserver，添加 Netlify 要求的根域名 A 记录与 www CNAME 记录（www 指向 `<your-netlify-site-name>.netlify.app`）。
- HTTPS：使用 Netlify 托管的 Let's Encrypt，签发需要 DNS 生效。

后续发布应更新现有项目，不要再次创建新项目。当前 GitHub push 不会自动更新 Netlify；可上传新的 dist 发布包或另行配置持续部署。

旧站点地址仍保留。浏览器草稿按域名隔离，迁移旧草稿需先在旧站导出项目备份，再在新站恢复。

## 运行配置与维护

- Netlify Site ID：`<your-netlify-site-id>`（在 Netlify 项目设置中查看，勿写入公开仓库）。
- 资源目录：dist；无构建命令，无应用服务器、数据库或环境变量；图片在浏览器处理。
- HTTPS 由 Netlify / Let's Encrypt 托管；不要关闭证书校验排错。
- Powered by Netlify：Project configuration → General → Powered by Netlify badge，取消 Show the badge 并保存。
- 发布 ZIP 根目录必须直接包含 index.html、各 JS/CSS 和 vendor；不能把整个源码目录直接打包。
- 回滚：在 Netlify Deploys 选择此前成功部署并重新发布。
- 发布后验证：HTTPS 首页、www 跳转、Worker 与 PDF.js 资源、图片导入、拖动和 PDF 导出。
- GitHub 不会自动部署；持续部署尚未配置。旧站点独立保留，不与新站自动同步。

## 发布记录

历次发布的具体 Deploy ID 与验证流水不在此记录；发布后按上文清单验证正式域名 HTTPS、www 跳转与线上资源一致性即可。
