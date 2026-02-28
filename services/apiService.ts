
import { SelectedCard } from '../types';

const DIFY_API_KEY = 'app-wU9C3cqVvSdVSkSqsTaxhNC5'; 

/**
 * Provides a fresh interpretation from the Dify workflow.
 * Throws errors on failure to allow UI to trigger retry logic.
 */
export async function getTarotInterpretation(question: string, cards: SelectedCard[]): Promise<string> {
  const cardsString = cards.map(c => `${c.card.name} (${c.orientation})`).join(', ');
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000);

  try {
    if (!DIFY_API_KEY) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      return `[测试模式] 牌组：${cardsString}。指引：当下的挑战是成长的契机。`;
    }

    const payload = {
      inputs: {
        question: question.trim(),
        cards: cardsString
      },
      // 保持无状态调用，确保每次请求独立
      response_mode: "blocking",
      user: `user_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`
    };

    const response = await fetch('https://api.dify.ai/v1/workflows/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DIFY_API_KEY}`
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    const interpretation = data?.data?.outputs?.answer;
    
    if (!interpretation) {
      throw new Error("EMPTY_RESPONSE");
    }

    return interpretation;
  } catch (error: any) {
    clearTimeout(timeoutId);
    console.error("Tarot Interpretation Error:", error);
    
    if (error.name === 'AbortError') {
      throw new Error("TIMEOUT");
    }
    throw error;
  }
}
