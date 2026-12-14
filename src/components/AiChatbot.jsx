"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Bot,
  X,
  Send,
  Key,
  RotateCcw,
  Minimize2,
  Maximize2,
} from "lucide-react";

const INITIAL_MESSAGES = [
  {
    role: "assistant",
    content: `Halo! Saya GardaBot AI, asisten pemantauan Garda Hutan.

Data yang bisa saya berikan semuanya real-time dari API publik:
* Titik Panas Aktif: sebaran anomali termal dari satelit NASA FIRMS (VIIRS).
* Kualitas Udara & Cuaca: PM2.5, AQI, suhu, kelembapan, angin dari Open-Meteo.
* Risiko Kebakaran (FDRS): dihitung dari kelembapan & suhu udara terkini.

Catatan jujur: data progres penanaman/reboisasi lapangan TIDAK tersedia via API publik real-time, jadi saya tidak menampilkan angka seperti itu. Untuk adopsi/relawan, ini fitur pendaftaran, bukan klaim data existing.

Ada yang ingin Anda tanyakan seputar kondisi titik panas atau atmosfer hari ini?`,
  },
];

const QUICK_PROMPTS = [
  { label: "Update titik panas hari ini", prompt: "Berapa titik panas aktif dari NASA FIRMS hari ini dan provinsi mana yang paling banyak?" },
  { label: "Provinsi paling rawan", prompt: "Provinsi mana yang punya titik panas terbanyak saat ini?" },
  { label: "Kualitas udara & cuaca", prompt: "Stasiun mana saja yang dipantau untuk kualitas udara dan cuaca, dan apa yang ditampilkan?" },
  { label: "Cara daftar relawan", prompt: "Bagaimana cara mendaftar jadi relawan reboisasi di platform ini?" },
];

