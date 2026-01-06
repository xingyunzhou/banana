/**
 * Nano Banana - Deno Playground 简化版 前端逻辑
 * 无登录认证、无数据库、直接使用 API Key
 */

const API_BASE_URL = '/api';

// 全局状态
let selectedModel = 'nano-banana';
let selectedQuantity = '1';
let uploadedImageFiles = [];
let isGenerating = false;

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ Nano Banana 初始化...');

    // 加载保存的 API Key
    loadApiKeyFromStorage();

    // 加载模型列表
    loadAvailableModels();

    // 初始化事件监听
    initializeEventListeners();
});

// ==================== API Key 管理 ====================
function loadApiKeyFromStorage() {
    const apiKey = localStorage.getItem('nanobanana_api_key');
    const apiBaseUrl = localStorage.getItem('nanobanana_api_base_url');

    if (apiKey) {
        document.getElementById('apiKeyInput').value = apiKey;
    }
    if (apiBaseUrl) {
        document.getElementById('apiBaseUrlInput').value = apiBaseUrl;
    }
}

function saveApiKey() {
    const apiKey = document.getElementById('apiKeyInput').value.trim();
    const apiBaseUrl = document.getElementById('apiBaseUrlInput').value.trim();

    if (!apiKey) {
        showToast('请输入 API Key', 'error');
        return;
    }

    localStorage.setItem('nanobanana_api_key', apiKey);
    localStorage.setItem('nanobanana_api_base_url', apiBaseUrl || 'https://api.fengjungpt.com');

    showToast('API Key 保存成功', 'success');
}

function getApiKey() {
    return localStorage.getItem('nanobanana_api_key') || '';
}

function getApiBaseUrl() {
    return localStorage.getItem('nanobanana_api_base_url') || 'https://api.fengjungpt.com';
}

// ==================== 模型管理 ====================
function loadAvailableModels() {
    const models = [
        { id: 'nano-banana', name: 'Nano Banana', icon: '🍌', description: '标准模式' },
        { id: 'nano-banana-hd', name: 'Nano Banana HD', icon: '✨', description: '高清模式' },
        { id: 'nano-banana-2', name: 'Nano Banana 2.0', icon: '🚀', description: '旗舰模型' },
        { id: 'nano-banana-2-2k', name: 'Nano Banana 2.0 (2K)', icon: '🔷', description: '2K 超清' },
        { id: 'nano-banana-2-4k', name: 'Nano Banana 2.0 (4K)', icon: '💠', description: '4K 极致' }
    ];

    updateModelDropdown(models);
}

function updateModelDropdown(modelsArray) {
    const modelDropdown = document.getElementById('modelDropdown');
    if (!modelDropdown) return;

    let html = '<div class="p-1 space-y-1">';
    for (const model of modelsArray) {
        html += `
        <button class="w-full text-left px-3 py-3 rounded-lg flex items-center space-x-3 model-select-button hover:bg-blue-500/10 transition-colors" 
                data-model-id="${model.id}" 
                data-model-name="${model.name}" 
                data-model-icon="${model.icon}">
            <span class="text-2xl">${model.icon}</span>
            <div>
                <div class="font-bold text-sm">${model.name}</div>
                <div class="text-[10px] text-gray-400">${model.description}</div>
            </div>
        </button>`;
    }
    html += '</div>';
    modelDropdown.innerHTML = html;

    modelDropdown.querySelectorAll('.model-select-button').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            selectModel(this.dataset.modelId, this.dataset.modelName, this.dataset.modelIcon);
        });
    });

    const current = modelsArray.find(m => m.id === selectedModel) || modelsArray[0];
    if (current) {
        selectModel(current.id, current.name, current.icon);
    }
}

