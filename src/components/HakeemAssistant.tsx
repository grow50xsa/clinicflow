import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, CheckCircle } from 'lucide-react';
import { sendMessageToHakeem, ChatMessage } from '../services/ai';

// ─── Emotion State Types ────────────────────────────────────────
type EmotionState =
  | 'normal'
  | 'neutral'
  | 'typing'
  | 'loading'
  | 'pleased'
  | 'laughing'
  | 'heart'
  | 'winking'
  | 'newMessage'
  | 'voice'
  | 'error'
  | 'unknown'
  | 'outOfService'
  | 'lowBattery'
  | 'sad'
  | 'angry'
  | 'surprised'
  | 'snoozing'
  | 'crazy';

// ─── Video Asset Map ────────────────────────────────────────────
const EMOTION_VIDEOS: Record<EmotionState, string> = {
  normal:       '/hakeem-animated/normal-face-bot-animation-gif-download-10149152.mp4',
  neutral:      '/hakeem-animated/nuetral-face-animation-gif-download-10149153.mp4',
  typing:       '/hakeem-animated/typing-face-animation-gif-download-10149142.mp4',
  loading:      '/hakeem-animated/loading-face-animation-gif-download-10149149.mp4',
  pleased:      '/hakeem-animated/pleased-face-animation-gif-download-10149155.mp4',
  laughing:     '/hakeem-animated/laughing-bot-animation-gif-download-10149148.mp4',
  heart:        '/hakeem-animated/heart-bot-animation-gif-download-10149147.mp4',
  winking:      '/hakeem-animated/winking-face-animation-gif-download-10149161.mp4',
  newMessage:   '/hakeem-animated/new-message-bot-animation-gif-download-10149151.mp4',
  voice:        '/hakeem-animated/voice-face-animation-gif-download-10149160.mp4',
  error:        '/hakeem-animated/error-bot-animation-gif-download-10149145.mp4',
  unknown:      '/hakeem-animated/unknown-face-animation-gif-download-10149159.mp4',
  outOfService: '/hakeem-animated/out-of-service-face-animation-gif-download-10149154.mp4',
  lowBattery:   '/hakeem-animated/low-battery-bot-animation-gif-download-10149150.mp4',
  sad:          '/hakeem-animated/sad-bot-animation-gif-download-10149156.mp4',
  angry:        '/hakeem-animated/angry-bot-animation-gif-download-10149143.mp4',
  surprised:    '/hakeem-animated/surprised-face-animation-gif-download-10149158.mp4',
  snoozing:     '/hakeem-animated/snoozing-bot-animation-gif-download-10149157.mp4',
  crazy:        '/hakeem-animated/crazy-face-bot-animation-gif-download-10149144.mp4',
};

// ─── Expression Showcase Data ───────────────────────────────────
const EXPRESSION_SHOWCASE: { emotion: EmotionState; label: string; description: string }[] = [
  { emotion: 'normal',       label: 'Normal',         description: 'Default resting state' },
  { emotion: 'neutral',      label: 'Neutral',        description: 'Transition between responses' },
  { emotion: 'loading',      label: 'Loading',        description: 'Waiting for AI response' },
  { emotion: 'typing',       label: 'Typing',         description: 'Generating text response' },
  { emotion: 'pleased',      label: 'Pleased',        description: 'Task completed successfully' },
  { emotion: 'laughing',     label: 'Laughing',       description: 'Lighthearted conversation' },
  { emotion: 'heart',        label: 'Heart',          description: 'Positive user feedback' },
  { emotion: 'winking',      label: 'Winking',        description: 'Sharing a pro tip' },
  { emotion: 'sad',          label: 'Sad',            description: 'Empathizing with pain points' },
  { emotion: 'angry',        label: 'Angry',          description: 'Sharing user frustration' },
  { emotion: 'surprised',    label: 'Surprised',      description: 'Highlighting alarming stats' },
  { emotion: 'newMessage',   label: 'New Message',    description: 'Fresh notification alert' },
  { emotion: 'voice',        label: 'Voice',          description: 'Audio/voice features' },
  { emotion: 'error',        label: 'Error',          description: 'API or network failure' },
  { emotion: 'unknown',      label: 'Unknown',        description: 'Unrecognized query' },
  { emotion: 'outOfService', label: 'Out of Service', description: 'Backend disconnected' },
  { emotion: 'lowBattery',   label: 'Low Battery',    description: 'System limit reached' },
  { emotion: 'snoozing',     label: 'Snoozing',       description: '5 min idle - sleeping' },
  { emotion: 'crazy',        label: 'Crazy',          description: 'Spam or rapid clicks' },
];

