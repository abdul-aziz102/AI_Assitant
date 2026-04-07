import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import {
  Send,
  Bot,
  User,
  Copy,
  CheckCheck,
  Edit3,
  Sparkles,
  Code,
  Lightbulb,
  MessageCircle,
  ArrowUp,
  ImagePlus,
  X,
  Mic,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";

const markdownComponents = {
  code({ node, inline, className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || "");
    if (!inline && match) {
      const code = String(children).replace(/\n$/, "");
      const language = match[1];
      return (
        <div className="my-3 rounded-xl overflow-hidden relative group border border-white/[0.06]">
          <div className="flex items-center justify-between px-4 py-2 bg-[#1a1a2e] border-b border-white/[0.06]">
            <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">
              {language}
            </span>
            <button
              onClick={() => navigator.clipboard.writeText(code)}
              className="text-[11px] px-2 py-1 rounded-md text-gray-500 hover:text-white hover:bg-white/[0.08] transition-all"
            >
              Copy
            </button>
          </div>
          <SyntaxHighlighter
            language={language}
            style={oneDark}
            showLineNumbers
            wrapLongLines
            customStyle={{
              margin: 0,
              borderRadius: 0,
              background: "#0f0f23",
              fontSize: "13px",
            }}
          >
            {code}
          </SyntaxHighlighter>
        </div>
      );
    }
    return (
      <code
        className="px-1.5 py-0.5 rounded-md bg-white/10 text-violet-300 text-[13px] font-mono"
        {...props}
      >
        {children}
      </code>
    );
  },
  h1: ({ children }) => <h1 className="text-xl font-bold mt-4 mb-2 text-white">{children}</h1>,
  h2: ({ children }) => <h2 className="text-lg font-bold mt-3 mb-2 text-white">{children}</h2>,
  h3: ({ children }) => <h3 className="text-base font-semibold mt-3 mb-1 text-white">{children}</h3>,
  h4: ({ children }) => <h4 className="text-sm font-semibold mt-2 mb-1 text-white">{children}</h4>,
  h5: ({ children }) => <h5 className="text-sm font-medium mt-2 mb-1 text-gray-200">{children}</h5>,
  h6: ({ children }) => <h6 className="text-sm font-medium mt-2 mb-1 text-gray-300">{children}</h6>,
  p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1 ml-1">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1 ml-1">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
  em: ({ children }) => <em className="italic text-gray-300">{children}</em>,
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:text-violet-300 underline underline-offset-2">
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-violet-500/40 pl-3 my-2 text-gray-400 italic">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto my-2">
      <table className="min-w-full border-collapse border border-white/10 text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-white/5">{children}</thead>,
  th: ({ children }) => <th className="border border-white/10 px-3 py-1.5 text-left font-semibold text-gray-200">{children}</th>,
  td: ({ children }) => <td className="border border-white/10 px-3 py-1.5 text-gray-300">{children}</td>,
};

const Chat = ({
  messages,
  question,
  setQuestion,
  loading,
  isTyping,
  typingProgress,
  generateAnswer,
  isMobile,
  messagesEndRef,
  error,
  darkMode,
  selectedImage,
  onImageSelect,
  onRemoveImage,
}) => {
  const [copiedIndex, setCopiedIndex] = useState(-1);
  const [editingIndex, setEditingIndex] = useState(-1);
  const [editText, setEditText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState(-1);
  const [ttsSupported, setTtsSupported] = useState(false);
  const textareaRef = useRef(null);
  const imageInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const interimBaseRef = useRef("");

  useEffect(() => {
    setSpeechSupported(!!(window.SpeechRecognition || window.webkitSpeechRecognition));
    setTtsSupported(typeof window.speechSynthesis !== "undefined");
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
        recognitionRef.current = null;
      }
      if (typeof window.speechSynthesis !== "undefined") {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [question]);

  const questionRef = useRef(question);
  useEffect(() => {
    questionRef.current = question;
  }, [question]);

  const toggleRecording = () => {
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = navigator.language || "en-US";
    interimBaseRef.current = questionRef.current;

    let finalizedText = interimBaseRef.current;

    recognition.onresult = (event) => {
      let newFinal = "";
      let interim = "";
      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          newFinal += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      const base = interimBaseRef.current;
      const separator = base && !base.endsWith(" ") && (newFinal || interim) ? " " : "";
      const fullText = base + separator + newFinal + (interim ? (newFinal ? " " : "") + interim : "");
      setQuestion(fullText);
      if (newFinal) {
        interimBaseRef.current = base + separator + newFinal;
      }
    };
    recognition.onend = () => {
      setIsRecording(false);
      recognitionRef.current = null;
    };
    recognition.onerror = (e) => {
      console.error("Speech recognition error:", e.error);
      setIsRecording(false);
      recognitionRef.current = null;
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsRecording(true);
    } catch (e) {
      console.error("Failed to start speech recognition:", e);
    }
  };

  const stripMarkdown = (text) =>
    text
      .replace(/```[\s\S]*?```/g, "")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/#{1,6}\s+/g, "")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
      .replace(/>\s+/g, "")
      .replace(/[-*+]\s+/g, "")
      .replace(/\d+\.\s+/g, "")
      .replace(/\n{2,}/g, ". ")
      .trim();

  const toggleSpeak = (text, index) => {
    window.speechSynthesis.cancel();
    if (speakingIndex === index) {
      setSpeakingIndex(-1);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(stripMarkdown(text));
    utterance.onend = () => setSpeakingIndex(-1);
    utterance.onerror = () => setSpeakingIndex(-1);
    setSpeakingIndex(index);
    window.speechSynthesis.speak(utterance);
  };

  const copyToClipboard = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(-1), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const startEditing = (index, text) => {
    setEditingIndex(index);
    setEditText(text);
  };

  const saveEdit = () => {
    setEditingIndex(-1);
    setEditText("");
  };

  // Suggestion cards for empty state
  const suggestions = [
    { icon: <Code size={16} />, text: "Write a React custom hook", color: "from-violet-500/20 to-violet-600/10 border-violet-500/15 text-violet-300" },
    { icon: <Lightbulb size={16} />, text: "Explain quantum computing", color: "from-amber-500/20 to-amber-600/10 border-amber-500/15 text-amber-300" },
    { icon: <MessageCircle size={16} />, text: "Write a professional email", color: "from-cyan-500/20 to-cyan-600/10 border-cyan-500/15 text-cyan-300" },
    { icon: <Sparkles size={16} />, text: "Generate a creative story", color: "from-pink-500/20 to-pink-600/10 border-pink-500/15 text-pink-300" },
  ];

  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-[#0a0a1a]">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
          <AnimatePresence initial={false}>
            {messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center min-h-[60vh] text-center"
              >
                {/* Logo icon */}
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1, type: "spring" }}
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600/20 to-cyan-600/20 border border-white/[0.06] flex items-center justify-center mb-6 animate-float"
                >
                  <Sparkles size={28} className="text-violet-400" />
                </motion.div>

                <motion.h2
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-2xl font-bold text-white mb-2"
                >
                  What can I help with?
                </motion.h2>
                <motion.p
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-gray-500 text-sm max-w-md mb-8"
                >
                  Ask me anything - from coding to creative writing, analysis to problem-solving.
                </motion.p>

                {/* Suggestion cards */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-lg"
                >
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setQuestion(s.text);
                      }}
                      className={`flex items-center gap-3 p-3.5 rounded-xl bg-gradient-to-br ${s.color} border text-left text-sm hover:scale-[1.02] transition-all`}
                    >
                      {s.icon}
                      <span>{s.text}</span>
                    </button>
                  ))}
                </motion.div>
              </motion.div>
            ) : (
              messages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex gap-3 ${msg.sender === "user" ? "justify-end" : ""}`}
                >
                  {/* AI avatar */}
                  {msg.sender === "ai" && (
                    <div className="flex-shrink-0 mt-1">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600/20 to-cyan-600/20 border border-white/[0.08] flex items-center justify-center">
                        <Bot size={15} className="text-violet-400" />
                      </div>
                    </div>
                  )}

                  <div
                    className={`relative group max-w-[85%] md:max-w-[75%] ${
                      msg.sender === "user" ? "order-1" : ""
                    }`}
                  >
                    <div
                      className={`px-4 py-3 rounded-2xl ${
                        msg.sender === "user"
                          ? "bg-gradient-to-r from-violet-600 to-cyan-600 text-white rounded-br-md"
                          : "glass-light text-gray-200 rounded-bl-md"
                      } ${msg.isError ? "border border-red-500/30 bg-red-500/5" : ""}`}
                    >
                      {editingIndex === index && msg.sender === "user" ? (
                        <div>
                          <textarea
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="w-full p-2 rounded-lg bg-white/10 border border-white/20 text-white resize-none focus:outline-none"
                            rows={3}
                          />
                          <div className="flex justify-end gap-2 mt-2">
                            <button
                              onClick={() => setEditingIndex(-1)}
                              className="px-3 py-1 text-xs rounded-lg bg-white/10 text-gray-300 hover:bg-white/20"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={saveEdit}
                              className="px-3 py-1 text-xs rounded-lg bg-violet-600 text-white hover:bg-violet-500"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          {msg.image && (
                            <img
                              src={msg.image}
                              alt="Uploaded"
                              className="max-w-[240px] max-h-[180px] rounded-lg mb-2 object-cover"
                            />
                          )}
                          {msg.sender === "ai" ? (
                            <div className="prose-invert text-sm leading-relaxed">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={markdownComponents}
                              >
                                {msg.text}
                              </ReactMarkdown>
                            </div>
                          ) : (
                            <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</p>
                          )}
                        </>
                      )}
                    </div>

                    {/* Timestamp + actions */}
                    {editingIndex !== index && (
                      <div
                        className={`flex items-center gap-1.5 mt-1.5 px-1 ${
                          msg.sender === "user" ? "justify-end" : ""
                        }`}
                      >
                        <span className="text-[11px] text-gray-600">
                          {msg.timestamp || new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-0.5">
                          <button
                            onClick={() => copyToClipboard(msg.text, index)}
                            className="p-1 rounded-md text-gray-600 hover:text-gray-300 hover:bg-white/[0.06] transition-all"
                            title="Copy"
                          >
                            {copiedIndex === index ? (
                              <CheckCheck size={12} className="text-emerald-400" />
                            ) : (
                              <Copy size={12} />
                            )}
                          </button>
                          {msg.sender === "user" && (
                            <button
                              onClick={() => startEditing(index, msg.text)}
                              className="p-1 rounded-md text-gray-600 hover:text-gray-300 hover:bg-white/[0.06] transition-all"
                              title="Edit"
                            >
                              <Edit3 size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* User avatar */}
                  {msg.sender === "user" && (
                    <div className="flex-shrink-0 mt-1 order-2">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
                        <User size={15} className="text-white" />
                      </div>
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </AnimatePresence>

          {/* Typing indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3"
            >
              <div className="flex-shrink-0 mt-1">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600/20 to-cyan-600/20 border border-white/[0.08] flex items-center justify-center">
                  <Bot size={15} className="text-violet-400" />
                </div>
              </div>
              <div className="glass-light px-4 py-3 rounded-2xl rounded-bl-md max-w-[75%]">
                <p className="whitespace-pre-wrap text-sm text-gray-200 leading-relaxed">
                  {typingProgress}
                  <span className="inline-block w-1.5 h-4 bg-violet-400 ml-0.5 typing-cursor rounded-sm"></span>
                </p>
              </div>
            </motion.div>
          )}

          {/* Loading dots */}
          {loading && !isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3"
            >
              <div className="flex-shrink-0 mt-1">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600/20 to-cyan-600/20 border border-white/[0.08] flex items-center justify-center">
                  <Bot size={15} className="text-violet-400" />
                </div>
              </div>
              <div className="glass-light px-5 py-4 rounded-2xl rounded-bl-md">
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 bg-violet-400/60 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                  <span className="w-2 h-2 bg-violet-400/60 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                  <span className="w-2 h-2 bg-violet-400/60 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="mx-4 mb-2">
          <div className="max-w-3xl mx-auto p-3 rounded-xl bg-red-500/5 border border-red-500/15 text-red-400 text-sm">
            {error}
          </div>
        </div>
      )}

      {/* Input area */}
      <div className="pb-4 pt-2 px-4">
        <div className="max-w-3xl mx-auto">
          {/* Image preview */}
          {selectedImage && (
            <div className="mb-2 inline-flex items-start gap-2 p-2 rounded-xl bg-white/5 border border-white/10">
              <img
                src={selectedImage.preview}
                alt="Selected"
                className="w-16 h-16 rounded-lg object-cover"
              />
              <button
                onClick={onRemoveImage}
                className="p-1 rounded-md hover:bg-white/10 text-gray-400 hover:text-white transition-all"
              >
                <X size={14} />
              </button>
            </div>
          )}
          <div className="relative glass rounded-2xl transition-all focus-within:border-violet-500/30 focus-within:shadow-lg focus-within:shadow-violet-500/5">
            <textarea
              ref={textareaRef}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Message PAK AI..."
              className="w-full p-4 pr-24 bg-transparent text-gray-200 text-sm resize-none outline-none min-h-[52px] max-h-[150px] placeholder-gray-600"
              rows={1}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  generateAnswer();
                }
              }}
            />
            <input
              ref={imageInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) onImageSelect(e.target.files[0]);
                e.target.value = "";
              }}
            />
            <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
              <button
                onClick={() => imageInputRef.current?.click()}
                disabled={loading}
                className="p-2 rounded-xl text-gray-500 hover:text-violet-400 hover:bg-white/[0.06] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                title="Attach image"
              >
                <ImagePlus size={16} />
              </button>
              {speechSupported && (
                <button
                  onClick={toggleRecording}
                  disabled={loading}
                  className={`p-2 rounded-xl transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
                    isRecording
                      ? "text-red-400 bg-red-500/10 animate-pulse-recording"
                      : "text-gray-500 hover:text-violet-400 hover:bg-white/[0.06]"
                  }`}
                  title={isRecording ? "Stop recording" : "Voice input"}
                >
                  {isRecording ? <Square size={16} /> : <Mic size={16} />}
                </button>
              )}
              <button
                onClick={generateAnswer}
                disabled={loading || !question.trim()}
                className="p-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:from-violet-500 hover:to-cyan-500 transition-all shadow-lg shadow-violet-500/20 disabled:shadow-none"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <ArrowUp size={16} />
                )}
              </button>
            </div>
          </div>
          <p className="text-[11px] text-gray-600 text-center mt-2.5">
            PAK AI can make mistakes. Consider verifying important information.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Chat;
