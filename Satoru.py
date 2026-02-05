                photo=movie["poster_url"],
                caption=movie["message"],
                parse_mode="Markdown",
                reply_markup=InlineKeyboardMarkup(keyboard)
            )
        else:
            await context.bot.send_message(
                chat_id=REQUIRED_CHANNEL,
                text=movie["message"],
                parse_mode="Markdown",
                reply_markup=InlineKeyboardMarkup(keyboard)
            )
    except Exception as e:
        logger.error(f"خطأ بنشر الفيلم اليومي: {e}")

# ====== لوحة التحكم للمشرف =======
async def admin_panel(update: Update, context: ContextTypes.DEFAULT_TYPE):
    if update.effective_user.id != ADMIN_ID:
        await update.message.reply_text("يا حبيبي، هذا بس للمشرف!")
        return
    
    keyboard = [
        [InlineKeyboardButton("ضيف فلم للنشر اليومي", callback_data="add_movie")],
        [InlineKeyboardButton("شوف قائمة الأفلام المجدولة", callback_data="list_scheduled_movies")],
        [InlineKeyboardButton("حذف فلم مجدول", callback_data="delete_scheduled_movie")],
        [InlineKeyboardButton("غير وقت النشر اليومي", callback_data="change_time")],
        [InlineKeyboardButton("إحصائيات البوت", callback_data="stats")],
        [InlineKeyboardButton("نشر إعلان للقناة", callback_data="post_ad_channel")],
        [InlineKeyboardButton("بث رسالة لجميع المستخدمين", callback_data="broadcast_message_users")]
    ]
    
    await update.message.reply_text(
        "👨‍💻 *لوحة تحكم المشرف*",
        reply_markup=InlineKeyboardMarkup(keyboard),
        parse_mode="Markdown"
    )

