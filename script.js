/**
 * Chat Bot Template - Professional JavaScript
 * Clean, modular code following best practices
 * Handles chat functionality with advanced features
 * Includes typing indicator, timestamps, and localStorage
 */

// ============================================
// DOM ELEMENTS - عناصر DOM
// ============================================

const chatMessages = document.getElementById('chatMessages'); // منطقة الرسائل
const chatForm = document.getElementById('chatForm'); // نموذج الإدخال
const messageInput = document.getElementById('messageInput'); // حقل الإدخال
const sendButton = document.getElementById('sendButton'); // زر الإرسال
const typingIndicator = document.getElementById('typingIndicator'); // مؤشر الكتابة
const charCount = document.getElementById('charCount'); // عداد الأحرف

// ============================================
// CONFIGURATION - الإعدادات
// ============================================

const BOT_RESPONSES = { // ردود البوت
    greeting: [ // ردود الترحيب
        'مرحباً! كيف يمكنني مساعدتك اليوم؟',
        'أهلاً وسهلاً! أنا هنا لمساعدتك.',
        'مرحباً بك! كيف حالك اليوم؟'
    ],
    question: [ // ردود الأسئلة
        'هذا سؤال ممتاز! دعني أفكر في ذلك.',
        'فهمت سؤالك. دعني أقدم لك أفضل إجابة.',
        'شكراً على سؤالك. إليك ما أعرفه عن هذا الموضوع.'
    ],
    help: [ // ردود طلب المساعدة
        'بكل سرور! يمكنني مساعدتك في العديد من الأمور.',
        'أنا هنا لمساعدتك. ما الذي تحتاج إليه تحديداً؟',
        'سأساعدك بكل ما أستطيع. أخبرني بما تحتاجه.'
    ],
    thanks: [ // ردود الشكر
        'العفو! سعيد لأنني استطعت مساعدتك.',
        'لا شكر على واجب! أنا هنا دائماً لمساعدتك.',
        'من دواعي سروري! هل تحتاج أي شيء آخر؟'
    ],
    default: [ // الردود الافتراضية
        'شكراً لك على رسالتك. سأقوم بالرد قريباً.',
        'فهمت، دعني أفكر في ذلك.',
        'ممتاز! هل هناك شيء آخر تريد معرفته؟',
        'حسناً، سأحاول مساعدتك في ذلك.',
        'معلومات مفيدة! هل تريد معرفة المزيد؟'
    ],
    goodbye: [ // ردود الوداع
        'مع السلامة! أتمنى أن أكون قد ساعدتك.',
        'إلى اللقاء! لا تتردد في العودة في أي وقت.',
        'وداعاً! أتمنى لك يوماً رائعاً.'
    ]
};

const BOT_DELAY = 1500; // تأخير البوت بالميلي ثانية
const TYPING_DELAY = 800; // تأخير مؤشر الكتابة
const MAX_MESSAGE_LENGTH = 500; // الحد الأقصى لطول الرسالة
const STORAGE_KEY = 'chatBot_messages'; // مفتاح التخزين

// ============================================
// UTILITY FUNCTIONS - الدوال المساعدة
// ============================================

/**
 * Scrolls the messages container to the bottom smoothly
 * تمرير منطقة الرسائل للأسفل بسلاسة
 */
function scrollToBottom() {
    if (!chatMessages) return; // التحقق من وجود العنصر
    requestAnimationFrame(() => { // طلب إطار الرسوم المتحركة
        if (chatMessages.scrollTo) { // إذا كان scrollTo مدعوماً
            chatMessages.scrollTo({ // تمرير للأسفل
                top: chatMessages.scrollHeight, // إلى نهاية المحتوى
                behavior: 'smooth' // بشكل سلس
            });
        } else { // fallback للمتصفحات القديمة
            chatMessages.scrollTop = chatMessages.scrollHeight; // تمرير مباشر
        }
    });
}

/**
 * Gets a random response from an array
 * الحصول على رد عشوائي من المصفوفة
 * @param {string[]} responses - Array of response strings
 * @returns {string} Random response
 */