// ─── Cross-Fading Video Avatar ──────────────────────────────────
function HakeemVideoAvatar({ emotion, size = 56 }: { emotion: EmotionState; size?: number }) {
  const [activeSrc, setActiveSrc] = useState(EMOTION_VIDEOS[emotion]);
  const [nextSrc, setNextSrc] = useState<string | null>(null);
  const [showNext, setShowNext] = useState(false);
  const activeRef = useRef<HTMLVideoElement>(null);
  const nextRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const newSrc = EMOTION_VIDEOS[emotion];
    if (newSrc === activeSrc && !nextSrc) return;

    // Start cross-fade
    setNextSrc(newSrc);
    setShowNext(false);

    // Small delay to let the next video load, then fade
    const loadTimer = setTimeout(() => {
      if (nextRef.current) {
        nextRef.current.play().catch(() => {});
      }
      setShowNext(true);
    }, 80);

    // After the CSS transition completes, promote next to active
    const promoteTimer = setTimeout(() => {
      setActiveSrc(newSrc);
      setNextSrc(null);
      setShowNext(false);
    }, 480); // 400ms transition + 80ms delay

    return () => {
      clearTimeout(loadTimer);
      clearTimeout(promoteTimer);
    };
  }, [emotion]);

  const videoStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: '50%',
  };

  return (
    <div
      style={{ width: size, height: size, position: 'relative', borderRadius: '50%', overflow: 'hidden' }}
      className="bg-slate-100 dark:bg-slate-800 shadow-lg border-2 border-teal-500"
    >
      {/* Active layer */}
      <video
        ref={activeRef}
        key={activeSrc}
        src={activeSrc}
        autoPlay
        muted
        loop
        playsInline
        style={{ ...videoStyle, zIndex: 1 }}
      />
      {/* Next layer (cross-fade on top) */}
      {nextSrc && (
        <video
          ref={nextRef}
          key={nextSrc}
          src={nextSrc}
          autoPlay
          muted
          loop
          playsInline
          style={{
            ...videoStyle,
            zIndex: 2,
            opacity: showNext ? 1 : 0,
            transition: 'opacity 400ms ease-in-out',
          }}
        />
      )}
    </div>
  );
}

// ─── Emotion Tag Parser ─────────────────────────────────────────
const EMOTION_TAG_REGEX = /^\[EMOTION:\s*(\w+)\]\s*/i;

function parseEmotionTag(text: string): { emotion: EmotionState | null; cleanText: string } {
  const match = text.match(EMOTION_TAG_REGEX);
  if (match) {
    const tag = match[1].toLowerCase();
    const validTags: EmotionState[] = [
      'pleased', 'laughing', 'heart', 'winking', 'sad',
      'angry', 'surprised', 'normal', 'neutral', 'error',
      'unknown', 'outOfService', 'lowBattery', 'snoozing', 'crazy',
    ];
    const emotion = validTags.includes(tag as EmotionState) ? (tag as EmotionState) : null;
    return { emotion, cleanText: text.replace(EMOTION_TAG_REGEX, '') };
  }
  return { emotion: null, cleanText: text };
}

