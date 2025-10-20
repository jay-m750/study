import { gun } from './app.js';
import { ScoreAnalytics } from './scoreAnalytics.js';

export class ScoreManager {
    constructor() {
        this.scores = [];
        this.charts = {};
        this.analytics = new ScoreAnalytics([]);
        this.setupEventListeners();
        this.loadScores();
        this.initializeCharts();
    }

    setupEventListeners() {
        // 成績表單提交
        const scoreForm = document.getElementById('scoreForm');
        scoreForm.addEventListener('submit', (e) => this.handleScoreSubmit(e));

        // 即時成績驗證
        ['chinese', 'english', 'math'].forEach(subject => {
            const input = scoreForm.querySelector(`input[name="${subject}"]`);
            input.addEventListener('input', (e) => this.validateScore(e.target));
            input.addEventListener('change', (e) => this.showPrediction(e.target));
        });

        // 圖表類型切換
        document.querySelectorAll('[data-chart]').forEach(button => {
            button.addEventListener('click', (e) => this.switchChartType(e.target.dataset.chart));
        });

        // 匯出按鈕
        document.querySelectorAll('[data-export]').forEach(button => {
            button.addEventListener('click', (e) => this.exportData(e.target.dataset.export));
        });
    }

    // 成績輸入驗證
    validateScore(input) {
        const score = parseInt(input.value);
        const subject = input.name;
        
        // 基本範圍驗證
        if (isNaN(score) || score < 0 || score > 100) {
            this.showValidationMessage(input, '請輸入0-100之間的分數');
            return false;
        }

        // 檢查異常值
        const anomaly = this.analytics.checkScoreAnomaly(score, subject);
        if (anomaly.isAnomaly) {
            this.showValidationMessage(input, anomaly.message, 'warning');
        } else {
            this.clearValidationMessage(input);
        }

        return true;
    }

    // 顯示預測分析
    showPrediction(input) {
        const subject = input.name;
        const prediction = this.analytics.predictNextScore(subject);
        
        if (prediction) {
            const messageElement = input.parentElement.querySelector('.score-prediction');
            if (!messageElement) {
                const div = document.createElement('div');
                div.className = 'score-prediction text-muted small mt-1';
                input.parentElement.appendChild(div);
            }
            
            messageElement.textContent = `預期下次考試分數範圍：${prediction.range.min}-${prediction.range.max}分`;
        }
    }

    // 顯示驗證訊息
    showValidationMessage(input, message, type = 'error') {
        const messageElement = input.parentElement.querySelector('.validation-message');
        if (!messageElement) {
            const div = document.createElement('div');
            div.className = `validation-message ${type} small mt-1`;
            input.parentElement.appendChild(div);
        }
        
        messageElement.textContent = message;
        messageElement.className = `validation-message ${type} small mt-1`;
        
        if (type === 'error') {
            input.classList.add('is-invalid');
        } else {
            input.classList.add('is-warning');
        }
    }

    // 清除驗證訊息
    clearValidationMessage(input) {
        const messageElement = input.parentElement.querySelector('.validation-message');
        if (messageElement) {
            messageElement.remove();
        }
        input.classList.remove('is-invalid', 'is-warning');
    }

    async handleScoreSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        // 驗證所有成績輸入
        const subjects = ['chinese', 'english', 'math'];
        const hasErrors = subjects.some(subject => {
            const input = e.target.querySelector(`input[name="${subject}"]`);
            return !this.validateScore(input);
        });

        if (hasErrors) {
            this.showNotification('請檢查成績輸入是否正確', 'error');
            return;
        }

        const scoreData = {
            id: Date.now(),
            date: formData.get('examDate'),
            type: formData.get('examType'),
            chinese: parseInt(formData.get('chinese')),
            english: parseInt(formData.get('english')),
            math: parseInt(formData.get('math')),
            notes: formData.get('notes'),
            timestamp: new Date().toISOString()
        };

        // 儲存到 GUN
        await this.saveScore(scoreData);
        
        // 更新界面
        this.updateUI();
        
        // 生成並顯示改進建議
        this.showImprovementSuggestions(scoreData);
        
        // 重置表單
        e.target.reset();
        
