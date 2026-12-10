"use client";

import React, { useState, useRef, useEffect } from "react";
import { getApiBaseUrl } from "@/lib/supabase";

type Message = {
  id: string;
  role: "user" | "ai";
  content: string;
};

type KnowledgeEntry = {
  keywords: string[];
  reply: string;
};

const SIDDHA_KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    keywords: ["metformin", "diabetes", "sugar", "glucose", "sirukurinjan", "gymnema", "aavaram"],
    reply:
      "**Siddha Botanical Intelligence — Glycemic & Metformin Bridge:**\n\n" +
      "• **Sirukurinjan (*Gymnema sylvestre*):** Contains **Gymnemic acids** which modulate intestinal sugar absorption and support pancreatic beta-cell function.\n" +
      "• **Aavaram Poo (*Senna auriculata*):** Traditionally prescribed in Siddha for urinary sugar balance.\n" +
      "• **Diet Guidance:** Include Bitter Gourd and Millet Idli; avoid refined sugars and heavy tubers.\n" +
      "• **Safety Note:** If combined with Metformin, monitor blood glucose closely using the **Interaction Checker** to prevent additive hypoglycemia.",
  },
  {
    keywords: ["paracetamol", "acetaminophen", "fever", "viral", "nilavembu", "andrographis"],
    reply:
      "**Siddha Botanical Intelligence — Fever & Antipyretic Bridge:**\n\n" +
      "• **Nilavembu (*Andrographis paniculata*):** Active compound **Andrographolide** provides antipyretic, anti-inflammatory, and immune-modulating support.\n" +
      "• **Tulsi (*Ocimum tenuiflorum*):** Rich in **Eugenol** and **Rosmarinic acid** for respiratory and febrile relief.\n" +
      "• **Tip:** Use the **Allopathy Converter** to compare molecular markers side by side.",
  },
  {
    keywords: ["aspirin", "ibuprofen", "pain", "inflammation", "arthritis", "turmeric", "manjal", "curcumin", "karisalanganni"],
    reply:
      "**Siddha Botanical Intelligence — Anti-Inflammatory & Analgesic Bridge:**\n\n" +
      "• **Manjal / Turmeric (*Curcuma longa*):** Contains **Curcumin** and **Demethoxycurcumin**, downregulating COX/NF-κB inflammatory pathways.\n" +
      "• **Vellai Karisalanganni (*Eclipta prostrata*):** Rich in **Wedelolactone** for vascular and inflammatory support.\n" +
      "• **Interaction Warning:** Avoid combining high-dose Ginger (*6-Gingerol*) with Aspirin due to additive antiplatelet bleeding risk.",
  },
  {
    keywords: ["amlodipine", "blood pressure", "hypertension", "heart", "cardiac", "marudham", "arjuna", "sarpagandha"],
    reply:
      "**Siddha Botanical Intelligence — Cardiovascular Support:**\n\n" +
      "• **Marudham Pattai (*Terminalia arjuna*):** Rich in **Arjunic acid** and tannins that support myocardial strength and vascular tone.\n" +
      "• **Compatibility:** Marked as supportive when monitored alongside standard antihypertensive regimens.",
  },
  {
    keywords: ["omeprazole", "acidity", "gastric", "ulcer", "digestion", "stomach", "shatavari", "ginger", "inji", "nausea"],
    reply:
      "**Siddha Botanical Intelligence — Gastrointestinal & Digestive Care:**\n\n" +
      "• **Shatavari (*Asparagus racemosus*):** **Shatavarins I–IV** soothe gastric mucosa and support balanced acid secretion.\n" +
      "• **Inji / Ginger (*Zingiber officinale*):** **Gingerol** and **Shogaol** relieve nausea and improve digestive motility.",
  },
  {
    keywords: ["cold", "cough", "asthma", "respiratory", "breathing", "adathodai", "thoothuvalai", "thoodhuvalai", "tulsi", "thulasi"],
    reply:
      "**Siddha Botanical Intelligence — Respiratory Relief:**\n\n" +
      "• **Adathodai (*Justicia adhatoda*):** Natural bronchodilator and expectorant for asthma and productive cough.\n" +
      "• **Thoothuvalai (*Solanum trilobatum*):** Clears chronic phlegm and sinus congestion.\n" +
      "• **Thulasi (*Ocimum tenuiflorum*):** Antimicrobial and immune-supporting respiratory tonic.\n" +
      "• **Dietary Restriction:** Avoid chilled curd, ice cream, and heavy cold foods during active congestion.",
  },
  {
    keywords: ["ashwagandha", "amukkara", "stress", "anxiety", "sleep", "neuro"],
    reply:
      "**Ashwagandha / Amukkara (*Withania somnifera*):**\n\n" +
      "• **Active Phytochemicals:** **Withaferin A** and **Withanolide D**.\n" +
      "• **Benefits:** Helps regulate cortisol response, supports neuroprotection, reduces systemic inflammation, and acts as a traditional *Rasayana* (rejuvenative).\n" +
      "• **Timing:** Traditionally taken at night with warm milk or ghee; avoid excess caffeine.",
  },
  {
    keywords: ["neem", "vembu", "skin", "blood purifier", "antifungal"],
    reply:
      "**Neem / Vembu (*Azadirachta indica*):**\n\n" +
      "• **Bioactives:** **Nimbin**, **Azadirachtin**, and **Nimbidin**.\n" +
      "• **Actions:** Antifungal, blood purifier, and metabolic balancer.\n" +
      "• **Dietary Pathyam:** Traditionally taken in the morning after light breakfast; avoid sour tamarind and salty pickles during a neem course.",
  },
  {
    keywords: ["jaundice", "liver", "keezhanelli", "hepat", "phyllanthus"],
    reply:
      "**Keezhanelli (*Phyllanthus amarus*):**\n\n" +
      "• **Bioactives:** **Phyllanthin** and **Hypophyllanthin**.\n" +
      "• **Clinical Focus:** Hepatoprotective support for liver recovery and jaundice management.",
  },
  {
    keywords: ["siddha", "mukkutram", "vata", "pitta", "kapha", "principles", "elements"],
    reply:
      "**Core Principles of Siddha Medicine:**\n\n" +
      "Siddha views the human body as a microcosm of the five elements (*Pancha Boothangal*: Earth, Water, Fire, Air, Space). Health depends on the equilibrium of three humors (*Mukkutram*):\n\n" +
      "1. **Vata (Air & Space):** Governs respiration, circulation, and nerve impulses.\n" +
      "2. **Pitta (Fire):** Governs digestion, metabolism, and thermoregulation.\n" +
      "3. **Kapha (Earth & Water):** Governs tissue structure, lubrication, and immunity.",
  },
];