function selectModel(modelId, modelName, icon) {
    selectedModel = modelId;
    const modelSelector = document.getElementById('modelSelector');
    const modelDropdown = document.getElementById('modelDropdown');

    if (modelSelector) {
        modelSelector.innerHTML = `
            <div class="flex items-center space-x-3">
                <span class="text-2xl">${icon}</span>
                <span class="font-medium text-sm">${modelName}</span>
            </div>
            <i class="fas fa-chevron-down text-xs text-gray-400"></i>
        `;
    }

    modelDropdown?.classList.add('hidden');

    // 显示/隐藏画面比例选项
    const aspectRatioBox = document.getElementById('aspect-ratio-box');
    if (aspectRatioBox) {
        if (modelId.startsWith('nano-banana-2')) {
            aspectRatioBox.classList.remove('hidden');
        } else {
            aspectRatioBox.classList.add('hidden');
        }
    }
}

// ==================== 图片生成 ====================
async function handleGenerateClick() {
    if (isGenerating) {
        showToast('正在生成中...', 'warning');
        return;
    }

    const promptInput = document.getElementById('promptInput');
    const prompt = promptInput.value.trim();

    if (!prompt) {
        showToast('请输入图片描述', 'error');
        return;
    }

    const apiKey = getApiKey();
    if (!apiKey) {
        showToast('请先配置 API Key', 'error');
        return;
    }

    const generateBtn = document.getElementById('generateBtn');
    isGenerating = true;
    setButtonLoading(generateBtn, true, '立即生成');

    const qty = parseInt(selectedQuantity) || 1;
    const container = document.getElementById('resultContainer');

    // 清空结果区域并添加加载卡片
    container.innerHTML = '';
    for (let i = 0; i < qty; i++) {
        container.appendChild(createLoadingCard());
    }

    try {
        let result;

        if (uploadedImageFiles && uploadedImageFiles.length > 0) {
            console.log('🎨 执行图生图...');
            result = await editImage(prompt, apiKey);
        } else {
            console.log('🎨 执行文生图...');
            result = await generateImage(prompt, apiKey);
        }

        if (result && result.success) {
            const images = Array.isArray(result.data) ? result.data : [result.data];
            container.innerHTML = '';

            images.forEach(img => {
                container.appendChild(createResultCard(img, prompt));
            });

            showToast(`生成成功！共 ${images.length} 张图片`, 'success');
        } else {
            throw new Error(result.error || '生成失败');
        }
    } catch (error) {
        console.error('生成错误:', error);
        showToast(error.message || '图片生成失败', 'error');
        container.innerHTML = '<div class="text-center text-red-400 text-sm w-full py-20 col-span-3">生成失败，请检查 API Key 和网络连接</div>';
    } finally {
        isGenerating = false;
        setButtonLoading(generateBtn, false, '立即生成');
    }
}

