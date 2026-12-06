import {useState} from "react"

export type ChatMessage = {
  role: "user" | "agent",
  text: string
}

export default function TextChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])


  function addMessage(role: ChatMessage["role"], text: string) {
    setMessages(prev => [...prev, {role, text}])
  }

  function send(formData: FormData) {
    
    const text = formData.get("text")
    if (typeof text !== "string" || !text.trim()) return
    addMessage("user", text.trim())
  }

  return (
    <div>
      {messages.map((message, i) => (
        <p key={i}>
          <strong>{message.role === "agent" ? "Examinateur" : "Élève"} :</strong> {message.text}
        </p>
      ))}
      <form action={send}>
        <input type="text" name="text" placeholder="Type your message here..."/>
        <button type="submit">Send</button>
      </form>
    </div>
  )
}
