import { asyncHandler, badRequest, HttpError } from "../utils/httpError.js";
import { retrieveChatContext } from "../services/aiChatService.js";
import { callGemini } from "../services/geminiService.js";

const windows = new Map();
function rateLimit(req, res, next) {
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now(); const entry = windows.get(key) || { start: now, count: 0 };
  if (now - entry.start > 60_000) { entry.start = now; entry.count = 0; }
  entry.count += 1; windows.set(key, entry);
  if (entry.count > 12) return res.status(429).json({ error: { message: "You have sent several messages quickly. Please wait a minute and try again." } });
  if (windows.size > 5000) for (const [k, v] of windows) if (now - v.start > 120_000) windows.delete(k);
  next();
}

export const chatRateLimit = rateLimit;
export const chat = (config) => asyncHandler(async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message) throw badRequest("Please enter a message before sending.");
  if (message.length > 1200) throw badRequest("Messages must be 1,200 characters or fewer.");
  const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
  const history = rawHistory.slice(-8).filter((m) => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string").map((m) => ({ role: m.role, content: m.content.slice(0, 1200) }));
  const context = await retrieveChatContext({ message, user: req.user || null });
  let answer;
  try {
    answer = config.geminiGenerate
      ? await config.geminiGenerate({ message, history, context, user: req.user || null })
      : await callGemini({ apiKey: config.geminiApiKey, model: config.geminiModel, message, history, context });
  } catch (err) {
    if (err?.status) throw new HttpError(err.status, err.message);
    throw err;
  }
  res.json({ answer });
});
