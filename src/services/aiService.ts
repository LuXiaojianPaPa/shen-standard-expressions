import { JudgeResult } from '../types';
import { AI_CONFIG } from '../constants/config';
import { CATEGORIES } from '../data/categories';

/**
 * 调用 DeepSeek API 评判规范词答案
 */
export async function judgeVocabAnswer(
  regular: string,
  userAnswer: string,
  standardAnswers: string[],
  apiKey: string
): Promise<JudgeResult> {
  const prompt = `你是一位申论考试阅卷专家，正在批改"规范词训练"题目。

题目：请将以下常规表达改写为规范的申论用语。
常规表达："${regular}"
参考答案：${standardAnswers.map(s => `"${s}"`).join('、')}
考生答案："${userAnswer}"

请评判考生答案：
1. 与参考答案的语义相似度（0-100分，60分为合格线）
2. 是否合格（>=60分为true）
3. 简短点评（30字以内，指出优点或不足）

请仅返回以下JSON格式，不要有其他内容：
{"score": 数字, "isCorrect": true/false, "feedback": "点评文字", "reference": "推荐的规范词"}`;

  return callDeepSeekAPI(prompt, apiKey);
}

/**
 * 调用 DeepSeek API 评判句子改写
 */
export async function judgeRewriteAnswer(
  regularSentence: string,
  userAnswer: string,
  referenceAnswer: string,
  apiKey: string
): Promise<JudgeResult> {
  const refStr = referenceAnswer
    ? `参考答案提示：${referenceAnswer}\n请根据提示给出一个标准改写作为 reference 字段。`
    : '请自行给出一个标准改写作为 reference 字段。';

  const prompt = `你是一位申论考试阅卷专家，正在批改"句子改写"题目。

原句："${regularSentence}"
${refStr}
考生改写："${userAnswer}"

请从以下维度评判（0-100分，60分为合格线）：
- 是否准确使用了申论规范词
- 表达是否简洁有力
- 原意是否完整保留

请仅返回以下JSON格式，不要有其他内容：
{"score": 数字, "isCorrect": true/false, "feedback": "简短点评（40字以内）", "reference": "你的标准改写"}`;

  return callDeepSeekAPI(prompt, apiKey);
}

/**
 * AI 生成规范词训练题
 */
export async function generateVocabQuestion(category: string, apiKey: string): Promise<string> {
  const catLabel = CATEGORIES.find(c => c.key === category)?.label || '申论';
  const prompt = `你是一位申论考试命题专家。请生成一道"申论规范词训练"题目。

要求：
1. 给出一段口语化、啰嗦的常规表达（15-30字），需要考生将其改写为规范词。
2. 主题分类：${catLabel}
3. 不要给出答案或任何提示。
4. 只输出常规表达文本本身，不要加任何前缀、引号或解释。

请直接输出：`;

  const result = await callDeepSeek(prompt, apiKey);
  return result.trim().replace(/^["'""'']/g, '').replace(/["'""'']$/g, '');
}

/**
 * AI 生成句子改写题
 */
export async function generateRewriteQuestion(category: string, apiKey: string): Promise<{ sentence: string; targetWords: string[] }> {
  const catLabel = CATEGORIES.find(c => c.key === category)?.label || '申论';
  const prompt = `你是一位申论考试命题专家。请生成一道"句子改写"题目。

要求：
1. 给出一道需要改写的句子（30-60字），口语化、冗余表述。
2. 主题分类：${catLabel}
3. 同时给出该句子改写时应使用的2-3个目标规范词。
4. 不要给出参考答案。
5. 只返回以下JSON格式，不要有其他内容：
{"sentence": "需要改写的原句", "targetWords": ["规范词1", "规范词2"]}`;

  const result = await callDeepSeek(prompt, apiKey);
  const match = result.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('AI出题格式异常，请重试');
  const parsed = JSON.parse(match[0]);
  return {
    sentence: parsed.sentence || '',
    targetWords: parsed.targetWords || [],
  };
}

/**
 * 纯文本调用 DeepSeek（不解析JSON）
 */
async function callDeepSeek(prompt: string, apiKey: string): Promise<string> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), AI_CONFIG.timeout);

  try {
    const response = await fetch(AI_CONFIG.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: AI_CONFIG.model,
        messages: [
          { role: 'system', content: '你是一位专业的申论考试命题和阅卷专家。' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.8,
        max_tokens: 512,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`API请求失败: ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('AI响应超时，请重试');
    }
    throw error;
  }
}

/**
 * 通用 DeepSeek API 调用（返回JSON评判结果）
 */
async function callDeepSeekAPI(prompt: string, apiKey: string): Promise<JudgeResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), AI_CONFIG.timeout);

  try {
    const response = await fetch(AI_CONFIG.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: AI_CONFIG.model,
        messages: [
          { role: 'system', content: '你是一位专业的申论阅卷老师。请严格按照要求的JSON格式返回评判结果。' },
          { role: 'user', content: prompt },
        ],
        temperature: AI_CONFIG.temperature,
        max_tokens: AI_CONFIG.maxTokens,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API请求失败: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    // 提取 JSON
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('AI返回格式异常，请重试');
    }

    const result: JudgeResult = JSON.parse(jsonMatch[0]);

    // 校验必要字段
    if (typeof result.score !== 'number' || typeof result.feedback !== 'string') {
      throw new Error('AI返回数据不完整，请重试');
    }

    result.score = Math.max(0, Math.min(100, Math.round(result.score)));
    result.isCorrect = result.score >= 60;

    return result;
  } catch (error: any) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      throw new Error('AI响应超时，请检查网络后重试');
    }
    throw new Error(error.message || 'AI服务异常，请稍后重试');
  }
}
