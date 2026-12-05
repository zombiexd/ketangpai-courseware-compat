原作者 [ypicx](https://github.com/ypicx) · [原项目 ketangpai_downloader](https://github.com/ypicx/ketangpai_downloader)
将无法下载的课件抓取下载到本地
# 课堂派课件预览适配 v4.1.0

v4.1.0 新增对课堂派新版 `www.ketangpai.com/#/coursewareStudy` 课件预览的支持。脚本通过页面自带的翻页控件逐页读取已经显示的预览图片，显示处理进度，再按页序合成图片版 PDF。浏览器会回到开始处理时的页码。逐页浏览可能更新课堂派的学习进度。

输出是图片版 PDF。预览里的画面和排版会保留，原始 PPTX、动画和可选中的 PDF 文字层需要原文件。

## 安装

1. 在 Edge 里安装 [Tampermonkey（篡改猴）](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd)，并准备好 Node.js 22 或以上版本。
2. 将 [作者的原版 v4.0.0](https://raw.githubusercontent.com/ypicx/ketangpai_downloader/be65292b92cb769d2802409204c3e1df2e6b376d/ketangpai_downloader.user.js) 保存为 `ketangpai_downloader.user.js`。打开本仓库的 [install.mjs](./install.mjs)，点击 **Raw**，将文件保存到同一目录。在该目录打开终端，运行：

   ```sh
   node install.mjs ketangpai_downloader.user.js
   ```

   安装器会校验原版文件并写出 `ketangpai-courseware-4.1.0.user.js`。本仓库分发安装器和本次改动，生成后的用户脚本保存在本地。

3. 用文本编辑器打开生成的 `.user.js` 文件并复制全部代码。打开篡改猴管理面板。已安装原版时，打开原脚本并替换代码；首次安装时，选择「添加新脚本」并用生成的代码替换模板。
4. 按 `Ctrl+S` 保存，确认脚本已启用，再刷新已打开的课堂派课件页。
5. 等课件预览出现后，点击左下角「逐页生成 PDF」。处理期间保持该标签页打开，等待保存对话框出现后选择保存位置。

## 已验证范围

在 Edge 的真实 `coursewareStudy` 页面完成一份 42 页 PDF 的抓取与保存。脚本生成的 PDF 为 42 页。不同课件类型可能使用不同的预览组件，PPT 入口尚待实测。
