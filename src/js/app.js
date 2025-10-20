import { ChatSystem } from './chat.js';
import { ScoreManager } from './scores.js';

// 初始化 GUN 數據庫
export const gun = Gun({
    peers: ['https://gun-manhattan.herokuapp.com/gun']
});

// 應用程式狀態管理
const state = {
    currentSection: 'chat',
    chatHistory: [],
    analysisResults: null
};

// 初始化各個模組
const chatSystem = new ChatSystem();
const scoreManager = new ScoreManager();

// 初始化應用程式
function initializeApp() {
    setupEventListeners();
    loadUserData();
    setupNavigation();
}

// 設置事件監聽器
function setupEventListeners() {
    // 聊天功能
    const sendButton = document.getElementById('sendButton');
    const questionInput = document.getElementById('questionInput');

    sendButton.addEventListener('click', handleSendMessage);
    questionInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSendMessage();
        }
    });

    // 成績表單
    const scoreForm = document.getElementById('scoreForm');
    scoreForm.addEventListener('submit', handleScoreSubmit);

    // 快速操作按鈕
    document.querySelectorAll('[data-action]').forEach(button => {
        button.addEventListener('click', handleQuickAction);
    });
}

// 設置導航
function setupNavigation() {
    document.querySelectorAll('[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = e.target.dataset.page;
            switchSection(page);
        });
    });
}

// 切換區段
function switchSection(sectionId) {
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.add('d-none');
    });
    document.getElementById(`${sectionId}Section`).classList.remove('d-none');
    state.currentSection = sectionId;
}

// 處理快速操作
function handleQuickAction(e) {
    const action = e.target.dataset.action;
    switch (action) {
        case 'new-question':
            switchSection('chat');
            document.getElementById('questionInput').focus();
            break;
        case 'input-score':
            switchSection('scores');
            break;
        case 'view-analysis':
            switchSection('analysis');
            updateAnalysis();
            break;
    }
}

// 處理發送訊息
async function handleSendMessage() {
    const input = document.getElementById('questionInput');
    const message = input.value.trim();
    
    if (!message) return;

    input.value = '';
    displayMessage(message, 'user');

    const response = await generateResponse(message);
    displayMessage(response, 'system');

    saveToHistory(message, response);
}

// 處理成績提交
function handleScoreSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const scores = {
        chinese: formData.get('chinese'),
        english: formData.get('english'),
        math: formData.get('math')
    };

    saveScores(scores);
    updateAnalysis();
}

// 生成回應
async function generateResponse(message) {
    // 基於成績和問題內容生成回應
    return "這是一個測試回應。具體的回應邏輯將在後續實作。";
}

// 顯示訊息
function displayMessage(message, type) {
    const messagesContainer = document.querySelector('.chat-messages');
    const messageElement = document.createElement('div');
    
    messageElement.classList.add('message', `message-${type}`);
    messageElement.textContent = message;
    
    messagesContainer.appendChild(messageElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// 儲存成績
function saveScores(scores) {
    state.scores = {...state.scores, ...scores};
    gun.get('scores').put(state.scores);
}

// 更新落點分析
function updateAnalysis() {
    const results = calculateAnalysis(state.scores);
    displayAnalysisResults(results);
}

// 計算落點分析
function calculateAnalysis(scores) {
    // TODO: 實作落點分析邏輯
    return {
        totalScore: Object.values(scores).reduce((a, b) => a + Number(b), 0),
        // 其他分析結果
    };
}

// 顯示分析結果
function displayAnalysisResults(results) {
    const container = document.getElementById('analysisResults');
    // TODO: 實作結果顯示邏輯
}

// 載入使用者資料
function loadUserData() {
    gun.get('scores').on(data => {
        if (data) {
            state.scores = data;
            updateAnalysis();
        }
    });
}

// 初始化應用程式
document.addEventListener('DOMContentLoaded', initializeApp);

// 匯出模組
export {
    state,
    handleSendMessage,
    generateResponse,
    displayMessage,
    calculateAnalysis
};