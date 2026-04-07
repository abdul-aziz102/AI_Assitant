import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Chat from "./Chat";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

const systemContext = `You are PAK AI, a helpful and intelligent AI assistant. You provide clear, concise, and accurate answers.
For code-related questions, format your responses with proper code blocks using markdown syntax.
You have vision capabilities - when a user shares an image, you can see and analyze it. Describe what you see in detail.
Always be professional and helpful in your responses.`;

const Aichat = () => {
  const { user, getAccessToken } = useAuth();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [activeHistory, setActiveHistory] = useState(null);
  const [activeChatId, setActiveChatId] = useState(null); // server-side chat ID
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [isTyping, setIsTyping] = useState(false);
  const [typingProgress, setTypingProgress] = useState("");
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const messagesEndRef = useRef(null);
  const typingIntervalRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  // Load chat history from server when user logs in
  useEffect(() => {
    if (user) {
      loadHistoryFromServer();
    } else {
      setHistory([]);
      setActiveChatId(null);
    }
  }, [user]);

  const authHeaders = async () => {
    const token = await getAccessToken();
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  };

  const loadHistoryFromServer = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/chat/history`, await authHeaders());
      if (data.success) {
        setHistory(
          data.chats.map((chat) => ({
            id: chat._id,
            title: chat.title,
            timestamp: chat.updatedAt,
            messages: [], // loaded on demand
          }))
        );
      }
    } catch {
      // ignore
    }
  };

  const startNewChat = () => {
    setMessages([]);
    setActiveHistory(null);
    setActiveChatId(null);
    setError(null);
    setSelectedImage(null);
    if (isMobile) setIsSidebarOpen(false);
  };

  const loadChatFromHistory = async (historyItem) => {
    setActiveHistory(historyItem.id);
    setError(null);
    if (isMobile) setIsSidebarOpen(false);

    // If we have server-side chat, load full messages
    if (user) {
      try {
        const { data } = await axios.get(
          `${API_URL}/api/chat/${historyItem.id}`,
          await authHeaders()
        );
        if (data.success) {
          setActiveChatId(data.chat._id);
          // Convert server messages to UI format
          const uiMessages = data.chat.messages.map((msg) => ({
            text: typeof msg.content === "string" ? msg.content : "Image chat",
            sender: msg.role === "user" ? "user" : "ai",
          }));
          setMessages(uiMessages);
          return;
        }
      } catch {
        // fallback to local
      }
    }

    // Guest: use local messages
    if (historyItem.messages?.length) {
      setMessages(historyItem.messages);
    }
  };

  const deleteChatFromHistory = async (id, e) => {
    e.stopPropagation();
    if (user) {
      try {
        await axios.delete(`${API_URL}/api/chat/${id}`, await authHeaders());
      } catch {
        // ignore
      }
    }
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (activeHistory === id) startNewChat();
  };

  const clearAllHistory = async () => {
    if (user) {
      try {
        await axios.delete(`${API_URL}/api/chat/all`, await authHeaders());
      } catch {
        // ignore
      }
    }
    setHistory([]);
    startNewChat();
  };

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const toggleDarkMode = () => setDarkMode(!darkMode);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, typingProgress]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) setIsSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Typing effect
  useEffect(() => {
    if (isTyping) {
      let progress = "";
      const fullText =
        messages.length > 0 ? messages[messages.length - 1].text : "";

      if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);

      typingIntervalRef.current = setInterval(() => {
        if (progress.length < fullText.length) {
          progress = fullText.substring(0, progress.length + 1);
          setTypingProgress(progress);
        } else {
          clearInterval(typingIntervalRef.current);
          setIsTyping(false);
        }
      }, 10);
    } else {
      setTypingProgress("");
    }

    return () => {
      if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);
    };
  }, [isTyping, messages]);

  const handleImageSelect = (file) => {
    if (!file) return;
    const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setError("Please select a valid image (JPEG, PNG, GIF, or WebP).");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("Image must be smaller than 4MB.");
      return;
    }
    const preview = URL.createObjectURL(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage({ file, preview, base64: reader.result });
    };
    reader.readAsDataURL(file);
    setError(null);
  };

  const removeImage = () => {
    if (selectedImage?.preview) URL.revokeObjectURL(selectedImage.preview);
    setSelectedImage(null);
  };

  // Save messages to local history for guests
  const saveToLocalHistory = (finalMessages, title) => {
    setHistory((prev) => {
      if (activeHistory) {
        return prev.map((item) =>
          item.id === activeHistory
            ? { ...item, messages: finalMessages, timestamp: new Date().toLocaleString() }
            : item
        );
      } else {
        const newId = Date.now();
        setActiveHistory(newId);
        return [
          {
            id: newId,
            title: title.substring(0, 30) + (title.length > 30 ? "..." : ""),
            messages: finalMessages,
            timestamp: new Date().toLocaleString(),
          },
          ...prev.slice(0, 49),
        ];
      }
    });
  };

  // Generate AI response directly from GROQ API
  const generateAnswer = async () => {
    if (!question.trim() || loading) return;

    const currentQuestion = question;
    const currentImage = selectedImage;
    const userMessage = {
      text: currentQuestion,
      sender: "user",
      ...(currentImage ? { image: currentImage.preview } : {}),
    };
    const tempMessages = [...messages, userMessage];
    setMessages(tempMessages);
    setQuestion("");
    setSelectedImage(null);
    setLoading(true);
    setIsTyping(true);
    setError(null);

    try {
      const hasImage = !!currentImage;

      const userContent = hasImage
        ? [
            { type: "text", text: currentQuestion },
            { type: "image_url", image_url: { url: currentImage.base64 } },
          ]
        : currentQuestion;

      // Build API messages from conversation history
      const apiMessages = [
        { role: "system", content: systemContext },
        ...messages.map((msg) => ({
          role: msg.sender === "user" ? "user" : "assistant",
          content: msg.text,
        })),
        { role: "user", content: userContent },
      ];

      const model = hasImage
        ? "meta-llama/llama-4-scout-17b-16e-instruct"
        : "llama-3.3-70b-versatile";

      // Call GROQ API directly from frontend
      const response = await axios.post(
        GROQ_API_URL,
        {
          model,
          messages: apiMessages,
          temperature: 0.7,
          max_tokens: 4096,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${GROQ_API_KEY}`,
          },
          timeout: 35000,
        }
      );

      const aiText =
        response?.data?.choices?.[0]?.message?.content ||
        "Sorry, I could not understand that.";

      const aiMessage = {
        text: aiText,
        sender: "ai",
        timestamp: new Date().toLocaleTimeString(),
      };

      const finalMessages = [...tempMessages, aiMessage];
      setMessages(finalMessages);

      // Save chat to server for authenticated users
      if (user) {
        try {
          const saveResponse = await axios.post(
            `${API_URL}/api/chat/save`,
            {
              chatId: activeChatId,
              userContent: userContent,
              aiContent: aiText,
              title: typeof userContent === "string"
                ? userContent.substring(0, 50)
                : "Image chat",
            },
            await authHeaders()
          );
          if (saveResponse.data.chatId) {
            setActiveChatId(saveResponse.data.chatId);
            if (!activeHistory) {
              setActiveHistory(saveResponse.data.chatId);
            }
          }
          loadHistoryFromServer();
        } catch {
          // Chat save failed silently - AI response already shown
        }
      } else {
        saveToLocalHistory(finalMessages, currentQuestion);
      }
    } catch (err) {
      console.error("Error:", err.response?.data || err.message);

      let errorMessage = "Failed to get answer.";

      if (err.response?.status === 401 || err.response?.status === 403) {
        errorMessage = "AI service authentication error.";
      } else if (err.response?.status === 429) {
        errorMessage = "Rate limit reached. Please try again in a moment.";
      } else if (err.response?.status === 400) {
        errorMessage = "Bad request: " + (err.response?.data?.error?.message || "Unknown");
      } else if (err.message?.includes("timeout")) {
        errorMessage = "AI request timed out. Please try again.";
      } else if (!navigator.onLine) {
        errorMessage = "No internet connection.";
      }

      setError(errorMessage);
      setMessages((prev) => [
        ...prev,
        { text: errorMessage, sender: "ai", isError: true },
      ]);
    } finally {
      setLoading(false);
      setIsTyping(false);
      if (isMobile) setIsSidebarOpen(false);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        toggleSidebar();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "n") {
        e.preventDefault();
        startNewChat();
      }
      if (e.key === "Escape" && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSidebarOpen]);

  return (
    <div className={`flex flex-col h-[100dvh] w-full ${darkMode ? "dark" : ""}`}>
      <Navbar
        isSidebarOpen={isSidebarOpen}
        toggleSidebar={toggleSidebar}
        startNewChat={startNewChat}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
      />

      <div className="flex h-full bg-[#0a0a1a] text-gray-200 overflow-hidden relative">
        <AnimatePresence>
          <Sidebar
            isOpen={isSidebarOpen}
            isMobile={isMobile}
            toggleSidebar={toggleSidebar}
            startNewChat={startNewChat}
            history={history}
            activeHistory={activeHistory}
            loadChatFromHistory={loadChatFromHistory}
            deleteChatFromHistory={deleteChatFromHistory}
            clearAllHistory={clearAllHistory}
            darkMode={darkMode}
            toggleDarkMode={toggleDarkMode}
          />
        </AnimatePresence>

        <div
          className={`flex-1 flex flex-col pt-14 transition-all duration-300 ${
            isSidebarOpen && !isMobile ? "ml-[270px]" : ""
          }`}
        >
          <Chat
            messages={messages}
            question={question}
            setQuestion={setQuestion}
            loading={loading}
            isTyping={isTyping}
            typingProgress={typingProgress}
            generateAnswer={generateAnswer}
            isMobile={isMobile}
            toggleSidebar={toggleSidebar}
            messagesEndRef={messagesEndRef}
            error={error}
            darkMode={darkMode}
            selectedImage={selectedImage}
            onImageSelect={handleImageSelect}
            onRemoveImage={removeImage}
          />
        </div>
      </div>
    </div>
  );
};

export default Aichat;
