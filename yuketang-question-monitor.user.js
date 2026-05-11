// ==UserScript==
// @name         雨课堂答题监测
// @version      1.0
// @description  自动监测雨课堂直播课堂答题与下课状态，并通过 Bark 推送提醒
// @author       Joji
// @match        *://changjiang.yuketang.cn/lesson/fullscreen/*
// @grant        GM_xmlhttpRequest
// @connect      api.day.app
// @run-at       document-start
// @namespace    https://github.com/joji173
// ==/UserScript==

const barkKey = '请在这里填入你的 Bark Key'; // ✅ 你的 Bark 推送 Key

// 推送函数（保持不变）
function sendBarkMessage(barkKey, title, message) {
    const url = `https://api.day.app/${barkKey}/${encodeURIComponent(title)}/${encodeURIComponent(message)}?level=critical`;
    GM_xmlhttpRequest({
        method: "GET",
        url: url,
        onload: function() {
            console.log("📢 Bark 推送成功");
        },
        onerror: function() {
            console.log("❌ Bark 推送失败");
        }
    });
}

// 监听下课状态
function watchClassEnd() {
    // 监听整个页面变化，检测“下课”文字
    const observer = new MutationObserver(() => {
        // 检测页面中是否包含“下课”文字
        if (document.body.textContent.includes('下课')) {
            sendBarkMessage(barkKey, `雨课堂-${document.title}`, '🔴 课程已下课！');
            // 推送后停止监听，避免重复推送
            observer.disconnect();
        }
    });

    // 开始监听页面内容变化
    observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
    });
}

function onPageLoad() {
    let targetNode = document.querySelector('section.timeline__wrap');
    if (!targetNode) {
        console.log('未找到雨课堂时间线节点，插件暂未启动');
        return;
    }

    let config = { attributes: false, childList: true, subtree: false };

    let callback = function(mutationsList) {
        mutationsList.forEach(function(item) {
            if (item.type === 'childList') {
                for (let node of item.addedNodes) {
                    if (node.querySelector && node.querySelector('div.problem')) {
                        sendBarkMessage(barkKey, `雨课堂-${document.title}`, '📝 有新习题，请及时查看');
                    }
                }
            }
        });
    };

    let observer = new MutationObserver(callback);
    observer.observe(targetNode, config);

    // 启动下课监听
    watchClassEnd();

    // 上线提示
    sendBarkMessage(barkKey, `雨课堂-${document.title}`, '✅ 雨课堂答题监测已上线，监控习题+下课提醒');
}

(function() {
    'use strict';
    window.onload = function() {
        setTimeout(onPageLoad, 500);
    };
})();
