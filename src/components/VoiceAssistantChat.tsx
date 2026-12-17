import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Mic, MicOff, Send, Volume2, X } from 'lucide-react';
import { WEBHOOK_URL } from '../config/booking';

type VoiceLanguage = 'ta-IN' | 'en-IN';
type AssistantStatus = 'idle' | 'listening' | 'thinking' | 'speaking';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

// Generated once per page load and reused across all messages
const SESSION_ID =
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `session-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const INITIAL_GREETING =
  'Hello! I can help you book a dental appointment. How can I help?';

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function selectBestVoice(
  voices: SpeechSynthesisVoice[],
  lang: VoiceLanguage,
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  const target = lang.toLowerCase();
  const baseLang = target.split('-')[0];

  const exact = voices.find((v) => v.lang.toLowerCase() === target);
  if (exact) return exact;

  const sameLang = voices.find((v) => v.lang.toLowerCase().startsWith(baseLang));
  if (sameLang) return sameLang;

  return null;
}

interface VoiceAssistantChatProps {
  open: boolean;
  onClose: () => void;
}

export function VoiceAssistantChat({ open, onClose }: VoiceAssistantChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'greeting', role: 'assistant', text: INITIAL_GREETING },
  ]);
  const [language, setLanguage] = useState<VoiceLanguage>('en-IN');
  const [inputText, setInputText] = useState('');
  const [status, setStatus] = useState<AssistantStatus>('idle');
  const [speechSupported] = useState<boolean>(
    () => getSpeechRecognitionConstructor() !== null,
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptBufferRef = useRef('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const languageRef = useRef<VoiceLanguage>(language);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  // Load browser speech synthesis voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  // Scroll to newest chat bubble
  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, status, open]);

  // Close on Escape and clean up active speech/mic on unmount
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore cleanup errors
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setStatus((prev) => (prev === 'speaking' ? 'idle' : prev));
  };

  const speakText = (text: string, lang: VoiceLanguage) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setStatus('idle');
      return;
    }

    const availableVoices =
      voices.length > 0 ? voices : window.speechSynthesis.getVoices();
    const matchedVoice = selectBestVoice(availableVoices, lang);

    // If Tamil is selected and no Tamil voice exists, still show the text reply without garbled TTS
    if (lang === 'ta-IN' && !matchedVoice) {
      setStatus('idle');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      setStatus('speaking');
    };
    utterance.onend = () => {
      setStatus((prev) => (prev === 'speaking' ? 'idle' : prev));
    };
    utterance.onerror = () => {
      setStatus((prev) => (prev === 'speaking' ? 'idle' : prev));
    };

    setStatus('speaking');
    window.speechSynthesis.speak(utterance);
  };

  const sendUserMessage = async (rawText: string) => {
    const userText = rawText.trim();
    if (!userText) return;

    stopSpeaking();
    setInputText('');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      text: userText,
    };
    setMessages((prev) => [...prev, userMsg]);
    setStatus('thinking');

    try {
      if (!WEBHOOK_URL) {
        throw new Error('Webhook URL not configured');
      }

      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          sessionId: SESSION_ID,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const rawReply = await response.text();
      let replyText = rawReply.trim();

      try {
        const parsed = JSON.parse(rawReply) as { output?: unknown };
        if (
          parsed &&
          typeof parsed === 'object' &&
          'output' in parsed &&
          parsed.output !== undefined &&
          parsed.output !== null
        ) {
          replyText = String(parsed.output).trim();
        }
      } catch {
        // Response is plain text; keep rawReply
      }

      if (!replyText) {
        throw new Error('Empty reply');
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'assistant',
        text: replyText,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      speakText(replyText, languageRef.current);
    } catch {
      const errorText = 'Sorry, something went wrong. Please try again.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: errorText,
        },
      ]);
      setStatus('idle');
    }
  };

  const handleMicToggle = () => {
    // Stop speaking immediately if the user taps the mic again
    stopSpeaking();

    if (status === 'listening') {
      try {
        recognitionRef.current?.stop();
      } catch {
        setStatus('idle');
      }
      return;
    }

    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) return;

    try {
      recognitionRef.current?.abort();
    } catch {
      // Ignore abort errors
    }

    const recognition = new RecognitionCtor();
    recognition.lang = languageRef.current;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    transcriptBufferRef.current = '';

    recognition.onstart = () => {
      setStatus('listening');
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0]?.transcript ?? '';
      }
      transcriptBufferRef.current = combined.trim();
    };

    recognition.onerror = () => {
      transcriptBufferRef.current = '';
      setStatus('idle');
    };

    recognition.onend = () => {
      const captured = transcriptBufferRef.current.trim();
      transcriptBufferRef.current = '';
      recognitionRef.current = null;
      if (captured) {
        void sendUserMessage(captured);
      } else {
        setStatus((prev) => (prev === 'listening' ? 'idle' : prev));
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setStatus('idle');
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (status === 'thinking') return;
    void sendUserMessage(inputText);
  };

  if (!open) return null;

  const statusLabel =
    status === 'listening'
      ? 'Listening...'
      : status === 'thinking'
        ? 'Thinking...'
        : status === 'speaking'
          ? 'Speaking...'
          : null;

  return (
    <section
      aria-label="Dental Clinic Voice Assistant"
      className="fixed z-50 inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-5 sm:right-5 w-full sm:w-[400px] h-[82vh] sm:h-[580px] max-h-[640px] flex flex-col rounded-t-2xl sm:rounded-2xl border border-[#D6A66A]/40 dark:border-[#D6A66A]/25 bg-[#FFF8EF] dark:bg-[#21140d] text-[#382114] dark:text-[#FFF8EF] shadow-[0_24px_64px_-16px_rgba(56,33,20,0.45)] dark:shadow-[0_24px_64px_-16px_rgba(0,0,0,0.75)] overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-[#D6A66A]/25 dark:border-[#D6A66A]/18 bg-white/75 dark:bg-[#160d08]/80 shrink-0">
        <div className="min-w-0">
          <h2 className="font-display text-base font-bold text-[#382114] dark:text-[#FFF8EF] truncate">
            AI Dental Assistant
          </h2>
          {statusLabel ? (
            <p className="text-xs font-medium text-[#A96F36] dark:text-[#D6A66A]">
              {statusLabel}
            </p>
          ) : (
            <p className="text-xs text-[#7a543a] dark:text-[#c7ab92]">
              Voice &amp; chat scheduling
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Language Selector (தமிழ் / English) */}
          <div
            role="group"
            aria-label="Select assistant language"
            className="inline-flex items-center rounded-lg p-0.5 border border-[#D6A66A]/35 dark:border-[#D6A66A]/25 bg-[#FFF8EF] dark:bg-[#160d08]"
          >
            <button
              type="button"
              onClick={() => setLanguage('en-IN')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                language === 'en-IN'
                  ? 'bg-[#A96F36] text-[#FFF8EF] dark:bg-[#D6A66A] dark:text-[#382114]'
                  : 'text-[#6c4730] dark:text-[#c7ab92] hover:text-[#382114] dark:hover:text-[#FFF8EF]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ta-IN')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                language === 'ta-IN'
                  ? 'bg-[#A96F36] text-[#FFF8EF] dark:bg-[#D6A66A] dark:text-[#382114]'
                  : 'text-[#6c4730] dark:text-[#c7ab92] hover:text-[#382114] dark:hover:text-[#FFF8EF]'
              }`}
            >
              தமிழ்
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              try {
                recognitionRef.current?.abort();
              } catch {
                // Ignore
              }
              onClose();
            }}
            aria-label="Close voice assistant"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#7a543a] dark:text-[#c7ab92] hover:bg-[#382114]/8 dark:hover:bg-[#FFF8EF]/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A66A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-[#A96F36] text-[#FFF8EF] dark:bg-[#D6A66A] dark:text-[#382114] rounded-br-sm'
                  : 'bg-white dark:bg-[#160d08] text-[#382114] dark:text-[#FFF8EF] border border-[#D6A66A]/25 dark:border-[#D6A66A]/20 rounded-bl-sm'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {status === 'thinking' && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm bg-white dark:bg-[#160d08] text-[#7a543a] dark:text-[#c7ab92] border border-[#D6A66A]/25 dark:border-[#D6A66A]/20">
              Thinking...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Voice Controls & Text Fallback */}
      <div className="px-4 pt-3 pb-4 border-t border-[#D6A66A]/25 dark:border-[#D6A66A]/18 bg-white/65 dark:bg-[#160d08]/75 space-y-3 shrink-0">
        {!speechSupported && (
          <p className="text-xs text-center font-medium text-[#7a543a] dark:text-[#c7ab92]">
            Voice works best in Chrome. You can type instead.
          </p>
        )}

        {/* Big Mic Button + Live Status */}
        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={handleMicToggle}
            disabled={!speechSupported || status === 'thinking'}
            aria-label={
              status === 'listening' ? 'Stop listening' : 'Start voice input'
            }
            className={`w-14 h-14 rounded-full inline-flex items-center justify-center transition-all duration-150 shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A66A] disabled:opacity-45 ${
              status === 'listening'
                ? 'bg-rose-600 text-white scale-105'
                : status === 'speaking'
                  ? 'bg-[#D6A66A] text-[#382114] ring-4 ring-[#D6A66A]/30'
                  : 'bg-[#A96F36] text-[#FFF8EF] hover:bg-[#8f5b28] dark:bg-[#D6A66A] dark:text-[#382114] dark:hover:bg-[#e2b882]'
            }`}
          >
            {status === 'listening' ? (
              <MicOff className="w-6 h-6" />
            ) : status === 'speaking' ? (
              <Volume2 className="w-6 h-6" />
            ) : (
              <Mic className="w-6 h-6" />
            )}
          </button>
          <span className="text-xs font-medium text-[#7a543a] dark:text-[#c7ab92] min-h-[1rem]">
            {statusLabel ?? (speechSupported ? 'Tap mic to speak' : 'Type a message below')}
          </span>
        </div>

        {/* Text Input Fallback */}
        <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              language === 'ta-IN'
                ? 'உங்கள் செய்தியைத் தட்டச்சு செய்யவும்...'
                : 'Type your message...'
            }
            aria-label="Message input"
            className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl text-sm border border-[#D6A66A]/35 dark:border-[#D6A66A]/25 bg-white dark:bg-[#21140d] text-[#382114] dark:text-[#FFF8EF] placeholder:text-[#9c7d65] focus:outline-none focus:border-[#A96F36] dark:focus:border-[#D6A66A]"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || status === 'thinking'}
            aria-label="Send message"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#382114] text-[#FFF8EF] hover:bg-[#52321f] dark:bg-[#D6A66A] dark:text-[#382114] dark:hover:bg-[#e2b882] transition-colors disabled:opacity-45 shrink-0 whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </section>
  );
}