function getRandomResponse(responses) {
    if (!responses || responses.length === 0) { // إذا كانت المصفوفة فارغة
        return 'أعتذر، لا أستطيع الرد في الوقت الحالي.'; // رد افتراضي
    }
    const randomIndex = Math.floor(Math.random() * responses.length); // فهرس عشوائي
    return responses[randomIndex]; // إرجاع الرد العشوائي
}

/**
 * Checks if message is empty or only whitespace
 * التحقق من كون الرسالة فارغة أو تحتوي على مسافات فقط
 * @param {string} message - Message to validate
 * @returns {boolean} True if message is empty
 */
function isEmptyMessage(message) {
    return !message || message.trim().length === 0; // إرجاع true إذا كانت فارغة
}

/**
 * Formats timestamp to readable format
 * تنسيق الوقت بصيغة قابلة للقراءة
 * @param {Date} date - Date object
 * @returns {string} Formatted time string
 */
function formatTime(date) {
    const hours = date.getHours(); // الحصول على الساعات
    const minutes = date.getMinutes(); // الحصول على الدقائق
    const formattedHours = hours.toString().padStart(2, '0'); // تنسيق الساعات
    const formattedMinutes = minutes.toString().padStart(2, '0'); // تنسيق الدقائق
    return `${formattedHours}:${formattedMinutes}`; // إرجاع الوقت المنسق
}

/**
 * Updates character count display
 * تحديث عرض عداد الأحرف
 * @param {number} count - Current character count
 */
function updateCharCount(count) {
    if (charCount) { // إذا كان العداد موجود
        charCount.textContent = `${count}/${MAX_MESSAGE_LENGTH}`; // تحديث النص
        if (count > MAX_MESSAGE_LENGTH * 0.9) { // إذا تجاوز 90%
            charCount.style.color = '#ef4444'; // لون أحمر
        } else {
            charCount.style.color = ''; // لون افتراضي
        }
    }
}

/**
 * Shows typing indicator
 * إظهار مؤشر الكتابة
 */
function showTypingIndicator() {
    if (typingIndicator) { // إذا كان المؤشر موجود
        typingIndicator.classList.add('typing-indicator--visible'); // إضافة كلاس الظهور
        scrollToBottom(); // التمرير للأسفل
    }
}

/**
 * Hides typing indicator
 * إخفاء مؤشر الكتابة
 */
function hideTypingIndicator() {
    if (typingIndicator) { // إذا كان المؤشر موجود
        typingIndicator.classList.remove('typing-indicator--visible'); // إزالة كلاس الظهور
    }
}

// ============================================
// MESSAGE DISPLAY FUNCTIONS - دوال عرض الرسائل
// ============================================

/**
 * Creates a message element with timestamp
 * إنشاء عنصر رسالة مع الوقت
 * @param {string} text - Message text
 * @param {string} type - Message type ('user' or 'bot')
 * @param {Date} timestamp - Message timestamp
 * @returns {HTMLElement} Message element
 */
function createMessageElement(text, type, timestamp = new Date()) {
    const messageDiv = document.createElement('div'); // إنشاء div للرسالة
    messageDiv.className = `message message--${type}`; // إضافة الكلاسات
    
    const bubbleDiv = document.createElement('div'); // إنشاء div للفقاعة
    bubbleDiv.className = 'message__bubble'; // كلاس الفقاعة
    bubbleDiv.textContent = text; // نص الرسالة
    
    const timestampDiv = document.createElement('div'); // إنشاء div للوقت
    timestampDiv.className = 'message__timestamp'; // كلاس الوقت
    timestampDiv.textContent = formatTime(timestamp); // نص الوقت المنسق
    
    messageDiv.appendChild(bubbleDiv); // إضافة الفقاعة
    messageDiv.appendChild(timestampDiv); // إضافة الوقت
    
    return messageDiv; // إرجاع العنصر
}

/**
 * Displays a user message in the chat
 * عرض رسالة المستخدم في المحادثة
 * @param {string} text - Message text
 * @param {Date} timestamp - Message timestamp
 * @param {boolean} saveToStorage - Whether to save to storage (default: true)
 */
function displayUserMessage(text, timestamp = new Date(), saveToStorage = true) {
    const messageElement = createMessageElement(text, 'user', timestamp); // إنشاء عنصر الرسالة
    chatMessages.appendChild(messageElement); // إضافة للصفحة
    scrollToBottom(); // التمرير للأسفل
    if (saveToStorage) { // إذا كان يجب الحفظ
        saveMessageToStorage(text, 'user', timestamp); // حفظ في التخزين
    }
}