export default function AiChatbot({ isOpen, onToggle, onClose }) {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [customApiKey, setCustomApiKey] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMessage = { role: "user", content: query };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          customApiKey: customApiKey.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.content || "Gagal mengambil respon dari AI");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.content,
          isAiGenerated: data.isAiGenerated,
        },
      ]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: err.message || "Terjadi kendala koneksi sebentar. Silakan coba lagi nanti.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages(INITIAL_MESSAGES);
  };

  const renderBoldAndItalic = (text) => {
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-bold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("*") && part.endsWith("*")) {
        return (
          <em key={i} className="italic text-[#1b6523] dark:text-[#8cd08c]">
            {part.slice(1, -1)}
          </em>
        );
      }
      return part;
    });
  };

  const formatMarkdown = (text) => {
    if (!text) return "";
    return text.split("\n").map((line, idx) => {
      if (line.startsWith("### ")) {
        return (
          <h4 key={idx} className="font-bold text-xs mt-2 mb-1">
            {line.replace("### ", "")}
          </h4>
        );
      }
      if (line.startsWith("## ")) {
        return (
          <h3 key={idx} className="font-bold text-[#1b6523] dark:text-[#5cb55d] text-sm mt-2 mb-1">
            {line.replace("## ", "")}
          </h3>
        );
      }
      if (line.startsWith("* ") || line.startsWith("- ")) {
        const content = line.substring(2);
        return (
          <div key={idx} className="flex items-start gap-1.5 text-xs ml-1 py-0.5">
            <span className="text-[#1b6523] dark:text-[#5cb55d] font-bold">&bull;</span>
            <span>{renderBoldAndItalic(content)}</span>
          </div>
        );
      }
      const matchNum = line.match(/^(\d+)\.\s(.*)/);
      if (matchNum) {
        return (
          <div key={idx} className="flex items-start gap-1.5 text-xs ml-1 py-0.5">
            <span className="text-[#1b6523] dark:text-[#5cb55d] font-bold">{matchNum[1]}.</span>
            <span>{renderBoldAndItalic(matchNum[2])}</span>
          </div>
        );
      }
      if (line.trim() === "") {
        return <div key={idx} className="h-1" />;
      }
      return (
        <p key={idx} className="text-xs leading-relaxed py-0.5">
          {renderBoldAndItalic(line)}
        </p>
      );
    });
  };

  return (
    <>
      {/* FLOATING CHAT BUTTON */}
      {!isOpen && (
        <button
          type="button"
          onClick={onToggle}
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-[#5cb55d] hover:bg-[#8dd1d3] text-black font-bold px-5 min-h-[48px] rounded-full border border-black shadow-lg transition-colors text-xs uppercase tracking-[0.04em] cursor-pointer"
          aria-label="Tanya GardaBot AI"
        >
          <div className="relative">
            <Bot className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#ff2f22] border border-black rounded-full" />
          </div>
          <span>Tanya GardaBot AI</span>
        </button>
      )}

      {/* CHAT WINDOW */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed bottom-4 right-4 z-[550] bg-[#f7f5ee] dark:bg-[#181818] border border-black dark:border-[#434039] rounded-[20px] shadow-2xl overflow-hidden flex flex-col text-black dark:text-[#f7f5ee] ${
              isExpanded
                ? "w-[94vw] sm:w-[620px] h-[80vh]"
                : "w-[94vw] sm:w-[440px] h-[540px]"
            }`}
          >
          {/* Header */}
          <div className="p-3.5 bg-[#8cd08c] dark:bg-[#2c5e2d] border-b border-black dark:border-[#434039] flex items-center justify-between text-xs text-black dark:text-[#f7f5ee]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-[10px] border border-black bg-[#f7f5ee] text-black flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm leading-tight">GardaBot AI</h3>
                <p className="font-serif text-[11px] opacity-85">
                  Update Hutan &amp; Restorasi Indonesia
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowKeyInput(!showKeyInput)}
                title="Atur Kunci API Gemini (Opsional)"
                aria-label="Atur Kunci API Gemini"
                className="p-2 rounded-lg hover:bg-black/10 transition-colors cursor-pointer"
              >
                <Key className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleResetChat}
                title="Mulai Ulang Percakapan"
                aria-label="Mulai Ulang Percakapan"
                className="p-2 rounded-lg hover:bg-black/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                aria-label={isExpanded ? "Perkecil jendela" : "Perbesar jendela"}
                className="hidden sm:block p-2 rounded-lg hover:bg-black/10 transition-colors cursor-pointer"
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup GardaBot AI"
                className="p-2 rounded-lg hover:bg-black/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Optional Gemini API Key */}
          {showKeyInput && (
            <div className="bg-[#ebe5de] dark:bg-[#141413] border-b border-black dark:border-[#434039] p-2.5 flex items-center gap-2 text-xs">
              <input
                type="password"
                placeholder="Google Gemini API Key (Opsional)"
                value={customApiKey}
                onChange={(e) => setCustomApiKey(e.target.value)}
                className="bg-[#f7f5ee] dark:bg-[#181818] border border-black dark:border-[#434039] rounded-[8px] px-2.5 py-1.5 text-xs flex-1 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKeyInput(false)}
                className="text-xs bg-[#5cb55d] border border-black text-black font-bold px-3 py-1.5 rounded-[8px] cursor-pointer"
              >
                Simpan
              </button>
            </div>
          )}

          {/* Messages Thread */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#ebe5de]/50 dark:bg-[#141413]">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-[14px] border border-black dark:border-[#434039] p-3.5 ${
                    m.role === "user"
                      ? "bg-[#5cb55d] text-black rounded-br-none text-xs leading-relaxed font-medium"
                      : "bg-[#f7f5ee] dark:bg-[#181818] text-black dark:text-[#f7f5ee] rounded-bl-none text-xs"
                  }`}
                >
                  {m.role === "assistant" ? formatMarkdown(m.content) : m.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-[#f7f5ee] dark:bg-[#181818] border border-black dark:border-[#434039] rounded-[14px] rounded-bl-none p-3 flex items-center gap-2 text-xs">
                  <span className="w-2 h-2 rounded-full bg-[#5cb55d] animate-pulse" />
                  <span className="font-serif italic">Sedang merangkum data hutan &amp; pemulihan...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="px-3 py-2 bg-[#f7f5ee] dark:bg-[#181818] border-t border-black dark:border-[#434039] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_PROMPTS.map((qp, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(qp.prompt)}
                className="text-[11px] whitespace-nowrap bg-[#ebe5de] dark:bg-[#141413] hover:bg-[#f6ef73] hover:text-black border border-black dark:border-[#434039] px-3 py-1.5 rounded-full font-medium transition-colors flex-shrink-0 cursor-pointer"
              >
                {qp.label}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <div className="p-3 bg-[#f7f5ee] dark:bg-[#181818] border-t border-black dark:border-[#434039] flex items-center gap-2">
            <input
              type="text"
              placeholder="Ketik pertanyaan seputar kebakaran atau restorasi..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              className="flex-1 bg-[#ebe5de] dark:bg-[#141413] border border-black dark:border-[#434039] rounded-[10px] px-3.5 py-2.5 text-xs placeholder-[#4a4740] dark:placeholder-[#c6c0b4] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => handleSendMessage()}
              disabled={loading || !input.trim()}
              aria-label="Kirim pesan"
              className="min-w-[44px] min-h-[44px] rounded-[10px] border border-black bg-[#5cb55d] hover:bg-[#8dd1d3] disabled:opacity-40 text-black font-bold flex items-center justify-center transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
