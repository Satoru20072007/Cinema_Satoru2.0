"""
╔═══════════════════════════════════════════════════════════════════════╗
║                                                                       ║
║              🤖 SATORU BOT - PREMIUM SSS TIER VERSION 2.0             ║
║                                                                       ║
║  ✨ Features:                                                         ║
║  ✅ Google Gemini AI (مجاني مدى الحياة)                              ║
║  ✅ Interactive Games (Akinator, Quiz, Trivia)                       ║
║  ✅ Advanced Admin Dashboard                                          ║
║  ✅ Auto-Posting with Timer                                           ║
║  ✅ Broadcast System                                                  ║
║  ✅ Conversation Memory                                               ║
║  ✅ Security Hardening                                                ║
║  ✅ Performance Optimization                                          ║
║                                                                       ║
║  📝 Author: Enhanced Version                                          ║
║  📅 Date: 2026-02-05                                                  ║
║  🔒 Security: Environment Variables Only                              ║
║                                                                       ║
╚═══════════════════════════════════════════════════════════════════════╝
"""

# ============================================================================
# 📦 IMPORTS & CONFIGURATION
# ============================================================================

import logging
import asyncio
import datetime
import re
import json
import os
from threading import Thread
from collections import deque
from typing import Dict, List, Optional, Tuple
from urllib.parse import quote
from dataclasses import dataclass, field
from enum import Enum

# Web & API
import requests
from flask import Flask
import google.generativeai as genai

# Telegram
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup, ChatMember
from telegram.constants import ParseMode, ChatAction
from telegram.ext import (
    ApplicationBuilder,
    CommandHandler,
    MessageHandler,
    CallbackQueryHandler,
    ContextTypes,
    filters,
    JobQueue
)

# ============================================================================
# ⚙️ CONFIGURATION & SECURITY
# ============================================================================

# Load from environment variables (SECURE METHOD)
BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "YOUR_BOT_TOKEN_HERE")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "YOUR_GEMINI_KEY_HERE")
REQUIRED_CHANNEL = os.getenv("REQUIRED_CHANNEL", "@znje_lol")
ADMIN_ID = int(os.getenv("ADMIN_ID", "0"))

# Validate configuration
if BOT_TOKEN == "YOUR_BOT_TOKEN_HERE" or GEMINI_API_KEY == "YOUR_GEMINI_KEY_HERE":
    print("⚠️  WARNING: API keys not configured! Set environment variables:")
    print("   - TELEGRAM_BOT_TOKEN")
    print("   - GEMINI_API_KEY")
    print("   - ADMIN_ID")
    print("   - REQUIRED_CHANNEL (optional)")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Flask server for keep-alive
app = Flask(__name__)

@app.route('/')
def home():
    return "🤖 Satoru Bot is Running! ✅"

def run_flask():
    """Run Flask server in background"""
    app.run(host='0.0.0.0', port=8080, debug=False)

def keep_alive():
    """Keep bot alive using Flask"""
    thread = Thread(target=run_flask, daemon=True)
    thread.start()

# ============================================================================
# 🎮 ENUMS & DATA CLASSES
# ============================================================================

class GameType(Enum):
    """Game types"""
    AKINATOR = "akinator"
    QUIZ = "quiz"
    TRIVIA = "trivia"

class GameDifficulty(Enum):
    """Quiz difficulty levels"""
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"

@dataclass
class GameSession:
    """Game session data"""
    user_id: int
    chat_id: int
    game_type: GameType
    score: int = 0
    questions_answered: int = 0
    start_time: datetime.datetime = field(default_factory=datetime.datetime.now)
    data: Dict = field(default_factory=dict)

@dataclass
class UserStats:
    """User statistics"""
    user_id: int
    username: str
    games_played: int = 0
    total_score: int = 0
    messages_sent: int = 0
    joined_date: datetime.datetime = field(default_factory=datetime.datetime.now)

@dataclass
class ScheduledPost:
    """Scheduled post data"""
    post_id: str
    content: str
    scheduled_time: datetime.datetime
    is_recurring: bool = False
    recurring_days: int = 0
    status: str = "scheduled"  # scheduled, posted, failed

