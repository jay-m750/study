// 成績分析與智能建議模組
export class ScoreAnalytics {
    constructor(scores = []) {
        this.scores = scores;
    }

    // 計算成績的合理範圍
    calculateScoreRange(subject) {
        if (this.scores.length === 0) return { min: 0, max: 100 };

        const subjectScores = this.scores.map(score => score[subject]);
        const avg = this.calculateAverage(subjectScores);
        const std = this.calculateStandardDeviation(subjectScores);
        
        // 使用平均值±2個標準差作為合理範圍
        return {
            min: Math.max(0, Math.round(avg - 2 * std)),
            max: Math.min(100, Math.round(avg + 2 * std))
        };
    }

    // 預測下次考試可能的成績範圍
    predictNextScore(subject) {
        if (this.scores.length < 2) return null;

        // 取最近三次成績計算趨勢
        const recentScores = this.scores
            .slice(-3)
            .map(score => score[subject]);

        // 計算平均變化率
        let changes = [];
        for (let i = 1; i < recentScores.length; i++) {
            changes.push(recentScores[i] - recentScores[i-1]);
        }
        const avgChange = changes.reduce((a, b) => a + b, 0) / changes.length;

        // 預測範圍
        const lastScore = recentScores[recentScores.length - 1];
        const predictedScore = lastScore + avgChange;
        
        return {
            predicted: Math.round(predictedScore),
            range: {
                min: Math.max(0, Math.round(predictedScore - 5)),
                max: Math.min(100, Math.round(predictedScore + 5))
            }
        };
    }

    // 檢查成績是否異常
    checkScoreAnomaly(score, subject) {
        const range = this.calculateScoreRange(subject);
        
        if (score < range.min || score > range.max) {
            return {
                isAnomaly: true,
                message: `這個分數與您過去的${subject}成績差異較大，請確認是否正確。
                         您過去的成績範圍通常在${range.min}~${range.max}分之間。`
            };
        }

        return {
            isAnomaly: false,
            message: null
        };
    }

    // 生成成績改進建議
    generateImprovement(subject) {
        if (this.scores.length < 2) return null;

        const recentScores = this.scores.slice(-3);
        const trend = this.analyzeTrend(recentScores.map(s => s[subject]));
        const lastScore = recentScores[recentScores.length - 1][subject];

        let suggestion = '';
        if (trend === 'improving') {
            suggestion = `您的${subject}成績正在穩定進步中，建議：
            1. 保持現有的讀書方法
            2. 可以嘗試更有挑戰性的題目
            3. 紀錄目前有效的讀書策略`;
        } else if (trend === 'declining') {
            suggestion = `您的${subject}成績有下滑趨勢，建議：
            1. 檢視最近的讀書方法改變
            2. 加強基礎概念複習
            3. 考慮調整讀書時間分配`;
        } else {
            suggestion = `您的${subject}成績維持平穩，建議：
            1. 找出突破目前瓶頸的方法
            2. 嘗試不同的解題策略
            3. 適度增加練習題目的難度`;
        }

        return {
            trend,
            lastScore,
            suggestion
        };
    }

    // 輔助方法：計算平均值
    calculateAverage(numbers) {
        return numbers.reduce((a, b) => a + b, 0) / numbers.length;
    }

    // 輔助方法：計算標準差
    calculateStandardDeviation(numbers) {
        const avg = this.calculateAverage(numbers);
        const squareDiffs = numbers.map(n => Math.pow(n - avg, 2));
        const avgSquareDiff = this.calculateAverage(squareDiffs);
        return Math.sqrt(avgSquareDiff);
    }

    // 輔助方法：分析趨勢
    analyzeTrend(scores) {
        if (scores.length < 2) return 'stable';

        let changes = 0;
        for (let i = 1; i < scores.length; i++) {
            changes += scores[i] - scores[i-1];
        }
        
        if (changes > 3) return 'improving';
        if (changes < -3) return 'declining';
        return 'stable';
    }
}