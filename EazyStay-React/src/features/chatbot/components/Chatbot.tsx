import { Bot, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { askQuery, clearState } from "../services/chatService";

type Message = {
    message: string;
    from: "user" | "bot";
    time: Date
}

function Chatbot() {

    const [input, setInput] = useState("");
    const [messages, addMessages] = useState<Message[]>([]);
    const [isOpen, showModal] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        closeChat();
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    async function sendQuery() {
        if(!input.trim()) return;
        if(isTyping) return;
        const newMessage :Message = {
            message: input,
            from: "user",
            time: new Date()
        }
        setInput("");
        setIsTyping(true);
        try {
            addMessages(prev => [...prev,newMessage]);
            let reply = await askQuery(newMessage.message);
            const responseMessage :Message = {
                message: reply,
                from: "bot",
                time: new Date()
            }
            setIsTyping(false);
            addMessages(prev => [...prev,responseMessage]);
        }
        catch(err: any) {
            const responseMessage :Message = {
                message: "Oops! Something went wrong. Try after sometime",
                from: "bot",
                time: new Date()
            }
            setIsTyping(false);
            addMessages(prev => [...prev,responseMessage]);
        }
    }
    
    async function openChat() {
        setInput("");
        const responseMessage :Message = {
            message: "Hello! I'm Stayra, an EazyStay Hotel booking Assistant. How can I assist you today?",
            from: "bot",
            time: new Date()
        }
        addMessages((prev) => [...prev,responseMessage]);
        showModal(true);
    }

    async function closeChat() {
        showModal(false);
        addMessages(() => []);
        await clearState();
    }

    return (
        <>
        <div className="fixed flex items-center gap-2 bottom-4 right-4 p-3 z-20 bg-linear-to-r from-amber-300 to-amber-500 rounded-4xl">
            <div onClick={openChat} className="flex gap-2 cursor-pointer items-center group">
                <Bot size={24} /><p className="hidden group-hover:block transition-all duration-200">Chat with Stayra</p>
            </div>
        </div>
        {isOpen && <div className="fixed flex flex-col h-3/4 w-100 bottom-4 right-4 z-20 rounded-4xl">
            <div className="flex flex-row items-center justify-between bg-linear-to-r from-amber-300 to-amber-500 p-3 rounded-t-2xl font-bold font-berkshire text-2xl">
                <div className="flex flex-row items-center gap-4"><Bot size={28} />Stayra</div>
                <X className="cursor-pointer" onClick={closeChat} size={24}></X>
            </div>
            <div className="p-4 right-0 flex-1 gap-4 justify-end overflow-y-auto bg-white space-y-3">
                {messages.map((msg: Message, index: number) => {
                    return <div key={index} className={`flex ${msg.from=="user"?"justify-end":"justify-start"}`}>
                        <div className="flex flex-col justify-between gap-2 max-w-sm rounded-lg shadow border-r-3 border-amber-500 px-3 py-2">
                            <div className="wrap-break-word whitespace-pre-line">{msg.message}</div>
                            <div className="flex text-xs text-gray-500 justify-end"><sub>{msg.time.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) }</sub></div>
                        </div>
                    </div>
                })}
                {isTyping && <div className="flex justify-start">
                    <div className="max-w-sm rounded-lg shadow border-r-3 border-amber-500 px-3 py-2 animate-pulse">Typing...</div>
                </div>
                }
                <div ref={messagesEndRef} />
            </div>
            <div className="flex items-center gap-4 p-6 bottom-0 w-full bg-white rounded-b-2xl">
                <textarea rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => {if(e.key=="Enter") {e.preventDefault();sendQuery();}}} placeholder="Ask questions.." className="border border-gray-400 rounded-lg w-full focus: outline-amber-500 p-2"></textarea>
                <button className="bg-linear-to-r from-amber-300 to-amber-500 rounded-xl py-2 px-4 cursor-pointer" onClick={sendQuery}>Send</button>
            </div>
        </div>}
        </>
    );
}

export default Chatbot;