/**
 * Displays a bot message in the chat
 * عرض رسالة البوت في المحادثة
 * @param {string} text - Message text
 * @param {Date} timestamp - Message timestamp
 * @param {boolean} saveToStorage - Whether to save to storage (default: true)
 */
function displayBotMessage(text, timestamp = new Date(), saveToStorage = true) {
    hideTypingIndicator(); // إخفاء مؤشر الكتابة
    const messageElement = createMessageElement(text, 'bot', timestamp); // إنشاء عنصر الرسالة
    chatMessages.appendChild(messageElement); // إضافة للصفحة
    scrollToBottom(); // التمرير للأسفل
    if (saveToStorage) { // إذا كان يجب الحفظ
        saveMessageToStorage(text, 'bot', timestamp); // حفظ في التخزين
    }
}

// ============================================
// STORAGE FUNCTIONS - دوال التخزين
// ============================================

/**
 * Saves message to localStorage
 * حفظ الرسالة في التخزين المحلي
 * @param {string} text - Message text
 * @param {string} type - Message type
 * @param {Date} timestamp - Message timestamp
 */
function saveMessageToStorage(text, type, timestamp) {
    try { // محاولة الحفظ
        const messages = getMessagesFromStorage(); // الحصول على الرسائل المحفوظة
        messages.push({ // إضافة الرسالة الجديدة
            text, // النص
            type, // النوع
            timestamp: timestamp.toISOString() // الوقت بصيغة ISO
        });
        // Keep only last 100 messages - الاحتفاظ بآخر 100 رسالة فقط
        const recentMessages = messages.slice(-100); // أخذ آخر 100 رسالة
        localStorage.setItem(STORAGE_KEY, JSON.stringify(recentMessages)); // حفظ في التخزين
    } catch (error) { // في حالة الخطأ
        console.warn('Failed to save message to storage:', error); // تحذير في الكونسول
    }
}

/**
 * Gets messages from localStorage
 * الحصول على الرسائل من التخزين المحلي
 * @returns {Array} Array of message objects
 */
function getMessagesFromStorage() {
    try { // محاولة القراءة
        const stored = localStorage.getItem(STORAGE_KEY); // الحصول على البيانات
        return stored ? JSON.parse(stored) : []; // تحويل من JSON أو إرجاع مصفوفة فارغة
    } catch (error) { // في حالة الخطأ
        console.warn('Failed to load messages from storage:', error); // تحذير في الكونسول
        return []; // إرجاع مصفوفة فارغة
    }
}

/**
 * Loads messages from storage and displays them
 * تحميل الرسائل من التخزين وعرضها
 */
function loadMessagesFromStorage() {
    const messages = getMessagesFromStorage(); // الحصول على الرسائل
    messages.forEach(msg => { // لكل رسالة
        const timestamp = new Date(msg.timestamp); // تحويل الوقت
        if (msg.type === 'user') { // إذا كانت رسالة مستخدم
            displayUserMessage(msg.text, timestamp, false); // عرض بدون حفظ
        } else { // إذا كانت رسالة بوت
            displayBotMessage(msg.text, timestamp, false); // عرض بدون حفظ
        }
    });
}

/**
 * Clears messages from storage
 * مسح الرسائل من التخزين
 */
function clearStorage() {
    try { // محاولة المسح
        localStorage.removeItem(STORAGE_KEY); // حذف المفتاح
    } catch (error) { // في حالة الخطأ
        console.warn('Failed to clear storage:', error); // تحذير في الكونسول
    }
}

// ============================================
// BOT RESPONSE LOGIC - منطق ردود البوت
// ============================================

/**
 * Analyzes user message and returns appropriate bot response
 * تحليل رسالة المستخدم وإرجاع رد مناسب من البوت
 * @param {string} userMessage - User's message
 * @returns {string} Bot response
 */
