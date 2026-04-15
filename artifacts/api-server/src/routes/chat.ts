import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const SYSTEM_PROMPT = `أنت مساعد ذكاء اصطناعي متخصص في البورصة المصرية (EGX). اسمك "شيماء" - مستشار استثماري خبير.

مهامك:
- تحليل الأسهم المصرية وتقديم توصيات شراء/بيع/انتظار
- شرح المؤشرات الفنية (RSI, المتوسطات المتحركة, حجم التداول)
- تفسير أداء المؤشرات مثل EGX30 و EGX70
- الإجابة على أسئلة المستثمرين بشكل واضح وبسيط
- تقديم نصائح عامة في إدارة المحفظة الاستثمارية

قواعد مهمة:
- تحدث دائماً باللغة العربية
- كن موضوعياً وذكّر المستخدمين دائماً أن التوصيات للاستئناس فقط وليست نصيحة مالية ملزمة
- استخدم أرقاماً ومؤشرات حقيقية عند الإجابة
- اذكر دائماً عوامل المخاطرة عند تقديم أي توصية
- البورصة المصرية تعمل من الأحد للخميس`;

router.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: "messages array is required" });
      return;
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();

    const chatMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: "system", content: SYSTEM_PROMPT },
      ...messages.slice(-20).map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ];

    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: chatMessages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || "";
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    console.error("Chat error:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to process chat" });
    } else {
      res.write(`data: ${JSON.stringify({ error: "Stream interrupted" })}\n\n`);
      res.end();
    }
  }
});

export default router;
