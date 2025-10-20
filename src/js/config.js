// 全域配置
export const config = {
    // GUN 數據庫配置
    gunPeers: ['https://gun-manhattan.herokuapp.com/gun'],
    
    // 圖表配置
    chartDefaults: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
            }
        }
    },
    
    // 分析配置
    analysis: {
        scoreRange: {
            min: 0,
            max: 100,
            warningThreshold: 20 // 超出平均值正負20分會觸發警告
        }
    }
};

// 初始化全域 GUN 實例
export const gun = new Gun(config.gunPeers);