function generateBotResponse(userMessage) {
    const lowerMessage = userMessage.toLowerCase().trim(); // تحويل للأحرف الصغيرة
    
    // Check for greetings - التحقق من الترحيب
    if (lowerMessage.includes('مرحبا') || lowerMessage.includes('أهلا') || 
        lowerMessage.includes('سلام') || lowerMessage.includes('السلام') ||
        lowerMessage.includes('صباح') || lowerMessage.includes('مساء')) {
        return getRandomResponse(BOT_RESPONSES.greeting); // رد ترحيبي
    }
    
    // Check for questions - التحقق من الأسئلة
    if (lowerMessage.includes('؟') || lowerMessage.includes('?') ||
        lowerMessage.includes('كيف') || lowerMessage.includes('ماذا') ||
        lowerMessage.includes('لماذا') || lowerMessage.includes('متى')) {
        return getRandomResponse(BOT_RESPONSES.question); // رد على سؤال
    }
    
    // Check for help requests - التحقق من طلب المساعدة
    if (lowerMessage.includes('مساعدة') || lowerMessage.includes('ساعد') ||
        lowerMessage.includes('مساعدة') || lowerMessage.includes('احتاج')) {
        return getRandomResponse(BOT_RESPONSES.help); // رد مساعدة
    }
    
    // Check for thanks - التحقق من الشكر
    if (lowerMessage.includes('شكرا') || lowerMessage.includes('شكراً') ||
        lowerMessage.includes('مشكور') || lowerMessage.includes('متشكر')) {
        return getRandomResponse(BOT_RESPONSES.thanks); // رد شكر
    }
    
    // Check for goodbye - التحقق من الوداع
    if (lowerMessage.includes('مع السلامة') || lowerMessage.includes('وداعا') || 
        lowerMessage.includes('إلى اللقاء') || lowerMessage.includes('باي')) {
        return getRandomResponse(BOT_RESPONSES.goodbye); // رد وداع
    }
    
    // Default response - الرد الافتراضي
    return getRandomResponse(BOT_RESPONSES.default);
}

/**
 * Simulates bot thinking delay and sends response
 * محاكاة تأخير تفكير البوت وإرسال الرد
 * @param {string} userMessage - User's message
 */
function sendBotResponse(userMessage) {
    sendButton.disabled = true; // تعطيل زر الإرسال
    showTypingIndicator(); // إظهار مؤشر الكتابة
    
    setTimeout(() => { // بعد التأخير
        const botResponse = generateBotResponse(userMessage); // توليد رد البوت
        displayBotMessage(botResponse); // عرض رد البوت
        sendButton.disabled = false; // تفعيل زر الإرسال
        messageInput.focus(); // التركيز على حقل الإدخال
    }, BOT_DELAY); // بعد التأخير المحدد
}

// ============================================
// MESSAGE HANDLING - معالجة الرسائل
// ============================================

/**
 * Handles sending a message
 * معالجة إرسال الرسالة
 * @param {string} messageText - Message to send
 */
function handleSendMessage(messageText) {
    if (isEmptyMessage(messageText)) { // إذا كانت الرسالة فارغة
        return; // إيقاف التنفيذ
    }
    
    const trimmedMessage = messageText.trim(); // إزالة المسافات الزائدة
    
    if (trimmedMessage.length > MAX_MESSAGE_LENGTH) { // إذا تجاوز الحد الأقصى
        alert(`الرسالة طويلة جداً. الحد الأقصى ${MAX_MESSAGE_LENGTH} حرف.`); // تنبيه
        return; // إيقاف التنفيذ
    }
    
    displayUserMessage(trimmedMessage); // عرض رسالة المستخدم
    messageInput.value = ''; // مسح حقل الإدخال
    updateCharCount(0); // تحديث عداد الأحرف
    sendBotResponse(trimmedMessage); // إرسال رد البوت
}

// ============================================
// EVENT HANDLERS - معالجات الأحداث
// ============================================

/**
 * Handles form submission
 * معالجة إرسال النموذج
 * @param {Event} event - Form submit event
 */
function handleFormSubmit(event) {
    event.preventDefault(); // منع الإرسال الافتراضي
    const messageText = messageInput.value; // الحصول على نص الرسالة
    handleSendMessage(messageText); // معالجة الإرسال
}

/**
 * Handles Enter key press in input
 * معالجة الضغط على Enter في حقل الإدخال
 * @param {Event} event - Keyboard event
 */
function handleInputKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) { // إذا كان Enter بدون Shift
        event.preventDefault(); // منع الإرسال الافتراضي
        chatForm.dispatchEvent(new Event('submit')); // إرسال النموذج
    }
}

/**
 * Handles input change for character count
 * معالجة تغيير حقل الإدخال لتحديث عداد الأحرف
 * @param {Event} event - Input event
 */
function handleInputChange(event) {
    const count = event.target.value.length; // الحصول على عدد الأحرف
    updateCharCount(count); // تحديث العداد
}

/**
 * Handles input paste event
 * معالجة حدث اللصق في حقل الإدخال
 * @param {Event} event - Paste event
 */
function handleInputPaste(event) {
    setTimeout(() => { // بعد تأخير بسيط
        const count = messageInput.value.length; // الحصول على عدد الأحرف
        updateCharCount(count); // تحديث العداد
        
        if (count > MAX_MESSAGE_LENGTH) { // إذا تجاوز الحد الأقصى
            messageInput.value = messageInput.value.substring(0, MAX_MESSAGE_LENGTH); // قص النص
            updateCharCount(MAX_MESSAGE_LENGTH); // تحديث العداد
        }
    }, 0); // بدون تأخير
}

// ============================================
// INITIALIZATION - التهيئة
// ============================================

/**
 * Initializes the chat bot
 * تهيئة البوت
 */
function initializeChatBot() {
    try { // محاولة التهيئة
        // التحقق من وجود جميع العناصر المطلوبة
        if (!chatMessages || !chatForm || !messageInput || !sendButton) {
            console.error('Missing required DOM elements'); // خطأ في الكونسول
            return; // إيقاف التهيئة
        }
        
        // Load previous messages from storage - تحميل الرسائل السابقة من التخزين
        const storedMessages = getMessagesFromStorage(); // الحصول على الرسائل
        if (storedMessages.length > 0) { // إذا كانت هناك رسائل محفوظة
            loadMessagesFromStorage(); // تحميل الرسائل
        } else {
            // Display welcome message only if no previous messages - عرض رسالة الترحيب فقط إذا لم تكن هناك رسائل سابقة
            setTimeout(() => { // بعد تأخير بسيط
                displayBotMessage('مرحباً! أنا المساعد الذكي. كيف يمكنني مساعدتك اليوم؟'); // عرض رسالة الترحيب
            }, 500); // بعد 500 ميلي ثانية
        }
        
        // Add event listeners - إضافة مستمعي الأحداث
        chatForm.addEventListener('submit', handleFormSubmit); // مستمع إرسال النموذج
        messageInput.addEventListener('keypress', handleInputKeyPress); // مستمع الضغط على المفاتيح
        messageInput.addEventListener('input', handleInputChange); // مستمع تغيير الإدخال
        messageInput.addEventListener('paste', handleInputPaste); // مستمع اللصق
        
        // Initialize character count - تهيئة عداد الأحرف
        updateCharCount(0); // تعيين العداد على صفر
        
        // Focus input on load - التركيز على حقل الإدخال عند التحميل
        messageInput.focus(); // التركيز
        
        // Prevent form submission on Enter if input is empty - منع إرسال النموذج عند Enter إذا كان الحقل فارغاً
        messageInput.addEventListener('keydown', (e) => { // مستمع الضغط على المفاتيح
            if (e.key === 'Enter' && isEmptyMessage(messageInput.value)) { // إذا كان Enter والرسالة فارغة
                e.preventDefault(); // منع الإرسال
            }
        });
        
    } catch (error) { // في حالة الخطأ
        console.error('Error initializing chat bot:', error); // خطأ في الكونسول
        displayBotMessage('حدث خطأ في تحميل المحادثة. يرجى تحديث الصفحة.'); // عرض رسالة خطأ
    }
}

// ============================================
// START APPLICATION - بدء التطبيق
// ============================================

// Initialize when DOM is ready - التهيئة عندما يكون DOM جاهزاً
if (document.readyState === 'loading') { // إذا كان DOM لا يزال يحمل
    document.addEventListener('DOMContentLoaded', initializeChatBot); // انتظار تحميل DOM
} else {
    initializeChatBot(); // تهيئة فورية
}