// ─── Main Component ─────────────────────────────────────────────
export default function HakeemAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [showWelcomePopover, setShowWelcomePopover] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [emotionState, setEmotionState] = useState<EmotionState>('normal');
  const [isShowcasing, setIsShowcasing] = useState(false);
  const showcaseTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Inactivity timer for snoozing
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Spam/crazy detection
  const rapidClickTimestamps = useRef<number[]>([]);

  // Context flags
  const [context, setContext] = useState({ isApiDocsRoute: false, isDemoRoute: false });

  // ─── Expression showcase detection ────────────────────────
  const isExpressionQuery = useCallback((text: string): boolean => {
    const lower = text.toLowerCase();
    const keywords = ['expression', 'expressions', 'emotions', 'faces', 'moods', 'show me your face', 'what faces', 'your moods', 'show your expressions', 'your expressions'];
    return keywords.some(kw => lower.includes(kw));
  }, []);

  // ─── Showcase cycling effect ──────────────────────────────
  const startShowcase = useCallback(() => {
    setIsShowcasing(true);
    let index = 0;
    showcaseTimerRef.current = setInterval(() => {
      setEmotionState(EXPRESSION_SHOWCASE[index].emotion);
      index++;
      if (index >= EXPRESSION_SHOWCASE.length) {
        index = 0; // loop
      }
    }, 1500);
    // Auto-stop after cycling through all once
    setTimeout(() => {
      if (showcaseTimerRef.current) clearInterval(showcaseTimerRef.current);
      setIsShowcasing(false);
      setEmotionState('normal');
    }, EXPRESSION_SHOWCASE.length * 1500);
  }, []);

  useEffect(() => {
    return () => {
      if (showcaseTimerRef.current) clearInterval(showcaseTimerRef.current);
    };
  }, []);

  // ─── Inactivity tracking (5 minutes = snoozing) ───────────
  const resetInactivityTimer = useCallback(() => {
    if (emotionState === 'snoozing') {
      setEmotionState('normal');
    }
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    inactivityTimerRef.current = setTimeout(() => {
      setEmotionState('snoozing');
    }, 5 * 60 * 1000); // 5 minutes
  }, [emotionState]);

  useEffect(() => {
    resetInactivityTimer();
    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    };
  }, []);

  // ─── Spam detection ───────────────────────────────────────
  const detectSpam = useCallback((text: string): boolean => {
    // Gibberish detection: mostly non-alpha or very short repeated chars
    const alphaRatio = (text.replace(/[^a-zA-Z\u0600-\u06FF]/g, '').length) / Math.max(text.length, 1);
    if (text.length > 3 && alphaRatio < 0.3) return true;
    // Repeated char spam like "aaaaaa" or "!!!!!!"
    if (/^(.)\1{5,}$/.test(text.trim())) return true;
    return false;
  }, []);

  const detectRapidClicks = useCallback((): boolean => {
    const now = Date.now();
    rapidClickTimestamps.current.push(now);
    // Keep only last 2 seconds
    rapidClickTimestamps.current = rapidClickTimestamps.current.filter(t => now - t < 2000);
    return rapidClickTimestamps.current.length >= 6;
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isApi = window.location.pathname.toLowerCase().includes('/api-docs');
      const params = new URLSearchParams(window.location.search);
      const isDemo = params.get('demo') === 'true';
      setContext({ isApiDocsRoute: isApi, isDemoRoute: isDemo });
    }

    const timer = setTimeout(() => {
      if (!hasOpened) {
        setShowWelcomePopover(true);
        setEmotionState('newMessage');
        // Revert to normal after the popover grabs attention
        setTimeout(() => setEmotionState('normal'), 4000);
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [hasOpened]);

  // Hide popover automatically after 10 seconds
  useEffect(() => {
    if (showWelcomePopover) {
      const timer = setTimeout(() => {
        setShowWelcomePopover(false);
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [showWelcomePopover]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isThinking]);

  const handleOpen = () => {
    if (detectRapidClicks()) {
      setEmotionState('crazy');
      setTimeout(() => setEmotionState('normal'), 3000);
      return;
    }

    setIsOpen(true);
    setHasOpened(true);
    setShowWelcomePopover(false);
    setEmotionState('pleased');
    resetInactivityTimer();

    if (messages.length === 0) {
      let greeting = "Ahlan! I'm Hakeem (\u062D\u0643\u064A\u0645), your ClinicFlow assistant. How can I help you today?";
      if (context.isApiDocsRoute) {
        greeting = "Ahlan! I'm Hakeem (\u062D\u0643\u064A\u0645). I can help you with API integrations, Webhooks, and data synchronization for ClinicFlow. What are you building today?";
      } else if (context.isDemoRoute) {
        greeting = "Ahlan! I'm Hakeem (\u062D\u0643\u064A\u0645). Welcome to the interactive demo! I can guide you through managing patients, scheduling, and tracking your clinic's growth. What would you like to explore?";
      }
      setMessages([{ role: 'assistant', content: greeting }]);
      // Settle to normal after greeting
      setTimeout(() => setEmotionState('normal'), 2000);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isThinking) return;

    resetInactivityTimer();

    const userMessage = inputMessage.trim();
    setInputMessage('');

    // Check for expression showcase request
    if (isExpressionQuery(userMessage)) {
      setMessages(prev => [
        ...prev,
        { role: 'user', content: userMessage },
        { role: 'assistant', content: '___SHOWCASE___' },
      ]);
      startShowcase();
      return;
    }

    // Check for spam / gibberish
    if (detectSpam(userMessage)) {
      setEmotionState('crazy');
      setMessages(prev => [
        ...prev,
        { role: 'user', content: userMessage },
        { role: 'assistant', content: "Hmm, I couldn't quite understand that. Could you rephrase your question?" },
      ]);
      setTimeout(() => setEmotionState('normal'), 3000);
      return;
    }

    const newHistory: ChatMessage[] = [...messages, { role: 'user', content: userMessage }];
    setMessages(newHistory);

    // Loading state immediately
    setEmotionState('loading');
    setIsThinking(true);

    const responseText = await sendMessageToHakeem(messages, userMessage, context);

    // Parse emotion tag from AI response
    const { emotion: aiEmotion, cleanText } = parseEmotionTag(responseText);

    // Detect error responses
    const isError = responseText.toLowerCase().includes('encountered a network issue') ||
                    responseText.toLowerCase().includes('api key is not configured');

    setIsThinking(false);
    setIsSuccess(true);

    if (isError) {
      setEmotionState('error');
    } else if (aiEmotion) {
      setEmotionState(aiEmotion);
    } else {
      setEmotionState('pleased');
    }

    setMessages([...newHistory, { role: 'assistant', content: cleanText }]);

    // Clear success state and revert emotion after display period
    setTimeout(() => {
      setIsSuccess(false);
      setEmotionState('normal');
    }, 4000);
  };

  return (
    <div className="fixed bottom-32 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="mb-4 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[600px] h-[80vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-3 bg-teal-600 dark:bg-teal-800 text-white">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <HakeemVideoAvatar emotion={emotionState} size={64} />
                  {isSuccess && (
                    <motion.div
                      initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-teal-600"
                    />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Hakeem AI</h3>
                  <p className="text-xs text-teal-100">ClinicFlow Virtual Assistant</p>
                </div>
              </div>
              <button
                onClick={() => { setIsOpen(false); setEmotionState('neutral'); }}
                className="p-1 hover:bg-white/20 rounded-full transition-colors"
                aria-label="Close chat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-950">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.content === '___SHOWCASE___' ? (
                    /* ─── Expression Showcase Card ─── */
                    <div className="max-w-[95%] w-full rounded-2xl rounded-tl-sm overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm bg-white dark:bg-slate-800">
                      <div className="p-3 bg-teal-50 dark:bg-teal-900/30 border-b border-slate-200 dark:border-slate-700">
                        <p className="text-xs font-semibold text-teal-700 dark:text-teal-300 uppercase tracking-wider">My Expressions Resume</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Here are all 19 of my moods! Watch my avatar cycle through each one.</p>
                      </div>
                      <div className="grid grid-cols-3 gap-px bg-slate-200 dark:bg-slate-700">
                        {EXPRESSION_SHOWCASE.map((item) => (
                          <button
                            type="button"
                            key={item.emotion}
                            onClick={() => {
                              if (showcaseTimerRef.current) clearInterval(showcaseTimerRef.current);
                              setIsShowcasing(false);
                              setEmotionState(item.emotion);
                              setTimeout(() => setEmotionState('normal'), 3000);
                            }}
                            className="flex flex-col items-center gap-1.5 p-2 bg-white dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors cursor-pointer group"
                          >
                            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-slate-200 dark:border-slate-600 group-hover:border-teal-400 transition-colors">
                              <video
                                src={EMOTION_VIDEOS[item.emotion]}
                                autoPlay
                                muted
                                loop
                                playsInline
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <span className="text-[9px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider leading-tight text-center">{item.label}</span>
                            <span className="text-[8px] text-slate-400 dark:text-slate-500 leading-tight text-center hidden sm:block">{item.description}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className={`whitespace-pre-wrap max-w-[85%] rounded-2xl p-3 text-sm ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white rounded-tr-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-sm border border-slate-100 dark:border-slate-700 rounded-tl-sm'
                    }`}>
                      {msg.content}
                    </div>
                  )}
                </div>
              ))}
              {isThinking && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-tl-sm shadow-sm border border-slate-100 dark:border-slate-700 flex gap-1">
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-2 h-2 bg-teal-500 rounded-full" />
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-2 h-2 bg-teal-500 rounded-full" />
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-2 h-2 bg-teal-500 rounded-full" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSendMessage} className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask Hakeem..."
                className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-800 border-transparent focus:border-teal-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-0 rounded-full text-sm outline-none transition-all dark:text-white"
                disabled={isThinking}
                autoFocus
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isThinking}
                className="p-2 rounded-full bg-teal-600 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-teal-700 transition-colors"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative flex items-center justify-end">
        {/* Welcome Popover */}
        <AnimatePresence>
          {showWelcomePopover && !isOpen && (
            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className="absolute right-full mr-4 bottom-2 mb-2 w-64 bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-br-sm shadow-xl border border-slate-200 dark:border-slate-700 z-10 cursor-pointer"
              onClick={handleOpen}
            >
              <p className="text-sm text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-teal-600 dark:text-teal-400 block mb-1">Ahlan! I'm Hakeem.</span>
                Need help managing your clinic's workflows?
              </p>
              <button
                onClick={(e) => { e.stopPropagation(); setShowWelcomePopover(false); setHasOpened(true); }}
                className="absolute -top-2 -left-2 w-6 h-6 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 shadow-sm border border-slate-200 dark:border-slate-600"
              >
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Launcher Button */}
        {!isOpen && (
          <motion.button
            onClick={handleOpen}
            animate={{ scale: [1, 1.03, 1] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="relative group focus:outline-none"
            aria-label="Open Hakeem AI Chat"
          >
            {/* Pulse Effect */}
            <div className="absolute inset-0 rounded-full bg-teal-400 opacity-40 blur-md group-hover:opacity-60 transition-opacity duration-300" />

            <HakeemVideoAvatar emotion={emotionState} size={56} />
          </motion.button>
        )}
      </div>
    </div>
  );
}
