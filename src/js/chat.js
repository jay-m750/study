// 聊天系統功能
export class ChatSystem {
    constructor() {
        this.templates = [
            "如何提高英文成績？",
            "數學考差了怎麼辦？",
            "如何安排讀書計畫？",
            "考前一週該做什麼？",
            "我的落點分析如何？"
        ];
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        // 設置發送按鈕事件
        const sendButton = document.getElementById('sendButton');
        const questionInput = document.getElementById('questionInput');
        
        sendButton.addEventListener('click', () => this.handleSendMessage());
        questionInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSendMessage();
            }
        });

        // 設置快速問題範本
        const templatesContainer = document.getElementById('quickTemplates');
        this.templates.forEach(template => {
            const button = document.createElement('button');
            button.className = 'template-chip';
            button.textContent = template;
            button.addEventListener('click', () => {
                questionInput.value = template;
                this.handleSendMessage();
            });
            templatesContainer.appendChild(button);
        });
    }

    async handleSendMessage() {
        const input = document.getElementById('questionInput');
        const message = input.value.trim();
        
        if (!message) return;

        // 清空輸入框
        input.value = '';

        // 顯示使用者訊息
        this.displayMessage(message, 'user');

        // 生成並顯示回應
        const response = await this.generateResponse(message);
        this.displayMessage(response, 'system');
    }

    displayMessage(text, type) {
        const messagesContainer = document.getElementById('chatMessages');
        const messageElement = document.createElement('div');
        messageElement.className = `message message-${type}`;
        
        // 創建段落元素
        const paragraph = document.createElement('p');
        paragraph.textContent = text;
        messageElement.appendChild(paragraph);
        
        // 添加到容器
        messagesContainer.appendChild(messageElement);
        
        // 滾動到最新訊息
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    async generateResponse(message) {
        // 模擬 AI 回應邏輯
        const responses = {
            "如何提高英文成績？": "根據你最近的模擬考成績，我建議：\n1. 加強字彙量：特別是高頻考試用字\n2. 每天練習聽力：可以從BBC學習網站開始\n3. 閱讀技巧：focus on 文章主旨和細節掌握",
            "數學考差了怎麼辦？": "從你的答題紀錄來看：\n1. 基礎概念需要加強：建議回歸課本例題\n2. 題型練習不足：建議每天做5道不同類型的題目\n3. 時間分配需要改善：可以先從簡單題開始作答",
            "如何安排讀書計畫？": "依據你的學習狀況，建議如下：\n1. 早上：專注力最好，安排數學等理科\n2. 下午：文科閱讀和整理\n3. 晚上：複習當天內容，準備明天進度",
            "考前一週該做什麼？": "考前一週的重點是：\n1. 複習重點整理筆記\n2. 做最後的模擬試題演練\n3. 充足睡眠，保持良好作息\n4. 檢查考試必需文具",
            "我的落點分析如何？": "根據你目前的成績：\n1. 前三志願建議選填：XX大學\n2. 需要加強的科目：數學、英文\n3. 建議可以先考量的科系：XX系、YY系"
        };

        // 等待一下模擬思考時間
        await new Promise(resolve => setTimeout(resolve, 1000));

        // 回傳對應的回應或預設回應
        return responses[message] || "讓我根據你的問題思考一下...（這是預設回應，實際系統會根據完整的問答邏輯來回答）";
    }
}