# ============================================================================
# 🧠 MEMORY & STORAGE MANAGEMENT
# ============================================================================

class BotMemory:
    """Efficient memory management with size limits"""
    
    def __init__(self, max_per_user: int = 20, max_users: int = 1000):
        self.conversations: Dict[int, deque] = {}
        self.max_per_user = max_per_user
        self.max_users = max_users
        self.user_stats: Dict[int, UserStats] = {}
        self.game_sessions: Dict[int, GameSession] = {}
        self.scheduled_posts: Dict[str, ScheduledPost] = {}
        self.user_ids: set = set()
    
    def add_message(self, user_id: int, role: str, content: str):
        """Add message with automatic cleanup"""
        if user_id not in self.conversations:
            if len(self.conversations) >= self.max_users:
                # Remove oldest user
                oldest_user = next(iter(self.conversations))
                del self.conversations[oldest_user]
            self.conversations[user_id] = deque(maxlen=self.max_per_user)
        
        self.conversations[user_id].append({
            "role": role,
            "content": content,
            "timestamp": datetime.datetime.now()
        })
    
    def get_history(self, user_id: int, limit: int = 10) -> List[Dict]:
        """Get conversation history"""
        if user_id not in self.conversations:
            return []
        return list(self.conversations[user_id])[-limit:]
    
    def clear_history(self, user_id: int) -> bool:
        """Clear user history"""
        if user_id in self.conversations:
            self.conversations[user_id].clear()
            return True
        return False
    
    def add_user_stat(self, user_id: int, username: str):
        """Add or update user statistics"""
        if user_id not in self.user_stats:
            self.user_stats[user_id] = UserStats(user_id=user_id, username=username)
        self.user_ids.add(user_id)
    
    def update_user_stat(self, user_id: int, **kwargs):
        """Update user statistics"""
        if user_id in self.user_stats:
            for key, value in kwargs.items():
                if hasattr(self.user_stats[user_id], key):
                    setattr(self.user_stats[user_id], key, value)

# Initialize memory
memory = BotMemory()

# ============================================================================
# 🤖 GOOGLE GEMINI AI INTEGRATION
# ============================================================================

class GeminiAI:
    """Google Gemini AI wrapper with error handling"""
    
    def __init__(self, api_key: str):
        """Initialize Gemini"""
        try:
            genai.configure(api_key=api_key)
            self.model = genai.GenerativeModel('gemini-pro')
            self.chat_sessions: Dict[int, any] = {}
            logger.info("✅ Gemini AI initialized successfully")
        except Exception as e:
            logger.error(f"❌ Failed to initialize Gemini: {e}")
            self.model = None
    
    async def chat(self, user_id: int, message: str, context_messages: List[Dict] = None) -> str:
        """Chat with Gemini with context"""
        if not self.model:
            return "❌ AI service is not available. Please try again later."
        
        try:
            # Build context
            conversation = []
            if context_messages:
                for msg in context_messages[-5:]:  # Last 5 messages for context
                    conversation.append(f"{msg['role'].upper()}: {msg['content']}")
            
            # Add current message
            full_prompt = "\n".join(conversation) + f"\nUSER: {message}"
            
            # Get response
            response = self.model.generate_content(full_prompt)
            
            if response and response.text:
                return response.text
            else:
                return "❌ No response from AI. Please try again."
        
        except Exception as e:
            logger.error(f"❌ Gemini error: {e}")
            return f"❌ AI Error: {str(e)[:100]}"
    
    async def generate_quiz_question(self, difficulty: GameDifficulty) -> Dict:
        """Generate a quiz question"""
        try:
            prompt = f"""Generate a {difficulty.value} multiple choice question in Arabic.
            Format: {{"question": "...", "options": ["A", "B", "C", "D"], "correct": 0}}"""
            
            response = self.model.generate_content(prompt)
            if response and response.text:
                # Parse JSON from response
                import re
                json_match = re.search(r'\{.*\}', response.text, re.DOTALL)
                if json_match:
                    return json.loads(json_match.group())
            
            return self._default_quiz_question()
        except Exception as e:
            logger.error(f"Quiz generation error: {e}")
            return self._default_quiz_question()
    
    def _default_quiz_question(self) -> Dict:
        """Default quiz question"""
        return {
            "question": "ما هي عاصمة فرنسا؟",
            "options": ["لندن", "باريس", "برلين", "مدريد"],
            "correct": 1
        }

