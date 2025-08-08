import { useState } from "react";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    const stored = localStorage.getItem("chat_history");
    return stored
      ? JSON.parse(stored)
      : [{ role: "bot", text: "Hi! Ask me how to improve your credit score." }];
  });
  const [input, setInput] = useState("");

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", text: input };
    const typingMessage = { role: "bot", text: "..." };
    setMessages((prev) => [...prev, userMessage, typingMessage]);

    try {
      const res = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });

      const data = await res.json();
      const botMessage = { role: "bot", text: data.reply };

      // Remove "..." and update with actual bot response
      const filteredMessages = [...messages, userMessage].filter((msg) => msg.text !== "...");
      const updatedMessages = [...filteredMessages, botMessage];
      setMessages(updatedMessages);
      localStorage.setItem("chat_history", JSON.stringify(updatedMessages));
    } catch (err) {
      const errorMsg = { role: "bot", text: "Something went wrong. Please try again." };
      const filteredMessages = [...messages, userMessage].filter((msg) => msg.text !== "...");
      const updatedMessages = [...filteredMessages, errorMsg];
      setMessages(updatedMessages);
    }

    setInput("");
  };

  const handleClearChat = () => {
    const welcome = [{ role: "bot", text: "Hi! Ask me how to improve your credit score." }];
    setMessages(welcome);
    localStorage.removeItem("chat_history");
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open ? (
        <div className="w-80 bg-white shadow-xl rounded-lg border border-gray-300 p-3">
          {/* Header */}
          <div className="flex justify-between items-center mb-2">
            <h2 className="font-bold text-lg">Credit Coach</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={handleClearChat}
                className="text-xs text-red-500 hover:underline"
              >
                Clear
              </button>
              <button onClick={() => setOpen(false)}>✖️</button>
            </div>
          </div>

          {/* Chat Body */}
          <div className="h-64 overflow-y-auto mb-2 bg-gray-50 p-2 rounded">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`mb-2 flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`px-3 py-2 rounded-lg max-w-[70%] text-sm ${
                    msg.role === "user"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200 text-gray-800"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="flex">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 border rounded px-2 py-1 text-sm"
              placeholder="Ask me anything"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSend();
              }}
            />
            <button
              onClick={handleSend}
              className="ml-2 bg-blue-500 text-white px-3 py-1 rounded text-sm"
            >
              Send
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-full shadow-md"
        >
          Chat 💬
        </button>
      )}
    </div>
  );
}
