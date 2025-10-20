/**
 * 測試問答系統的回應生成
 */
import { generateResponse } from '../src/js/app.js';

describe('問答系統測試', () => {
    test('應該能夠產生有效的回應', async () => {
        const question = '我英文考差了，該怎麼辦？';
        const response = await generateResponse(question);
        
        expect(response).toBeTruthy();
        expect(typeof response).toBe('string');
    });
});