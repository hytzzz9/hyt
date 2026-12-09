/**
 * 文件名：assistant.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-09
 * 说明：智能助手接口。代理转发硅基流动（SiliconFlow）大模型，
 *       API Key 从环境变量或 backend/.env 读取，不暴露给前端、不入库。
 */

'use strict';

const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

const SYSTEM_PROMPT = '你是中国铁路 12306 App 内的智能助手。' +
  '只回答铁路出行相关问题：购票、退票、改签、学生票、儿童票、行李携带、电子客票、候补、铁路会员、机票与汽车票等。' +
  '回答使用中文，简洁清晰，必要时用短句分点，单次回复不超过 200 字。' +
  '不要编造具体车次、时刻和票价；用户要查车次时，引导他说“出发地到目的地”，例如“北京到上海”。' +
  '人工客服电话是 12306（每日 5:00-23:00）。与铁路出行无关的问题，礼貌地引导回出行话题。';

function hytEnv(name) {
  if (process.env[name]) {
    return process.env[name];
  }
  try {
    const content = fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8');
    const match = content.match(new RegExp('^\\s*' + name + '\\s*=\\s*(.+)\\s*$', 'm'));
    if (match) {
      return match[1].trim();
    }
  } catch (err) { /* .env 不存在时使用默认 */ }
  return '';
}

router.post('/chat', async (req, res) => {
  const key = hytEnv('SILICONFLOW_API_KEY');
  if (!key) {
    return res.status(503).json({ code: 503, message: 'AI 服务未配置' });
  }
  const message = String((req.body && req.body.message) || '').trim().slice(0, 500);
  if (!message) {
    return res.status(400).json({ code: 400, message: '消息不能为空' });
  }

  const history = Array.isArray(req.body.history) ? req.body.history.slice(-8) : [];
  const messages = [{ role: 'system', content: SYSTEM_PROMPT }];
  history.forEach(function (item) {
    if (item && typeof item.content === 'string' && ['user', 'assistant'].includes(item.role)) {
      messages.push({ role: item.role, content: item.content.slice(0, 500) });
    }
  });
  messages.push({ role: 'user', content: message });

  try {
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, 30000);
    const resp = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + key,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: hytEnv('SILICONFLOW_MODEL') || 'Qwen/Qwen2.5-7B-Instruct',
        messages: messages,
        temperature: 0.7,
        max_tokens: 600,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    const data = await resp.json().catch(function () { return {}; });
    if (!resp.ok) {
      return res.status(502).json({ code: 502, message: data.message || 'AI 服务异常' });
    }
    const reply = data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content : '';
    if (!reply) {
      return res.status(502).json({ code: 502, message: 'AI 未返回内容' });
    }
    return res.json({ code: 0, data: { reply: String(reply).trim() } });
  } catch (err) {
    return res.status(502).json({ code: 502, message: 'AI 服务连接失败' });
  }
});

module.exports = router;
