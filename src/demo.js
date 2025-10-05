<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>M3U8解析工具</title>
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        
        body {
            background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
            color: #333;
            line-height: 1.6;
            min-height: 100vh;
            padding: 20px;
        }
        
        .container {
            max-width: 1000px;
            margin: 0 auto;
            background: rgba(255, 255, 255, 0.95);
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            overflow: hidden;
        }
        
        header {
            background: linear-gradient(90deg, #4b6cb7 0%, #182848 100%);
            color: white;
            padding: 25px 30px;
            text-align: center;
        }
        
        h1 {
            font-size: 2.2rem;
            margin-bottom: 10px;
        }
        
        .subtitle {
            font-size: 1.1rem;
            opacity: 0.9;
        }
        
        .content {
            padding: 30px;
        }
        
        .input-section {
            margin-bottom: 30px;
        }
        
        .input-group {
            display: flex;
            margin-bottom: 15px;
        }
        
        input[type="text"] {
            flex: 1;
            padding: 15px;
            border: 2px solid #ddd;
            border-radius: 8px 0 0 8px;
            font-size: 16px;
            transition: border-color 0.3s;
        }
        
        input[type="text"]:focus {
            border-color: #4b6cb7;
            outline: none;
        }
        
        button {
            padding: 15px 25px;
            background: #4b6cb7;
            color: white;
            border: none;
            border-radius: 0 8px 8px 0;
            cursor: pointer;
            font-size: 16px;
            font-weight: 600;
            transition: background 0.3s;
        }
        
        button:hover {
            background: #3a5795;
        }
        
        .result-section {
            display: none;
            margin-top: 30px;
        }
        
        .result-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
            padding-bottom: 10px;
            border-bottom: 2px solid #eee;
        }
        
        .file-count {
            background: #4b6cb7;
            color: white;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 14px;
        }
        
        .ts-list {
            max-height: 400px;
            overflow-y: auto;
            border: 1px solid #eee;
            border-radius: 8px;
        }
        
        .ts-item {
            padding: 12px 15px;
            border-bottom: 1px solid #eee;
            display: flex;
            align-items: center;
        }
        
        .ts-item:last-child {
            border-bottom: none;
        }
        
        .ts-item:nth-child(odd) {
            background: #f9f9f9;
        }
        
        .ts-index {
            display: inline-block;
            width: 30px;
            height: 30px;
            line-height: 30px;
            text-align: center;
            background: #4b6cb7;
            color: white;
            border-radius: 50%;
            margin-right: 15px;
            font-size: 14px;
        }
        
        .ts-url {
            flex: 1;
            word-break: break-all;
            font-family: monospace;
            font-size: 14px;
        }
        
        .copy-btn {
            padding: 5px 10px;
            background: #28a745;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 12px;
            margin-left: 10px;
        }
        
        .copy-btn:hover {
            background: #218838;
        }
        
        .loading {
            display: none;
            text-align: center;
            padding: 20px;
        }
        
        .spinner {
            border: 5px solid #f3f3f3;
            border-top: 5px solid #4b6cb7;
            border-radius: 50%;
            width: 50px;
            height: 50px;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        .error {
            display: none;
            background: #f8d7da;
            color: #721c24;
            padding: 15px;
            border-radius: 8px;
            margin-top: 20px;
            border-left: 4px solid #f5c6cb;
        }
        
        .instructions {
            background: #e9f7fe;
            padding: 20px;
            border-radius: 8px;
            margin-top: 30px;
            border-left: 4px solid #4b6cb7;
        }
        
        .instructions h3 {
            margin-bottom: 10px;
            color: #2c3e50;
        }
        
        .instructions ul {
            padding-left: 20px;
        }
        
        .instructions li {
            margin-bottom: 8px;
        }
        
        footer {
            text-align: center;
            padding: 20px;
            color: #6c757d;
            font-size: 14px;
            border-top: 1px solid #eee;
        }
        
        @media (max-width: 768px) {
            .input-group {
                flex-direction: column;
            }
            
            input[type="text"] {
                border-radius: 8px;
                margin-bottom: 10px;
            }
            
            button {
                border-radius: 8px;
                width: 100%;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>M3U8解析工具</h1>
            <p class="subtitle">检测M3U8文件并解析其中的TS文件地址</p>
        </header>
        
        <div class="content">
            <div class="input-section">
                <div class="input-group">
                    <input type="text" id="m3u8Url" placeholder="请输入M3U8文件URL，例如：https://example.com/playlist.m3u8">
                    <button id="parseBtn">解析M3U8</button>
                </div>
            </div>
            
            <div class="loading" id="loading">
                <div class="spinner"></div>
                <p>正在解析M3U8文件，请稍候...</p>
            </div>
            
            <div class="error" id="error"></div>
            
            <div class="result-section" id="resultSection">
                <div class="result-header">
                    <h2>解析结果</h2>
                    <div class="file-count" id="fileCount">0个TS文件</div>
                </div>
                <div class="ts-list" id="tsList"></div>
            </div>
            
            <div class="instructions">
                <h3>使用说明</h3>
                <ul>
                    <li>在输入框中输入M3U8文件的完整URL地址</li>
                    <li>点击"解析M3U8"按钮开始解析</li>
                    <li>解析完成后，将显示所有TS文件的URL列表</li>
                    <li>点击TS文件旁边的"复制"按钮可以复制该URL</li>
                    <li>此工具仅在浏览器中运行，不会保存任何数据</li>
                </ul>
            </div>
        </div>
        
        <footer>
            <p>M3U8解析工具 &copy; 2023 - 纯客户端实现，保护您的隐私</p>
        </footer>
    </div>

    <script>
        document.addEventListener('DOMContentLoaded', function() {
            
            const m3u8UrlInput = document.getElementById('m3u8Url');
            const parseBtn = document.getElementById('parseBtn');
            const loading = document.getElementById('loading');
            const error = document.getElementById('error');
            const resultSection = document.getElementById('resultSection');
            const fileCount = document.getElementById('fileCount');
            const tsList = document.getElementById('tsList');
            
            // 示例M3U8 URL
            m3u8UrlInput.value = 'https://example.com/playlist.m3u8';
            
            // 检测URL是否为M3U8文件
            function isM3U8Url(url) {
                const m3u8Pattern = /\.m3u8($|\?)/i;
                return m3u8Pattern.test(url);
            }
            
            // 解析M3U8内容，提取TS文件URL
            function parseM3U8Content(content, baseUrl) {
                const lines = content.split('\n');
                const tsUrls = [];
                
                for (let i = 0; i < lines.length; i++) {
                    const line = lines[i].trim();
                    
                    // 跳过空行和注释行
                    if (!line || line.startsWith('#')) {
                        continue;
                    }
                    
                    // 如果是有效的TS文件URL
                    if (line.endsWith('.ts') || line.includes('.ts?')) {
                        let tsUrl = line;
                        
                        // 如果是相对路径，转换为绝对路径
                        if (!tsUrl.startsWith('http')) {
                            const base = new URL(baseUrl);
                            if (tsUrl.startsWith('/')) {
                                tsUrl = `${base.origin}${tsUrl}`;
                            } else {
                                const path = base.pathname.split('/').slice(0, -1).join('/');
                                tsUrl = `${base.origin}${path}/${tsUrl}`;
                            }
                        }
                        
                        tsUrls.push(tsUrl);
                    }
                }
                
                return tsUrls;
            }
            
            // 显示错误信息
            function showError(message) {
                error.textContent = message;
                error.style.display = 'block';
                loading.style.display = 'none';
            }
            
            // 隐藏错误信息
            function hideError() {
                error.style.display = 'none';
            }
            
            // 复制文本到剪贴板
            function copyToClipboard(text) {
                navigator.clipboard.writeText(text).then(() => {
                    alert('TS文件URL已复制到剪贴板');
                }).catch(err => {
                    console.error('复制失败: ', err);
                });
            }
            
            // 解析M3U8文件
            parseBtn.addEventListener('click', async function() {
                const url = m3u8UrlInput.value.trim();
                
                if (!url) {
                    showError('请输入M3U8文件的URL');
                    return;
                }
                
                if (!isM3U8Url(url)) {
                    showError('输入的URL不是有效的M3U8文件');
                    return;
                }
                
                // 显示加载状态
                loading.style.display = 'block';
                hideError();
                resultSection.style.display = 'none';
                
                try {
                    // 使用fetch获取M3U8文件内容
                    const response = await fetch(url);
                    
                    if (!response.ok) {
                        throw new Error(`HTTP错误: ${response.status}`);
                    }
                    
                    const content = await response.text();
                    
                    // 解析M3U8内容
                    const tsUrls = parseM3U8Content(content, url);
                    
                    if (tsUrls.length === 0) {
                        showError('未在M3U8文件中找到TS文件');
                        return;
                    }
                    
                    // 显示结果
                    fileCount.textContent = `${tsUrls.length}个TS文件`;
                    tsList.innerHTML = '';
                    
                    tsUrls.forEach((tsUrl, index) => {
                        const tsItem = document.createElement('div');
                        tsItem.className = 'ts-item';
                        
                        tsItem.innerHTML = `
                            <span class="ts-index">${index + 1}</span>
                            <span class="ts-url">${tsUrl}</span>
                            <button class="copy-btn" data-url="${tsUrl}">复制</button>
                        `;
                        
                        tsList.appendChild(tsItem);
                    });
                    
                    // 添加复制按钮事件
                    document.querySelectorAll('.copy-btn').forEach(btn => {
                        btn.addEventListener('click', function() {
                            const url = this.getAttribute('data-url');
                            copyToClipboard(url);
                        });
                    });
                    
                    resultSection.style.display = 'block';
                    loading.style.display = 'none';
                    
                } catch (err) {
                    console.error('解析M3U8文件时出错:', err);
                    showError(`解析失败: ${err.message}`);
                }
            });
        });
    </script>
</body>
</html>