        // 顯示成功訊息
        this.showNotification('成績儲存成功！');
    }

    // 顯示改進建議
    showImprovementSuggestions(scoreData) {
        const subjects = ['chinese', 'english', 'math'];
        let suggestions = subjects.map(subject => {
            const improvement = this.analytics.generateImprovement(subject);
            if (!improvement) return null;

            return `
                <div class="improvement-suggestion mb-3">
                    <h6 class="text-${this.getTrendColor(improvement.trend)}">${subject}：${this.getTrendIcon(improvement.trend)}</h6>
                    <p class="small mb-2">${improvement.suggestion}</p>
                </div>
            `;
        }).filter(Boolean);

        if (suggestions.length > 0) {
            const modal = new bootstrap.Modal(document.getElementById('improvementModal'));
            document.getElementById('improvementContent').innerHTML = suggestions.join('');
            modal.show();
        }
    }

    // 輔助方法：獲取趨勢顏色
    getTrendColor(trend) {
        switch(trend) {
            case 'improving': return 'success';
            case 'declining': return 'danger';
            default: return 'warning';
        }
    }

    // 輔助方法：獲取趨勢圖標
    getTrendIcon(trend) {
        switch(trend) {
            case 'improving': return '↗️ 上升趨勢';
            case 'declining': return '↘️ 下降趨勢';
            default: return '→ 維持平穩';
        }
    }

    async saveScore(scoreData) {
        return new Promise((resolve) => {
            gun.get('scores').get(scoreData.id).put(scoreData, ack => {
                if (ack.err) {
                    console.error('儲存失敗:', ack.err);
                } else {
                    this.scores.push(scoreData);
                    resolve(scoreData);
                }
            });
        });
    }

    loadScores() {
        gun.get('scores').map().once((data, id) => {
            if (data) {
                this.scores.push({...data, id});
                this.updateUI();
            }
        });
    }

    updateUI() {
        this.updateCharts();
        this.updateAverages();
        this.updateLastScores();
        this.updateScoreHistory();
    }

    initializeCharts() {
        // 折線圖
        const lineCtx = document.getElementById('scoreChart').getContext('2d');
        this.charts.line = new Chart(lineCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: '國文',
                        borderColor: '#007bff',
                        data: []
                    },
                    {
                        label: '英文',
                        borderColor: '#28a745',
                        data: []
                    },
                    {
                        label: '數學',
                        borderColor: '#17a2b8',
                        data: []
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }

    updateCharts() {
        const sortedScores = [...this.scores].sort((a, b) => 
            new Date(a.date) - new Date(b.date)
        );

        const labels = sortedScores.map(score => score.date);
        const datasets = [
            {
                label: '國文',
                data: sortedScores.map(score => score.chinese)
            },
            {
                label: '英文',
                data: sortedScores.map(score => score.english)
            },
            {
                label: '數學',
                data: sortedScores.map(score => score.math)
            }
        ];

        this.charts.line.data.labels = labels;
        this.charts.line.data.datasets.forEach((dataset, i) => {
            dataset.data = datasets[i].data;
        });
        this.charts.line.update();
    }

    updateAverages() {
        if (this.scores.length === 0) return;

        const avg = (arr) => Math.round(arr.reduce((a, b) => a + b) / arr.length);

        document.getElementById('chineseAvg').textContent = 
            avg(this.scores.map(s => s.chinese));
        document.getElementById('englishAvg').textContent = 
            avg(this.scores.map(s => s.english));
        document.getElementById('mathAvg').textContent = 
            avg(this.scores.map(s => s.math));
    }

    updateLastScores() {
        if (this.scores.length === 0) return;

        const lastScore = this.scores[this.scores.length - 1];
        document.getElementById('lastChinese').textContent = lastScore.chinese;
        document.getElementById('lastEnglish').textContent = lastScore.english;
        document.getElementById('lastMath').textContent = lastScore.math;
    }

    updateScoreHistory() {
        const tbody = document.getElementById('scoreHistory');
        tbody.innerHTML = '';

        [...this.scores]
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .forEach(score => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${score.date}</td>
                    <td>${this.getExamTypeText(score.type)}</td>
                    <td>${score.chinese}</td>
                    <td>${score.english}</td>
                    <td>${score.math}</td>
                    <td>${score.chinese + score.english + score.math}</td>
                    <td>${score.notes || '-'}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-danger" 
                                onclick="deleteScore('${score.id}')">
                            刪除
                        </button>
                    </td>
                `;
                tbody.appendChild(row);
            });
    }

    getExamTypeText(type) {
        const types = {
            mock: '模擬考',
            monthly: '月考',
            practice: '練習測驗'
        };
        return types[type] || type;
    }

    showNotification(message) {
        // TODO: 實作通知功能
        alert(message);
    }

    async exportData(format) {
        // TODO: 實作匯出功能
        alert(`即將支援${format}格式匯出`);
    }
}