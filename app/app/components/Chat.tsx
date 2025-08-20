"use client";

import { useEffect, useRef, useState } from 'react';
import { useStore } from '../lib/store';

export default function Chat() {
  const { messages, addMessage, setRecommendedCourses } = useStore();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const content = input.trim();
    if (!content) return;
    // Add user message
    addMessage({ role: 'user', content });
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, { role: 'user', content }] }),
      });
      const data = await res.json();
      if (data.message) {
        addMessage({ role: 'assistant', content: data.message });
      }
      if (data.recommended) {
        setRecommendedCourses(data.recommended);
      }
    } catch (err) {
      console.error(err);
      addMessage({ role: 'assistant', content: 'Įvyko klaida, bandykite dar kartą.' });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full p-4">
      <div className="flex-1 overflow-y-auto space-y-2">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`chat-bubble ${msg.role === 'user' ? 'chat-bubble-user ml-auto' : 'chat-bubble-bot mr-auto'}`}
          >
            {msg.content}
          </div>
        ))}
        {loading && (
          <div className="chat-bubble chat-bubble-bot mr-auto">Atsakymas...</div>
        )}
        <div ref={bottomRef} />
      </div>
      <div className="mt-2 flex">
        <input
          type="text"
          className="flex-1 border border-gray-300 rounded-md px-3 py-2 mr-2"
          placeholder="Užduok klausimą apie BIT kursus..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          onClick={handleSend}
          className="bg-blue-600 text-white px-4 py-2 rounded-md disabled:opacity-50"
          disabled={loading}
        >
          Siųsti
        </button>
      </div>
    </div>
  );
}
