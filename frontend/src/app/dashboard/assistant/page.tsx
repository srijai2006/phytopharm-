"use client";

import React, { useState, useRef, useEffect } from 'react';

type Message = {
  id: string;
  role: 'user' | 'ai';
  content: string;
};

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'ai',
      content: 'Hello! I am your PhytoPharm AI Assistant. I can help you understand traditional Siddha medicine, find botanical treatments, and explain herb benefits. How can I assist you today?'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(2);

  const quickOptions = [
    { 
      title: "Herbal Treatments for Diseases", 
      prompt: "Can you suggest herbal treatments for common cold and cough?",
      response: "For a common cold and cough, Siddha medicine recommends several effective botanical treatments:\n\n• **Thoodhuvalai (Solanum trilobatum)**: Excellent for chronic cough and chest congestion.\n• **Adathodai (Justicia adhatoda)**: A potent bronchodilator and expectorant used for severe coughs and asthma.\n• **Karpuravalli (Coleus amboinicus)**: The juice of these leaves is highly effective for relieving pediatric colds and nasal congestion.\n• **Nilavembu Kudineer**: A polyherbal decoction that is excellent for viral fevers associated with colds."
    },
    { 
      title: "Siddha Medicine Explanation", 
      prompt: "Can you explain the basic principles of Siddha medicine?",
      response: "Siddha medicine is one of the oldest traditional medical systems, originating in South India. Its core principle is that the human body is a microcosm of the universe, made up of five elements (Earth, Water, Fire, Air, and Space).\n\nHealth is determined by the balance of three vital humors (Mukkutram):\n1. **Vata (Air & Space)**: Controls movement, respiration, and nervous system.\n2. **Pitta (Fire)**: Controls digestion, metabolism, and body temperature.\n3. **Kapha (Earth & Water)**: Controls structural integrity, lubrication, and immunity.\n\nDisease occurs when these three humors fall out of balance due to diet, lifestyle, or environmental factors. Treatment involves restoring this balance using herbs, minerals, and diet."
    },
    { 
      title: "Herb Benefits", 
      prompt: "What are the therapeutic benefits of Ashwagandha?",
      response: "**Ashwagandha (Withania somnifera)**, also known as Amukkara in Siddha, is a powerful adaptogen. Its primary therapeutic benefits include:\n\n• **Stress Reduction**: It lowers cortisol levels, helping the body manage stress and anxiety.\n• **Neuroprotection**: It improves cognitive function, memory, and may protect against neurodegenerative diseases.\n• **Anti-inflammatory**: Contains active compounds called Withanolides that reduce systemic inflammation and joint pain.\n• **Rejuvenative (Rasayana)**: It boosts overall stamina, immunity, and vitality without acting as a stimulant."
    }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (userPrompt: string = input, aiResponse?: string) => {
    if (!userPrompt.trim()) return;

    const userMsgId = String(nextIdRef.current++);
    const aiMsgId = String(nextIdRef.current++);
    const userMessage: Message = { id: userMsgId, role: 'user', content: userPrompt };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate AI thinking delay
    setTimeout(() => {
      const defaultResponse = "As an AI, I am currently in demonstration mode. However, in the full version, I would query our extensive PhytoPharm database to provide a detailed, peer-reviewed Siddha medicine analysis for your specific query: '" + userPrompt + "'.";
      
      const responseMessage: Message = { 
        id: aiMsgId, 
        role: 'ai', 
        content: aiResponse || defaultResponse 
      };
      
      setMessages(prev => [...prev, responseMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-2 sm:p-6 max-w-5xl mx-auto h-[calc(100vh-9rem)] lg:h-[calc(100vh-6rem)] flex flex-col">
      <div className="mb-6 flex items-center gap-3">
        <div className="w-12 h-12 bg-mint-600 text-white rounded-full flex items-center justify-center shadow-md">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8V4H8"></path><rect width="16" height="12" x="4" y="8" rx="2"></rect><path d="M2 14h2"></path><path d="M20 14h2"></path><path d="M15 13v2"></path><path d="M9 13v2"></path></svg>
        </div>
        <div>
          <h1 className="text-3xl font-bold text-sage-900 mb-1">AI Herbal Assistant</h1>
          <p className="text-sage-600 text-sm">Ask anything about Siddha medicine, diseases, or botanical treatments.</p>
        </div>
      </div>
      
      <div className="glass flex-grow rounded-3xl border border-sage-200/50 shadow-sm bg-white/50 flex flex-col overflow-hidden">
        
        {/* Chat Area */}
        <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                
                {/* Avatar */}
                <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm ${msg.role === 'user' ? 'bg-sage-200 text-sage-600' : 'bg-mint-100 text-mint-600 border border-mint-200'}`}>
                  {msg.role === 'user' ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8V4H8"></path><rect width="16" height="12" x="4" y="8" rx="2"></rect><path d="M2 14h2"></path><path d="M20 14h2"></path><path d="M15 13v2"></path><path d="M9 13v2"></path></svg>
                  )}
                </div>

                {/* Message Bubble */}
                <div className={`p-4 rounded-2xl ${msg.role === 'user' ? 'bg-mint-600 text-white rounded-tr-none' : 'bg-white border border-sage-100 text-sage-800 rounded-tl-none shadow-sm'}`}>
                  {/* Render text with basic markdown support for bolding and newlines */}
                  {msg.content.split('\n').map((line, i) => (
                    <p key={i} className={`${i !== 0 ? 'mt-2' : ''} leading-relaxed`}>
                      {line.split(/(\*\*.*?\*\*)/).map((part, j) => 
                        part.startsWith('**') && part.endsWith('**') 
                          ? <strong key={j} className={msg.role === 'user' ? 'text-white' : 'text-sage-900'}>{part.slice(2, -2)}</strong> 
                          : part
                      )}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="flex gap-4 max-w-[80%] flex-row">
                <div className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm bg-mint-100 text-mint-600 border border-mint-200">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8V4H8"></path><rect width="16" height="12" x="4" y="8" rx="2"></rect><path d="M2 14h2"></path><path d="M20 14h2"></path><path d="M15 13v2"></path><path d="M9 13v2"></path></svg>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-sage-100 rounded-tl-none shadow-sm flex items-center gap-1.5 h-[56px]">
                  <div className="w-2 h-2 bg-sage-300 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-sage-300 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-sage-300 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Options & Input Area */}
        <div className="p-6 bg-white/60 border-t border-sage-200/50">
          
          {/* Quick Options */}
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-3 mb-4">
              {quickOptions.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(opt.prompt, opt.response)}
                  className="px-4 py-2 bg-white border border-mint-200 hover:border-mint-400 hover:bg-mint-50 text-mint-700 rounded-full text-sm font-medium transition-all shadow-sm flex items-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="m12 16 4-4-4-4"></path><path d="M8 12h8"></path></svg>
                  {opt.title}
                </button>
              ))}
            </div>
          )}

          {/* Input Box */}
          <div className="relative flex items-center">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me about herbs, diseases, or Siddha medicine..."
              className="w-full pl-6 pr-14 py-4 rounded-2xl border border-sage-200 focus:outline-none focus:ring-2 focus:ring-mint-400 focus:border-transparent resize-none h-[56px] bg-white shadow-sm"
              rows={1}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className="absolute right-2 top-2 bottom-2 w-[40px] flex items-center justify-center bg-mint-600 hover:bg-mint-700 disabled:bg-sage-300 text-white rounded-xl transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            </button>
          </div>
          <p className="text-center text-xs text-sage-400 mt-3">PhytoPharm AI Assistant is for informational purposes only and does not replace professional medical advice.</p>
        </div>

      </div>
    </div>
  );
}
