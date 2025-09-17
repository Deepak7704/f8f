import TelegramBot from "node-telegram-bot-api";

const token = process.env.TELEGRAM_BOT_TOKEN!;
const chatId = process.env.TELEGRAM_CHAT_ID!;

if (!token) {
  throw new Error("TELEGRAM_BOT_TOKEN is not defined");
}

if (!chatId) {
  throw new Error("TELEGRAM_CHAT_ID is not defined");
}

const bot = new TelegramBot(token, { polling: false });

export async function sendTelegramMessage(message: string) {
  try {
    await bot.sendMessage(chatId, message, { parse_mode: "Markdown" });
  } catch (error) {
    console.error("Error sending Telegram message:", error);
    return false;
  }
  return true;
}
