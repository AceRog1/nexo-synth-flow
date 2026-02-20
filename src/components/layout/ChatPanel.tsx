import { useState, useRef, useEffect } from 'react';
import { Send, Bot, X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  structured?: {
    resumen: string;
    motivo: string;
    impacto: string;
    evidencias: string[];
    confianza: number;
  };
}

const RESPONSES: Record<string, Message['structured']> = {
  default: {
    resumen: 'Análisis completado del estado actual del sistema operativo.',
    motivo: 'Se identificaron 3 áreas de atención prioritaria basadas en patrones de las últimas 72 horas.',
    impacto: 'Impacto financiero estimado de S/ 45,000 si no se toman acciones correctivas en las próximas 48 horas.',
    evidencias: ['OP-0023', 'MAT-002', 'PROV-001', 'LOT-00342'],
    confianza: 87,
  },
};

interface ChatPanelProps {
  onClose: () => void;
}

export function ChatPanel({ onClose }: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content: '¡Hola! Soy el asistente IA de NEXO. Puedo ayudarte a analizar operaciones, identificar riesgos y optimizar tu cadena de producción. ¿En qué puedo asistirte?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const structured = RESPONSES.default;
      const response: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        structured,
      };
      setMessages(prev => [...prev, response]);
      setIsTyping(false);
    }, 1500 + Math.random() * 1000);
  };

  return (
    <div className="flex h-full w-80 flex-col border-l bg-card">
      <div className="flex items-center justify-between border-b p-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg nexo-gradient-ia">
            <Bot className="h-4 w-4 text-white" />
          </div>
          <div>
            <span className="text-sm font-semibold">NEXO IA</span>
            <div className="flex items-center gap-1">
              <div className="h-1.5 w-1.5 rounded-full bg-nexo-ia" />
              <span className="text-[10px] text-muted-foreground">Activo</span>
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 p-3" ref={scrollRef}>
        <div className="flex flex-col gap-3">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[90%] rounded-xl px-3 py-2 text-xs ${
                msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary'
              }`}>
                {msg.content && <p>{msg.content}</p>}
                {msg.structured && (
                  <div className="flex flex-col gap-2 mt-1">
                    <div>
                      <span className="font-semibold text-nexo-ia flex items-center gap-1"><Sparkles className="h-3 w-3" /> Resumen</span>
                      <p className="mt-0.5">{msg.structured.resumen}</p>
                    </div>
                    <div>
                      <span className="font-semibold">Motivo</span>
                      <p className="mt-0.5">{msg.structured.motivo}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-nexo-risk">Impacto</span>
                      <p className="mt-0.5">{msg.structured.impacto}</p>
                    </div>
                    <div>
                      <span className="font-semibold">Evidencias</span>
                      <div className="flex flex-wrap gap-1 mt-0.5">
                        {msg.structured.evidencias.map(e => (
                          <span key={e} className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-mono text-primary cursor-pointer hover:bg-primary/20">{e}</span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 pt-1 border-t">
                      <span className="text-[10px] text-muted-foreground">Confianza:</span>
                      <div className="flex-1 h-1.5 rounded-full bg-muted">
                        <div className="h-full rounded-full bg-nexo-ia" style={{ width: `${msg.structured.confianza}%` }} />
                      </div>
                      <span className="text-[10px] font-semibold text-nexo-ia">{msg.structured.confianza}%</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="rounded-xl bg-secondary px-3 py-2 text-xs">
                <div className="flex items-center gap-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-nexo-ia animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="h-1.5 w-1.5 rounded-full bg-nexo-ia animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="h-1.5 w-1.5 rounded-full bg-nexo-ia animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="border-t p-3">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pregunta a NEXO IA..."
            className="h-8 text-xs"
          />
          <Button type="submit" size="icon" className="h-8 w-8 shrink-0" disabled={!input.trim()}>
            <Send className="h-3.5 w-3.5" />
          </Button>
        </form>
      </div>
    </div>
  );
}