async function generateImage(prompt, apiKey) {
    const requestBody = {
        prompt: prompt,
        model: selectedModel,
        quantity: selectedQuantity,
        apiKey: apiKey,
        apiBaseUrl: getApiBaseUrl()
    };

    // 处理画面比例
    if (selectedModel.startsWith('nano-banana-2')) {
        const ratioSelect = document.getElementById('aspectRatioSelect');
        const ratio = ratioSelect ? ratioSelect.value : '1:1';
        const sizeMap = {
            '1:1': { w: 1024, h: 1024 },
            '16:9': { w: 1024, h: 576 },
            '9:16': { w: 576, h: 1024 },
            '4:3': { w: 1024, h: 768 },
            '3:4': { w: 768, h: 1024 },
            '21:9': { w: 1344, h: 576 }
        };
        const dims = sizeMap[ratio] || sizeMap['1:1'];
        requestBody.aspect_ratio = ratio;
        requestBody.width = dims.w;
        requestBody.height = dims.h;
        requestBody.size = `${dims.w}x${dims.h}`;
    }

    const response = await fetch(`${API_BASE_URL}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || `API错误: ${response.status}`);
    return data;
}

async function editImage(prompt, apiKey) {
    const formData = new FormData();
    formData.append('prompt', prompt);
    formData.append('model', selectedModel);
    formData.append('quantity', selectedQuantity);
    formData.append('apiKey', apiKey);
    formData.append('apiBaseUrl', getApiBaseUrl());

    // 添加图片
    if (Array.isArray(uploadedImageFiles)) {
        uploadedImageFiles.forEach(file => formData.append('image', file));
    }

    // 处理画面比例
    if (selectedModel.startsWith('nano-banana-2')) {
        const ratioSelect = document.getElementById('aspectRatioSelect');
        const ratio = ratioSelect ? ratioSelect.value : '1:1';
        const sizeMap = {
            '1:1': { w: 1024, h: 1024 },
            '16:9': { w: 1024, h: 576 },
            '9:16': { w: 576, h: 1024 },
            '4:3': { w: 1024, h: 768 },
            '3:4': { w: 768, h: 1024 },
            '21:9': { w: 1344, h: 576 }
        };
        const dims = sizeMap[ratio] || sizeMap['1:1'];
        formData.append('aspect_ratio', ratio);
        formData.append('width', dims.w);
        formData.append('height', dims.h);
        formData.append('size', `${dims.w}x${dims.h}`);
    }

    const response = await fetch(`${API_BASE_URL}/edit`, {
        method: 'POST',
        body: formData
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || `API错误: ${response.status}`);
    return data;
}

// ==================== UI 卡片生成 ====================
function createLoadingCard() {
    const card = document.createElement('div');
    card.className = 'masonry-item';
    card.innerHTML = `
        <div class="component-tertiary rounded-xl overflow-hidden flex flex-col items-center justify-center p-8" style="min-height: 300px;">
            <div class="w-16 h-16 rounded-full border-4 border-blue-500 border-t-transparent animate-spin mb-4"></div>
            <p class="text-sm text-gray-400">AI 正在渲染中...</p>
            <p class="text-xs text-gray-600 mt-2">预计 10-30 秒</p>
        </div>
    `;
    return card;
}

function createResultCard(imageData, prompt) {
    const card = document.createElement('div');
    card.className = 'masonry-item group';

    const imgUrl = imageData.url;

    card.innerHTML = `
        <div class="component-tertiary rounded-xl overflow-hidden">
            <div class="relative overflow-hidden bg-gray-900">
                <img src="${imgUrl}" alt="AI Image" class="w-full h-auto object-contain transition-transform duration-500 group-hover:scale-105" loading="lazy">
                <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                    <p class="text-xs text-gray-200 line-clamp-3">${prompt}</p>
                </div>
            </div>
            <div class="p-3 flex items-center justify-between">
                <button class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs download-btn transition">
                    <i class="fas fa-download mr-1"></i>下载
                </button>
                <span class="text-[10px] text-gray-500">${new Date().toLocaleString()}</span>
            </div>
        </div>
    `;

    const downloadBtn = card.querySelector('.download-btn');
    downloadBtn.addEventListener('click', () => downloadImage(imgUrl, prompt));

    return card;
}

// ==================== 图片上传 ====================
function handleImageUpload() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.onchange = e => {
        const newFiles = Array.from(e.target.files);
        if (newFiles.length === 0) return;

        if (uploadedImageFiles.length + newFiles.length > 3) {
            showToast('最多只能上传 3 张参考图', 'error');
            return;
        }

        newFiles.forEach(file => {
            file._uploadId = Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        });

        uploadedImageFiles = [...uploadedImageFiles, ...newFiles];
        renderUploadedImages();
    };
    input.click();
}

function renderUploadedImages() {
    const uploadedContainer = document.getElementById('uploadedImages');
    const imageGrid = document.getElementById('imageGrid');
    const imageCount = document.getElementById('imageCount');
    const uploadBtn = document.getElementById('uploadBtn');

    imageGrid.innerHTML = '';

    uploadedImageFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = e => {
            const preview = document.createElement('div');
            preview.className = 'relative group rounded-lg overflow-hidden';
            preview.innerHTML = `
                <img src="${e.target.result}" class="w-full h-20 object-cover">
                <div class="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all flex items-center justify-center">
                    <button class="text-white bg-red-500 rounded-full w-6 h-6 hidden group-hover:flex items-center justify-center delete-upload-btn" data-upload-id="${file._uploadId}">
                        <i class="fas fa-times text-xs"></i>
                    </button>
                </div>
            `;
            const deleteBtn = preview.querySelector('.delete-upload-btn');
            deleteBtn.addEventListener('click', () => removeUploadedImage(file._uploadId));
            imageGrid.appendChild(preview);
        };
        reader.readAsDataURL(file);
    });

    imageCount.textContent = uploadedImageFiles.length;
    uploadedContainer.classList.toggle('hidden', uploadedImageFiles.length === 0);
    uploadBtn.classList.toggle('hidden', uploadedImageFiles.length >= 3);
}

function removeUploadedImage(uploadId) {
    uploadedImageFiles = uploadedImageFiles.filter(f => f._uploadId !== uploadId);
    renderUploadedImages();
}

// ==================== 工具函数 ====================
function downloadImage(url, prompt) {
    const a = document.createElement('a');
    a.href = url;
    a.download = `nano-banana-${Date.now()}.png`;
    a.click();
    showToast('下载已开始', 'success');
}

function setButtonLoading(button, isLoading, originalText) {
    if (!button) return;

    if (isLoading) {
        button.disabled = true;
        button.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> 生成中...';
    } else {
        button.disabled = false;
        button.innerHTML = `<span>${originalText}</span><i class="fas fa-gem text-lg animate-pulse ml-3"></i>`;
    }
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');

    const bgColor = {
        success: 'bg-green-600',
        error: 'bg-red-600',
        warning: 'bg-yellow-600',
        info: 'bg-blue-600'
    }[type] || 'bg-gray-600';

    toast.className = `${bgColor} text-white px-6 py-3 rounded-lg shadow-lg animate-[fadeIn_0.3s_ease-out] flex items-center gap-3`;
    toast.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==================== 事件监听初始化 ====================
function initializeEventListeners() {
    // API Key 保存
    document.getElementById('saveApiKeyBtn')?.addEventListener('click', saveApiKey);

    // 生成按钮
    document.getElementById('generateBtn')?.addEventListener('click', handleGenerateClick);

    // 模型选择器
    const modelSelector = document.getElementById('modelSelector');
    const modelDropdown = document.getElementById('modelDropdown');
    if (modelSelector) {
        modelSelector.addEventListener('click', (e) => {
            e.stopPropagation();
            modelDropdown.classList.toggle('hidden');
        });
        document.addEventListener('click', () => modelDropdown?.classList.add('hidden'));
    }

    // 上传按钮
    document.getElementById('uploadBtn')?.addEventListener('click', handleImageUpload);

    // 清空提示词
    document.getElementById('clearPromptBtn')?.addEventListener('click', () => {
        document.getElementById('promptInput').value = '';
        document.getElementById('charCount').textContent = '0';
    });

    // 字符计数
    const promptInput = document.getElementById('promptInput');
    const charCount = document.getElementById('charCount');
    if (promptInput && charCount) {
        promptInput.addEventListener('input', () => {
            charCount.textContent = promptInput.value.length;
        });
    }

    // 高级设置切换
    document.getElementById('advancedToggle')?.addEventListener('click', () => {
        document.getElementById('advancedSettings').classList.toggle('hidden');
        document.getElementById('advancedIcon').classList.toggle('rotate-180');
    });

    // 生成数量选择
    const quantitySelect = document.getElementById('quantitySelect');
    if (quantitySelect) {
        quantitySelect.addEventListener('change', (e) => {
            selectedQuantity = e.target.value;
        });
        selectedQuantity = quantitySelect.value;
    }

    // 教程弹窗
    const tutorialBtn = document.getElementById('tutorialBtn');
    const tutorialModal = document.getElementById('tutorialModal');
    const closeTutorialBtn = document.getElementById('closeTutorialBtn');
    const tutorialBackdrop = document.getElementById('tutorialBackdrop');

    function toggleTutorial(show) {
        tutorialModal?.classList.toggle('hidden', !show);
    }

    tutorialBtn?.addEventListener('click', () => toggleTutorial(true));
    closeTutorialBtn?.addEventListener('click', () => toggleTutorial(false));
    tutorialBackdrop?.addEventListener('click', () => toggleTutorial(false));
}

console.log('✅ Nano Banana 脚本加载完成');