function buildLocalSiddhaReply(prompt: string): string {
  const q = prompt.toLowerCase();
  const matches = SIDDHA_KNOWLEDGE_BASE.filter((entry) =>
    entry.keywords.some((kw) => q.includes(kw))
  );
  if (matches.length > 0) {
    return matches.map((m) => m.reply).join("\n\n---\n\n");
  }
  return (
    `**PhytoPharm Clinical Analysis for "${prompt.trim()}":**\n\n` +
    `• **Allopathy-to-Siddha Mapping:** Open the **Allopathy Converter** to inspect matched herbal alternatives and active phytochemicals for specific drug molecules.\n` +
    `• **Safety Screening:** Use the **Interaction Checker** before combining synthetic medications with concentrated herbal extracts.\n` +
    `• **Botanical Catalog:** Browse **Phyto Database** for compound formulas (*Eugenol*, *Curcumin*, *Nimbin*, *Withaferin A*) and *Pathyam* diet charts.`
  );
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "ai",
      content:
        "Hello! I am your PhytoPharm AI Assistant. Ask me about Siddha herbs (Tulsi, Turmeric, Ashwagandha, Neem), allopathic drug alternatives (Metformin, Aspirin, Paracetamol), or health conditions.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(2);

  const quickOptions = [
    {
      title: "Herbal Treatments for Diseases",
      prompt: "Can you suggest herbal treatments for common cold and cough?",
      response: buildLocalSiddhaReply("cold and cough"),
    },
    {
      title: "Siddha Medicine Explanation",
      prompt: "Can you explain the basic principles of Siddha medicine?",
      response: buildLocalSiddhaReply("siddha principles mukkutram"),
    },
    {
      title: "Herb Benefits",
      prompt: "What are the therapeutic benefits of Ashwagandha?",
      response: buildLocalSiddhaReply("ashwagandha benefits"),
    },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (userPrompt: string = input, aiResponse?: string) => {
    if (!userPrompt.trim()) return;

    const userMsgId = String(nextIdRef.current++);
    const aiMsgId = String(nextIdRef.current++);
    const userMessage: Message = { id: userMsgId, role: "user", content: userPrompt };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    let finalReply = aiResponse || buildLocalSiddhaReply(userPrompt);

    if (!aiResponse) {
      const apiBase = getApiBaseUrl();
      if (apiBase) {
        try {
          const cleanToken = userPrompt.trim().split(/\s+/)[0].replace(/[^A-Za-z0-9-]/g, "");
          if (cleanToken.length >= 2) {
            const resp = await fetch(`${apiBase}/api/v1/herbs/search?q=${encodeURIComponent(cleanToken)}`);
            if (resp.ok) {
              const data = await resp.json();
              if (Array.isArray(data.items) && data.items.length > 0) {
                const top = data.items[0];
                finalReply +=
                  `\n\n**Live PhytoPharm Database Match:** **${top.common_name}** (*${top.plant_name}*, Siddha: *${top.siddha_name}*) — Phytochemicals: ${(top.phytochemicals || []).join(", ")}.`;
              }
            }
          }
        } catch {
          // Local knowledge response already populated
        }
      }
    }

    setTimeout(() => {
      const responseMessage: Message = {
        id: aiMsgId,
        role: "ai",
        content: finalReply,
      };
      setMessages((prev) => [...prev, responseMessage]);
      setIsTyping(false);
    }, 350);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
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
            <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`flex gap-4 max-w-[85%] sm:max-w-[80%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                {/* Avatar */}
                <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm ${msg.role === "user" ? "bg-sage-200 text-sage-600" : "bg-mint-100 text-mint-600 border border-mint-200"}`}>
                  {msg.role === "user" ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8V4H8"></path><rect width="16" height="12" x="4" y="8" rx="2"></rect><path d="M2 14h2"></path><path d="M20 14h2"></path><path d="M15 13v2"></path><path d="M9 13v2"></path></svg>
                  )}
                </div>

                {/* Message Bubble */}
                <div className={`p-4 rounded-2xl ${msg.role === "user" ? "bg-mint-600 text-white rounded-tr-none" : "bg-white border border-sage-100 text-sage-800 rounded-tl-none shadow-sm"}`}>
                  {msg.content.split("\n").map((line, i) => (
                    <p key={i} className={`${i !== 0 ? "mt-2" : ""} leading-relaxed`}>
                      {line.split(/(\*\*.*?\*\*)/).map((part, j) =>
                        part.startsWith("**") && part.endsWith("**") ? (
                          <strong key={j} className={msg.role === "user" ? "text-white" : "text-sage-900"}>
                            {part.slice(2, -2)}
                          </strong>
                        ) : (
                          part
                        )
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
                  <div className="w-2 h-2 bg-sage-300 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                  <div className="w-2 h-2 bg-sage-300 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Options & Input Area */}
        <div className="p-4 sm:p-6 bg-white/60 border-t border-sage-200/50">
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 sm:gap-3 mb-4">
              {quickOptions.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => void handleSend(opt.prompt, opt.response)}
                  className="px-4 py-2 bg-white border border-mint-200 hover:border-mint-400 hover:bg-mint-50 text-mint-700 rounded-full text-sm font-medium transition-all shadow-sm flex items-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="m12 16 4-4-4-4"></path><path d="M8 12h8"></path></svg>
                  {opt.title}
                </button>
              ))}
            </div>
          )}

          <div className="relative flex items-center">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me about herbs, diseases, or Siddha medicine..."
              className="w-full pl-5 pr-14 py-4 rounded-2xl border border-sage-200 focus:outline-none focus:ring-2 focus:ring-mint-400 focus:border-transparent resize-none h-[56px] bg-white shadow-sm"
              rows={1}
            />
            <button
              onClick={() => void handleSend()}
              disabled={!input.trim() || isTyping}
              className="absolute right-2 top-2 bottom-2 w-[40px] flex items-center justify-center bg-mint-600 hover:bg-mint-700 disabled:bg-sage-300 text-white rounded-xl transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            </button>
          </div>
          <p className="text-center text-xs text-sage-400 mt-3">
            PhytoPharm AI Assistant is for informational purposes only and does not replace professional medical advice.
          </p>
        </div>
      </div>
    </div>
  );
}
