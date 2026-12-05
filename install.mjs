import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const originalHash = "b13b0eea17ff11ca19f621f9210bb7d612166f4df6eee2155fa4e168e173444d";
const adaptedHash = "be8d52af823e0bdd48c0d34fe74dc056e520613a83141bebf1bdc047231cfed3";

// Line offsets are anchored to the pinned upstream version.
const edits = [
    {
        "offset": 3,
        "remove": 1,
        "insert": [
            "// @version      4.1.0"
        ]
    },
    {
        "offset": 32,
        "remove": 0,
        "insert": [
            "    const STUDY_IMAGE = '.classroom-layout .classroom-content > img';",
            "    const STUDY_PAGER = '.pagination:has(.el-icon-caret-right)';",
            "    const LEGACY_LABEL = '📥 生成PDF下载';"
        ]
    },
    {
        "offset": 35,
        "remove": 0,
        "insert": [
            "    } else if (window.location.hostname === 'www.ketangpai.com') {",
            "        let observer;",
            "        const syncRoute = () => {",
            "            observer?.disconnect();",
            "            document.getElementById('ketangpai-pdf-btn')?.remove();",
            "            buttonAdded = false;",
            "            if (!/^#\\/coursewareStudy(?:\\?|$)/.test(window.location.hash)) return;",
            "",
            "            const mount = () => {",
            "                if (!document.querySelector(STUDY_PAGER) || !document.querySelector(STUDY_IMAGE)) return;",
            "                observer.disconnect();",
            "                injectButton(captureStudyPreview, '📥 逐页生成 PDF');",
            "            };",
            "            observer = new MutationObserver(mount);",
            "            observer.observe(document.body, { childList: true, subtree: true });",
            "            mount();",
            "        };",
            "        window.addEventListener('hashchange', syncRoute);",
            "        syncRoute();"
        ]
    },
    {
        "offset": 48,
        "remove": 1,
        "insert": [
            "    function injectButton(capture = startCapture, label = LEGACY_LABEL) {"
        ]
    },
    {
        "offset": 53,
        "remove": 1,
        "insert": [
            "        btn.innerText = label;"
        ]
    },
    {
        "offset": 71,
        "remove": 0,
        "insert": [
            "        if (capture === captureStudyPreview) {",
            "            btn.title = '使用课件自带控件逐页浏览。课堂派可能记录学习进度。';",
            "            btn.style.left = '20px';",
            "            btn.style.right = 'auto';",
            "        }"
        ]
    },
    {
        "offset": 78,
        "remove": 1,
        "insert": [
            "                await capture(btn);"
        ]
    },
    {
        "offset": 81,
        "remove": 1,
        "insert": [
            "                setTimeout(() => resetBtn(btn, label), 4000);"
        ]
    },
    {
        "offset": 84,
        "remove": 1,
        "insert": [
            "                btn.innerText = `❌ ${err.message || '生成失败'} · 点击重试`;"
        ]
    },
    {
        "offset": 95,
        "remove": 2,
        "insert": [
            "    function resetBtn(b, label) {",
            "        b.innerText = label;"
        ]
    },
    {
        "offset": 100,
        "remove": 0,
        "insert": [
            "    }",
            "",
            "    function readStudyPage() {",
            "        const pager = document.querySelector(STUDY_PAGER);",
            "        const image = document.querySelector(STUDY_IMAGE);",
            "        return {",
            "            pager,",
            "            image,",
            "            number: Number(pager?.querySelector('input')?.value),",
            "            total: Number(pager?.parentElement?.innerText.match(/共\\s*(\\d+)\\s*页/)?.[1]),",
            "            src: image?.currentSrc",
            "        };",
            "    }",
            "",
            "    async function waitForStudyPage(route, number, previous) {",
            "        const deadline = Date.now() + 12000;",
            "        while (Date.now() < deadline) {",
            "            if (window.location.hash !== route) throw new Error('课件已切换');",
            "            const page = readStudyPage();",
            "            const updated = !previous || page.src !== previous.src || page.image !== previous.image;",
            "            if (updated && page.number === number && page.src && page.image.complete && page.image.naturalWidth) {",
            "                return page;",
            "            }",
            "            await sleep(150);",
            "        }",
            "        throw new Error(`第 ${number} 页预览加载超时`);",
            "    }",
            "",
            "    async function moveStudyPage(route, current, step) {",
            "        const active = readStudyPage();",
            "        if (window.location.hash !== route || active.number !== current.number) {",
            "            throw new Error('课件或页码已切换');",
            "        }",
            "        const arrow = step > 0 ? '.el-icon-caret-right' : '.el-icon-caret-left';",
            "        const control = active.pager?.querySelector(arrow);",
            "        if (!control) throw new Error('找不到课件翻页控件');",
            "        control.click();",
            "        return waitForStudyPage(route, current.number + step, current);",
            "    }",
            "",
            "    async function captureStudyPreview(btn) {",
            "        const route = window.location.hash;",
            "        const { number: originalPage, total } = readStudyPage();",
            "        if (!Number.isInteger(originalPage) || !Number.isInteger(total) || originalPage < 1 || originalPage > total) {",
            "            throw new Error('未识别到课件页码');",
            "        }",
            "        if (!window.jspdf?.jsPDF) throw new Error('PDF 组件未加载');",
            "",
            "        let current = await waitForStudyPage(route, originalPage);",
            "        const images = [];",
            "        try {",
            "            btn.innerText = '⏳ 正在回到首页…';",
            "            while (current.number > 1) current = await moveStudyPage(route, current, -1);",
            "",
            "            for (let number = 1; number <= total; number++) {",
            "                btn.innerText = `⏳ 正在读取 ${number}/${total} 页…`;",
            "                const url = new URL(current.src);",
            "                if (url.protocol !== 'https:' || url.hostname !== 'img.ketangpai.com') {",
            "                    throw new Error(`第 ${number} 页的图片来源不受支持`);",
            "                }",
            "                try {",
            "                    images.push(await fetchImageBase64(url.href));",
            "                } catch (error) {",
            "                    throw new Error(`第 ${number} 页图片读取失败`, { cause: error });",
            "                }",
            "                if (window.location.hash !== route || readStudyPage().number !== number) {",
            "                    throw new Error('课件或页码已切换');",
            "                }",
            "                if (number < total) current = await moveStudyPage(route, current, 1);",
            "            }",
            "        } finally {",
            "            if (window.location.hash === route && readStudyPage().number === current.number) {",
            "                try {",
            "                    btn.innerText = '⏳ 正在恢复原页码…';",
            "                    while (current.number !== originalPage) {",
            "                        current = await moveStudyPage(route, current, Math.sign(originalPage - current.number));",
            "                    }",
            "                } catch (error) {",
            "                    console.warn('[课堂派下载助手] 恢复原页码失败', error);",
            "                }",
            "            }",
            "        }",
            "",
            "        if (window.location.hash !== route) throw new Error('课件已切换');",
            "        const params = new URLSearchParams(route.split('?')[1]);",
            "        const filename = (params.get('filename') || '课堂派课件').replace(/\\.(pdf|pptx?)$/i, '');",
            "        await buildPDF(images, btn, filename);"
        ]
    },
    {
        "offset": 375,
        "remove": 0,
        "insert": [
            "                timeout: 15000,"
        ]
    },
    {
        "offset": 389,
        "remove": 1,
        "insert": [
            "                onerror: () => reject(new Error('图片请求失败')),",
            "                ontimeout: () => reject(new Error('图片请求超时')),",
            "                onabort: () => reject(new Error('图片请求中止'))"
        ]
    },
    {
        "offset": 395,
        "remove": 1,
        "insert": [
            "    async function buildPDF(imageDataList, btn, filename) {"
        ]
    },
    {
        "offset": 412,
        "remove": 1,
        "insert": [
            "            if (!img) {",
            "                if (filename !== undefined) throw new Error(`无法解析第 ${i + 1} 页图片`);",
            "                continue;",
            "            }"
        ]
    },
    {
        "offset": 424,
        "remove": 0,
        "insert": [
            "        title = filename || title;"
        ]
    }
];

function digest(source) {
    return createHash('sha256').update(source, 'utf8').digest('hex');
}

async function main() {
    if (process.argv.length !== 3) {
        throw new Error('用法：node install.mjs <原版脚本文件>');
    }
    const original = await readFile(process.argv[2], 'utf8');
    const source = original.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
    if (digest(source) !== originalHash) throw new Error('原版文件校验失败，请使用 README 指定的版本。');

    const lines = source.split('\n');
    for (const edit of [...edits].reverse()) {
        lines.splice(edit.offset, edit.remove, ...edit.insert);
    }
    const updated = lines.join('\n');
    if (digest(updated) !== adaptedHash) throw new Error('生成脚本校验失败。');

    const output = resolve('ketangpai-courseware-4.1.0.user.js');
    await writeFile(output, updated, { encoding: 'utf8', flag: 'wx' });
    console.log('已生成 ' + output);
}

main().catch(error => {
    console.error(error.code === 'EEXIST' ? '输出文件已存在。请移走后重新运行。' : error.message);
    process.exitCode = 1;
});
