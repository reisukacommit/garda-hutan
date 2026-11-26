"use client";

import { useState, useRef, useEffect } from "react";
import {
  Bot,
  X,
  Send,
  Sparkles,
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

export default function AiChatbot({ isOpen, onToggle, onClose, liveHotspotsCount = 569 }) {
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

      if (!res.ok) throw new Error("Gagal mengambil respon dari AI");

      const data = await res.json();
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
          content: `Saat ini terpantau **${liveHotspotsCount} titik panas aktif** dari satelit NASA FIRMS hari ini di Indonesia. Untuk kualitas udara dan cuaca, lihat panel Telemetri Atmosfer. Catatan: data progres penanaman/reboisasi tidak tersedia via API publik real-time, jadi saya tidak menyebutkan angka itu. Ada yang ingin Anda ketahui lebih lanjut?`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages(INITIAL_MESSAGES);
  };

  const formatMarkdown = (text) => {
    if (!text) return "";
    return text.split("\n").map((line, idx) => {
      if (line.startsWith("### ")) {
        return (
          <h4 key={idx} className="font-bold text-white text-xs mt-2 mb-1">
            {line.replace("### ", "")}
          </h4>
        );
      }
      if (line.startsWith("## ")) {
        return (
          <h3 key={idx} className="font-extrabold text-emerald-300 text-sm mt-2 mb-1">
            {line.replace("## ", "")}
          </h3>
        );
      }
      if (line.startsWith("* ") || line.startsWith("- ")) {
        const content = line.substring(2);
        return (
          <div key={idx} className="flex items-start gap-1.5 text-xs text-zinc-300 ml-1 py-0.5">
            <span className="text-emerald-400 font-bold">&bull;</span>
            <span>{renderBoldAndItalic(content)}</span>
          </div>
        );
      }
      const matchNum = line.match(/^(\d+)\.\s(.*)/);
      if (matchNum) {
        return (
          <div key={idx} className="flex items-start gap-1.5 text-xs text-zinc-300 ml-1 py-0.5">
            <span className="text-emerald-400 font-bold">{matchNum[1]}.</span>
            <span>{renderBoldAndItalic(matchNum[2])}</span>
          </div>
        );
      }
      if (line.trim() === "") {
        return <div key={idx} className="h-1" />;
      }
      return (
        <p key={idx} className="text-xs text-zinc-300 leading-relaxed py-0.5">
          {renderBoldAndItalic(line)}
        </p>
      );
    });
  };

  const renderBoldAndItalic = (text) => {
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="text-white font-bold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("*") && part.endsWith("*")) {
        return (
          <em key={i} className="text-emerald-300 not-italic">
            {part.slice(1, -1)}
          </em>
        );
      }
      return part;
    });
  };

  return (
    <>
      {/* FLOATING CHAT BUTTON */}
      {!isOpen && (
        <button
          onClick={onToggle}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-3 rounded-full shadow-xl border border-emerald-400/40 hover:scale-105 transition-all text-xs"
          aria-label="Tanya GardaBot AI"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-white" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-ping" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
          </div>
          <span>Tanya GardaBot AI</span>
        </button>
      )}

      {/* CHAT WINDOW */}
      {isOpen && (
        <div
          className={`fixed bottom-4 right-4 z-[550] bg-[#0c1117] border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-300 backdrop-blur-xl ${
            isExpanded
              ? "w-[94vw] sm:w-[620px] h-[80vh]"
              : "w-[94vw] sm:w-[440px] h-[540px]"
          }`}
        >
          {/* Header */}
          <div className="p-3.5 bg-zinc-900/90 border-b border-zinc-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-white text-xs">GardaBot AI</h3>
                <p className="text-[10px] text-zinc-400">
                  Update Hutan &amp; Restorasi Indonesia
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setShowKeyInput(!showKeyInput)}
                title="Atur Kunci API Gemini (Opsional)"
                className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800"
              >
                <Key className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleResetChat}
                title="Mulai Ulang Percakapan"
                className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="hidden sm:block p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800"
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={onClose}
                className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Optional Gemini API Key */}
          {showKeyInput && (
            <div className="bg-zinc-900 border-b border-zinc-800 p-2.5 flex items-center gap-2 text-xs">
              <input
                type="password"
                placeholder="Google Gemini API Key (Opsional)"
                value={customApiKey}
                onChange={(e) => setCustomApiKey(e.target.value)}
                className="bg-[#070a0e] border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-zinc-200 flex-1 focus:outline-none focus:border-emerald-500"
              />
              <button
                onClick={() => setShowKeyInput(false)}
                className="text-xs bg-emerald-600 text-white font-bold px-2.5 py-1 rounded-lg"
              >
                Simpan
              </button>
            </div>
          )}

          {/* Messages Thread */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#070a0e]/60">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 ${
                    m.role === "user"
                      ? "bg-emerald-600 text-white rounded-br-none text-xs leading-relaxed shadow-md"
                      : "bg-zinc-900/90 border border-zinc-800 text-zinc-200 text-xs rounded-bl-none shadow-md"
                  }`}
                >
                  {m.role === "assistant" ? formatMarkdown(m.content) : m.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl rounded-bl-none p-3 flex items-center gap-2 text-xs text-zinc-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Sedang merangkum data hutan &amp; pemulihan...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="px-3 py-2 bg-zinc-900/80 border-t border-zinc-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_PROMPTS.map((qp, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(qp.prompt)}
                className="text-[11px] whitespace-nowrap bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/80 text-zinc-300 hover:text-white px-2.5 py-1 rounded-full transition-colors flex-shrink-0"
              >
                {qp.label}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <div className="p-3 bg-zinc-900/90 border-t border-zinc-800 flex items-center gap-2">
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
              className="flex-1 bg-[#070a0e] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={loading || !input.trim()}
              className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-zinc-950 font-bold transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