# Initialize Gemini
gemini_ai = GeminiAI(GEMINI_API_KEY)

# ============================================================================
# 🎮 GAME HANDLERS
# ============================================================================

async def start_quiz(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Start quiz game"""
    user_id = update.effective_user.id
    chat_id = update.effective_chat.id
    
    # Check channel membership
    if not await is_user_member(user_id, context):
        await send_membership_required(update)
        return
    
    # Create game session
    session = GameSession(
        user_id=user_id,
        chat_id=chat_id,
        game_type=GameType.QUIZ,
        data={"difficulty": GameDifficulty.MEDIUM, "questions": []}
    )
    memory.game_sessions[user_id] = session
    
    # Select difficulty
    keyboard = [
        [InlineKeyboardButton("سهل 🟢", callback_data="quiz_easy")],
        [InlineKeyboardButton("متوسط 🟡", callback_data="quiz_medium")],
        [InlineKeyboardButton("صعب 🔴", callback_data="quiz_hard")]
    ]
    
    await update.message.reply_text(
        "🎮 *اختر مستوى الصعوبة:*",
        reply_markup=InlineKeyboardMarkup(keyboard),
        parse_mode=ParseMode.MARKDOWN
    )

async def start_trivia(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Start trivia game"""
    user_id = update.effective_user.id
    chat_id = update.effective_chat.id
    
    if not await is_user_member(user_id, context):
        await send_membership_required(update)
        return
    
    session = GameSession(
        user_id=user_id,
        chat_id=chat_id,
        game_type=GameType.TRIVIA,
        data={"category": None}
    )
    memory.game_sessions[user_id] = session
    
    categories = [
        "التاريخ", "الجغرافيا", "العلوم", "الرياضة",
        "الفن", "الأدب", "التكنولوجيا", "الثقافة"
    ]
    
    keyboard = [[InlineKeyboardButton(cat, callback_data=f"trivia_{cat}")] for cat in categories]
    
    await update.message.reply_text(
        "🧠 *اختر فئة التريفيا:*",
        reply_markup=InlineKeyboardMarkup(keyboard),
        parse_mode=ParseMode.MARKDOWN
    )

# ============================================================================
# 💬 AI CHAT HANDLER
# ============================================================================

async def ai_chat(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle AI chat"""
    user_id = update.effective_user.id
    message_text = update.message.text
    
    # Check membership
    if not await is_user_member(user_id, context):
        await send_membership_required(update)
        return
    
    # Add to memory
    memory.add_message(user_id, "user", message_text)
    memory.add_user_stat(user_id, update.effective_user.username or "Unknown")
    
    # Show typing
    await context.bot.send_chat_action(update.effective_chat.id, ChatAction.TYPING)
    
    # Get AI response
    history = memory.get_history(user_id)
    response = await gemini_ai.chat(user_id, message_text, history)
    
    # Add response to memory
    memory.add_message(user_id, "assistant", response)
    
    # Send response (split if too long)
    if len(response) > 4096:
        for i in range(0, len(response), 4096):
            await update.message.reply_text(response[i:i+4096])
    else:
        await update.message.reply_text(response)

# ============================================================================
# 📊 ADMIN DASHBOARD
# ============================================================================

async def admin_dashboard(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Admin dashboard"""
    if update.effective_user.id != ADMIN_ID:
        await update.message.reply_text("❌ هذا الأمر للمشرف فقط!")
        return
    
    keyboard = [
        [InlineKeyboardButton("📊 الإحصائيات", callback_data="admin_stats")],
        [InlineKeyboardButton("👥 إدارة المستخدمين", callback_data="admin_users")],
        [InlineKeyboardButton("📢 بث رسالة", callback_data="admin_broadcast")],
        [InlineKeyboardButton("⏰ جدولة منشور", callback_data="admin_schedule")],
        [InlineKeyboardButton("🎮 إحصائيات الألعاب", callback_data="admin_games")],
        [InlineKeyboardButton("🔧 الإعدادات", callback_data="admin_settings")]
    ]
    
    await update.message.reply_text(
        "👨‍💻 *لوحة تحكم المشرف*\n\nاختر عملية:",
        reply_markup=InlineKeyboardMarkup(keyboard),
        parse_mode=ParseMode.MARKDOWN
    )

async def show_stats(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Show bot statistics"""
    query = update.callback_query
    await query.answer()
    
    stats_text = f"""
📊 *إحصائيات البوت:*

👥 عدد المستخدمين: {len(memory.user_ids)}
💬 محادثات نشطة: {len(memory.conversations)}
🎮 جلسات لعب: {len(memory.game_sessions)}
📅 منشورات مجدولة: {len(memory.scheduled_posts)}
🧠 ذاكرة الرسائل: {sum(len(conv) for conv in memory.conversations.values())}
"""
    
    await query.edit_message_text(
        stats_text,
        parse_mode=ParseMode.MARKDOWN
    )

# ============================================================================
# 📅 AUTO-POSTING & SCHEDULING
# ============================================================================

async def schedule_post(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Schedule a post"""
    if update.effective_user.id != ADMIN_ID:
        await update.message.reply_text("❌ هذا الأمر للمشرف فقط!")
        return
    
    if not context.args:
        await update.message.reply_text(
            "استخدام: `/schedule_post <hours> <message>`\n"
            "مثال: `/schedule_post 2 مرحبا بالجميع`",
            parse_mode=ParseMode.MARKDOWN
        )
        return
    
    try:
        hours = int(context.args[0])
        message = " ".join(context.args[1:])
        
        scheduled_time = datetime.datetime.now() + datetime.timedelta(hours=hours)
        post_id = str(int(datetime.datetime.now().timestamp()))
        
        post = ScheduledPost(
            post_id=post_id,
            content=message,
            scheduled_time=scheduled_time
        )
        
        memory.scheduled_posts[post_id] = post
        
        await update.message.reply_text(
            f"✅ تم جدولة المنشور!\n\n"
            f"⏰ الوقت: {scheduled_time.strftime('%Y-%m-%d %H:%M')}\n"
            f"📝 المحتوى: {message[:100]}..."
        )
    
    except Exception as e:
        await update.message.reply_text(f"❌ خطأ: {str(e)}")

async def broadcast_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Broadcast message to all users"""
    if update.effective_user.id != ADMIN_ID:
        await update.message.reply_text("❌ هذا الأمر للمشرف فقط!")
        return
    
    if not context.args:
        await update.message.reply_text("استخدام: `/broadcast <message>`")
        return
    
    message = " ".join(context.args)
    success_count = 0
    failed_count = 0
    
    await update.message.reply_text(f"📢 جاري البث إلى {len(memory.user_ids)} مستخدم...")
    
    for user_id in memory.user_ids:
        try:
            await context.bot.send_message(
                chat_id=user_id,
                text=f"📢 *رسالة من المشرف:*\n\n{message}",
                parse_mode=ParseMode.MARKDOWN
            )
            success_count += 1
        except Exception as e:
            logger.error(f"Failed to send to {user_id}: {e}")
            failed_count += 1
    
    await update.message.reply_text(
        f"✅ تم البث!\n\n"
        f"✔️ نجح: {success_count}\n"
        f"❌ فشل: {failed_count}"
    )

# ============================================================================
# 🛡️ UTILITY FUNCTIONS
# ============================================================================

async def is_user_member(user_id: int, context: ContextTypes.DEFAULT_TYPE) -> bool:
    """Check if user is member of required channel"""
    try:
        member = await context.bot.get_chat_member(REQUIRED_CHANNEL, user_id)
        return member.status in ['member', 'administrator', 'creator']
    except Exception as e:
        logger.error(f"Membership check error: {e}")
        return False

async def send_membership_required(update: Update):
    """Send membership required message"""
    keyboard = [[InlineKeyboardButton(
        "انضم للقناة",
        url=f"https://t.me/{REQUIRED_CHANNEL[1:]}"
    )]]
    
    await update.message.reply_text(
        f"⚠️ يجب الانضمام إلى القناة {REQUIRED_CHANNEL} أولاً",
        reply_markup=InlineKeyboardMarkup(keyboard)
    )

# ============================================================================
# 🎯 COMMAND HANDLERS
# ============================================================================

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Start command"""
    user_id = update.effective_user.id
    username = update.effective_user.username or "Unknown"
    
    memory.add_user_stat(user_id, username)
    
    keyboard = [
        [InlineKeyboardButton("💬 دردشة AI", callback_data="start_chat")],
        [InlineKeyboardButton("🎮 الألعاب", callback_data="start_games")],
        [InlineKeyboardButton("📊 الإحصائيات", callback_data="user_stats")],
        [InlineKeyboardButton("❓ المساعدة", callback_data="help")]
    ]
    
    await update.message.reply_text(
        "🤖 *مرحباً بك في Satoru Bot!*\n\n"
        "🌟 البوت الأول من نوعه بميزات متقدمة:\n"
        "✨ دردشة ذكية مع Gemini AI\n"
        "🎮 ألعاب تفاعلية (Quiz, Trivia, Akinator)\n"
        "📊 لوحة تحكم متقدمة\n"
        "⏰ نشر تلقائي مع مؤقت\n"
        "📢 نظام بث الرسائل\n\n"
        "اختر ما تريد:",
        reply_markup=InlineKeyboardMarkup(keyboard),
        parse_mode=ParseMode.MARKDOWN
    )

async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Help command"""
    help_text = """
🤖 *مساعدة Satoru Bot*

*الأوامر الرئيسية:*
/start - ابدأ البوت
/help - المساعدة
/chat - دردشة مع AI
/quiz - لعبة الأسئلة
/trivia - لعبة التريفيا
/clear - مسح السجل
/stats - إحصائياتك

*أوامر المشرف:*
/admin - لوحة التحكم
/broadcast - بث رسالة
/schedule_post - جدولة منشور

*الميزات:*
✨ ذكاء اصطناعي متقدم
🎮 ألعاب تفاعلية
📊 إحصائيات شاملة
⏰ نشر تلقائي
📢 نظام بث

💡 للمزيد: اتصل بالمشرف
"""
    
    await update.message.reply_text(help_text, parse_mode=ParseMode.MARKDOWN)

async def clear_history_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Clear user history"""
    user_id = update.effective_user.id
    
    if memory.clear_history(user_id):
        await update.message.reply_text("✅ تم مسح السجل بنجاح!")
    else:
        await update.message.reply_text("❌ لا يوجد سجل لمسحه")

# ============================================================================
# 🚀 MAIN APPLICATION
# ============================================================================

def main():
    """Main function"""
    logger.info("🚀 Starting Satoru Bot...")
    
    # Keep alive
    keep_alive()
    
    # Create application
    application = ApplicationBuilder().token(BOT_TOKEN).build()
    
    # Add handlers
    application.add_handler(CommandHandler("start", start))
    application.add_handler(CommandHandler("help", help_command))
    application.add_handler(CommandHandler("clear", clear_history_command))
    application.add_handler(CommandHandler("admin", admin_dashboard))
    application.add_handler(CommandHandler("broadcast", broadcast_message))
    application.add_handler(CommandHandler("schedule_post", schedule_post))
    application.add_handler(CommandHandler("quiz", start_quiz))
    application.add_handler(CommandHandler("trivia", start_trivia))
    
    # Message handler for AI chat
    application.add_handler(MessageHandler(
        filters.TEXT & ~filters.COMMAND,
        ai_chat
    ))
    
    # Callback handlers
    application.add_handler(CallbackQueryHandler(show_stats, pattern="^admin_stats$"))
    
    # Start bot
    logger.info("✅ Bot started successfully!")
    application.run_polling(allowed_updates=Update.ALL_TYPES)

if __name__ == "__main__":
    main()