# ====== معالجة اختيارات لوحة التحكم =======
async def handle_admin_choice(update: Update, context: ContextTypes.DEFAULT_TYPE):
    query = update.callback_query
    
    # تجاهل أزرار اللعبة
    if query.data.startswith("game_"):
        await handle_game_callbacks(update, context)
        return
    
    await query.answer()
    
    context.user_data.pop("awaiting_movie", None)
    context.user_data.pop("awaiting_time", None)
    context.user_data.pop("awaiting_ad_channel", None)
    context.user_data.pop("awaiting_broadcast_message_users", None)

    if query.data == "add_movie":
        await query.edit_message_text(
            "هات اسم الفيلم/المسلسل الي تريد تضيفه:",
            reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
        )
        context.user_data["awaiting_movie"] = True
    elif query.data == "list_scheduled_movies":
        if not scheduled_movies:
            await query.edit_message_text(
                "ماكو أفلام/مسلسلات مسجلة!",
                reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
            )
            return
        
        movies_list = "\n".join([f"{i+1}. {movie['title']} ({movie['media_type']})" for i, movie in enumerate(scheduled_movies)])
        await query.edit_message_text(
            f"🎬 *قائمة الأفلام/المسلسلات المجدولة:*\n\n{movies_list}", 
            parse_mode="Markdown",
            reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
        )
    elif query.data == "delete_scheduled_movie":
        if not scheduled_movies:
            await query.edit_message_text(
                "ماكو أفلام/مسلسلات مجدولة للحذف!",
                reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
            )
            return
        
        delete_keyboard_buttons = []
        for i, movie in enumerate(scheduled_movies):
            delete_keyboard_buttons.append([InlineKeyboardButton(f"حذف: {movie['title']}", callback_data=f"delete_movie_{i}")])
        delete_keyboard_buttons.append([InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")])
        
        await query.edit_message_text(
            "اختار الفيلم/المسلسل الي تريد تحذفه:",
            reply_markup=InlineKeyboardMarkup(delete_keyboard_buttons)
        )
    elif query.data.startswith("delete_movie_"):
        index_to_delete = int(query.data.split("_")[2])
        if 0 <= index_to_delete < len(scheduled_movies):
            deleted_movie = scheduled_movies.pop(index_to_delete)
            await query.edit_message_text(
                f"✅ تم حذف {deleted_movie['media_type']} *{deleted_movie['title']}* من القائمة.",
                parse_mode="Markdown",
                reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
            )
        else:
            await query.edit_message_text(
                "خطأ: العنصر غير موجود.",
                reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
            )
    elif query.data == "change_time":
        await query.edit_message_text(
            "ارسلي الوقت الجديد بصيغة 24 ساعة (مثال: 22:00):",
            reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
        )
        context.user_data["awaiting_time"] = True
    elif query.data == "stats":
        stats_msg = f"""
📊 *إحصائيات البوت:*
        
👥 عدد المستخدمين: {len(user_ids_for_broadcast)}
🧠 مستخدمين بذاكرة نشطة: {len(user_conversations)}
🎮 جلسات لعب نشطة: {len(game_sessions)}
🎬 أفلام مجدولة: {len(scheduled_movies)}
⏰ وقت النشر: {context.job_queue.get_jobs_by_name("daily_movie")[0].next_t.strftime('%H:%M') if context.job_queue.get_jobs_by_name("daily_movie") else "غير محدد"}
"""
        await query.edit_message_text(
            stats_msg, 
            parse_mode="Markdown",
            reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
        )
    elif query.data == "post_ad_channel":
        await query.edit_message_text(
            "ارسلي الإعلان الي تريد تنشره بالقناة:",
            reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
        )
        context.user_data["awaiting_ad_channel"] = True
    elif query.data == "broadcast_message_users":
        await query.edit_message_text(
            "ارسلي الرسالة الي تريد تبثها لكل المستخدمين:",
            reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
        )
        context.user_data["awaiting_broadcast_message_users"] = True
    elif query.data == "back_to_admin_panel":
        keyboard = [
            [InlineKeyboardButton("ضيف فلم للنشر اليومي", callback_data="add_movie")],
            [InlineKeyboardButton("شوف قائمة الأفلام المجدولة", callback_data="list_scheduled_movies")],
            [InlineKeyboardButton("حذف فلم مجدول", callback_data="delete_scheduled_movie")],
            [InlineKeyboardButton("غير وقت النشر اليومي", callback_data="change_time")],
            [InlineKeyboardButton("إحصائيات البوت", callback_data="stats")],
            [InlineKeyboardButton("نشر إعلان للقناة", callback_data="post_ad_channel")],
            [InlineKeyboardButton("بث رسالة لجميع المستخدمين", callback_data="broadcast_message_users")]
        ]
        await query.edit_message_text(
            "👨‍💻 *لوحة تحكم المشرف*",
            reply_markup=InlineKeyboardMarkup(keyboard),
            parse_mode="Markdown"
        )

# ====== معالجة رسائل المشرف =======
async def handle_admin_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    if update.effective_user.id != ADMIN_ID:
        return
    
    # التأكد من وجود نص في الرسالة
    if not update.message.text:
        return

    if context.user_data.get("awaiting_movie"):
        movie_name = update.message.text
        media_type_to_add = "movie"
        if any(kw in movie_name.lower() for kw in ["مسلسل", "series", "أنمي", "anime", "tv"]):
            media_type_to_add = "tv"

        media_info = await get_media_details(movie_name, media_type=media_type_to_add)
        
        if media_info:
            scheduled_movies.append(media_info)
            await update.message.reply_text(
                f"✅ تمت إضافة {media_info['media_type']} *{media_info['title']}* للقائمة",
                parse_mode="Markdown",
                reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
            )
        else:
            await update.message.reply_text(
                "ما لقيته! جرب اسم ثاني",
                reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
            )
        
        context.user_data["awaiting_movie"] = False
    
    elif context.user_data.get("awaiting_time"):
        new_time = update.message.text
        try:
            hour, minute = map(int, new_time.split(":"))
            
            for job in context.job_queue.get_jobs_by_name("daily_movie"):
                job.schedule_removal()
            
            context.job_queue.run_daily(
                daily_movie,
                time=datetime.time(hour, minute, 0),
                days=(0, 1, 2, 3, 4, 5, 6),
                name="daily_movie"
            )
            
            await update.message.reply_text(
                f"✅ تم تغيير وقت النشر لـ {new_time}",
                reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
            )
        except Exception as e:
            await update.message.reply_text(
                f"الصيغة غلط! استخدم هالشكل: 22:00\nالخطأ: {e}",
                reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
            )
        
        context.user_data["awaiting_time"] = False
    
    elif context.user_data.get("awaiting_ad_channel"):
        ad_text = update.message.text
        try:
            await context.bot.send_message(
                chat_id=REQUIRED_CHANNEL,
                text=f"📢 *إعلان هام:*\n\n{ad_text}",
                parse_mode="Markdown"
            )
            await update.message.reply_text(
                "✅ تم نشر الإعلان في القناة بنجاح",
                reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
            )
        except Exception as e:
            await update.message.reply_text(
                f"❌ خطأ بنشر الإعلان: {e}",
                reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
            )
        
        context.user_data["awaiting_ad_channel"] = False
    
    elif context.user_data.get("awaiting_broadcast_message_users"):
        broadcast_text = update.message.text
        success_count = 0
        fail_count = 0
        for user_id in list(user_ids_for_broadcast): 
            try:
                await context.bot.send_message(
                    chat_id=user_id,
                    text=f"📣 *رسالة من المشرف:*\n\n{broadcast_text}",
                    parse_mode="Markdown"
                )
                success_count += 1
                await asyncio.sleep(0.1)
            except Exception as e:
                logger.error(f"فشل إرسال رسالة بث للمستخدم {user_id}: {e}")
                user_ids_for_broadcast.discard(user_id)
                fail_count += 1
        
        await update.message.reply_text(
            f"✅ تم بث الرسالة بنجاح إلى {success_count} مستخدم.\n❌ فشل إرسال إلى {fail_count} مستخدم.",
            reply_markup=InlineKeyboardMarkup([[InlineKeyboardButton("رجوع", callback_data="back_to_admin_panel")]])
        )
        context.user_data["awaiting_broadcast_message_users"] = False




# ====== دالة معلومات المطور (ديناميكية ومصححة لـ HTML) =======
async def dev_info_group(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """جلب معلومات المطور (الافتار، الاسم، اليوزر) ديناميكياً باستخدام HTML. يعمل فقط إذا كانت 'المطور' كلمة منفصلة."""
    message_text = update.message.text.strip()
    user_id = update.effective_user.id
    
    # 📌 التعديل: التحقق من أن الكلمة هي "المطور" فقط (مع أو بدون نداء البوت)
    lowered_text = message_text.lower()
    bot_username = f"@{context.bot.username.lower()}" if context.bot.username else ""
    
    is_developer_command = False
    if lowered_text == "المطور" or lowered_text == "مطور":
        is_developer_command = True
    elif bot_username and (lowered_text == bot_username + " المطور" or lowered_text == bot_username + " مطور"):
        is_developer_command = True
        
    if not is_developer_command:
        return False # ليس الأمر المطلوب

    # تحقق من الاشتراك قبل جلب معلومات المطور
    if not await is_user_member(user_id, context):
        await update.message.reply_text(
            f"⚠️ يجب الانضمام إلى القناة {REQUIRED_CHANNEL} أولاً",
            reply_markup=InlineKeyboardMarkup([
                [InlineKeyboardButton("انضم للقناة", url=f"https://t.me/{REQUIRED_CHANNEL[1:]}")]
            ])
        )
        return True

    try:
        # 1. جلب معلومات المستخدم (المطور) ديناميكياً باستخدام get_chat
        dev_user = await context.bot.get_chat(ADMIN_ID)
        dev_username = f"@{dev_user.username}" if dev_user.username else "غير متوفر"
        dev_name = dev_user.full_name or dev_user.first_name or "المطور" 
        
        # 2. إعداد الرسالة باستخدام تنسيق HTML لتجنب أخطاء Markdown
        bio = "Stop trying to control everything just let go. @imJusus"
        bot_dev = "Satoru"
        
        reply_message = f"""
Satoru.:
• Dev Bot ↦ {bot_dev}
━━━━━━━━━━━━
• Dev ↦  <b>{dev_name}</b>
• Bio ↦ {bio}
• User ↦ {dev_username}
"""
        keyboard = InlineKeyboardMarkup([
            [InlineKeyboardButton("Satoru", url=f"https://t.me/{dev_user.username}" if dev_user.username else "")]
        ])

        # 3. محاولة جلب الصورة الشخصية بأمان
        latest_photo_file_id = None
        try:
            photos = await context.bot.get_user_profile_photos(ADMIN_ID, limit=1)
            if photos.photos and photos.photos[0]:
                latest_photo_file_id = photos.photos[0][-1].file_id 
        except Exception as photo_e:
            logger.warning(f"لم يتمكن البوت من جلب الصورة الشخصية للمطور: {photo_e}")

        # 4. إرسال الرد باستخدام ParseMode.HTML
        if latest_photo_file_id:
            await update.message.reply_photo(
                photo=latest_photo_file_id,
                caption=reply_message,
                # 📢 التغيير المهم هنا 📢
                parse_mode=ParseMode.HTML,
                reply_markup=keyboard
            )
        else:
            await update.message.reply_text(
                reply_message, 
                # 📢 التغيير المهم هنا 📢
                parse_mode=ParseMode.HTML,
                reply_markup=keyboard
            )
            
        return True 
        
    except Exception as e:
        logger.error(f"خطأ رئيسي في جلب معلومات المطور: {e}")
        error_detail = f"خطأ: {e}" if user_id == ADMIN_ID else ""
        await update.message.reply_text(f"عذراً، صار خطأ ما قدرت أجيب معلومات المطور حالياً. {error_detail}")
        return True







async def post_to_channel(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    user = update.effective_user

    if user.id != ADMIN_ID:
        return

    msg = update.message
    target = msg.reply_to_message if msg.reply_to_message else msg
    caption = target.caption or ""

    try:
        if target.text:
            await context.bot.send_message(
                chat_id=REQUIRED_CHANNEL,
                text=target.text,
                parse_mode=ParseMode.MARKDOWN
            )
        elif target.photo:
            await context.bot.send_photo(
                chat_id=REQUIRED_CHANNEL,
                photo=target.photo[-1].file_id,
                caption=caption,
                parse_mode=ParseMode.MARKDOWN
            )
        elif target.video:
            await context.bot.send_video(
                chat_id=REQUIRED_CHANNEL,
                video=target.video.file_id,
                caption=caption,
                parse_mode=ParseMode.MARKDOWN
            )
        elif target.document:
            await context.bot.send_document(
                chat_id=REQUIRED_CHANNEL,
                document=target.document.file_id,
(Content truncated due to size limit. Use line ranges to read remaining content)