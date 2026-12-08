import {useEffect, useRef} from "react"

export type ChatMessage = {
  role: "user" | "agent",
  text: string
}

type TextChatProps = {
  messages: ChatMessage[],
  sendMessage: (text: string) => void
}

export default function TextChat({messages, sendMessage}: TextChatProps) {
  const scrollBox = useRef<HTMLDivElement>(null)

  // scroll to the newest message whenever one is added
  useEffect(() => {
    scrollBox.current?.scrollTo({top: scrollBox.current.scrollHeight})
  }, [messages])


  function send(formData: FormData) {
    
    const text = formData.get("text")
    if (typeof text !== "string" || !text.trim()) return
    sendMessage(text.trim())
  }

  return (
    <div>
      {/* fixed max height: the messages scroll inside this box, the input stays below it */}
      <div ref={scrollBox} style={{maxHeight: "50vh", overflowY: "auto"}}>
        {messages.map((message, i) => (
          <p key={i}>
            <strong>{message.role === "agent" ? "Examinateur" : "Élève"} :</strong> {message.text}
          </p>
        ))}
      </div>
      <form action={send}>
        <textarea
          name="text"
          rows={4}
          placeholder="Type your message here... (Enter to send, Shift+Enter for a new line)"
          style={{width: "70%", padding: "0.6rem", fontSize: "1rem"}}
          onKeyDown={(e) => {
            // Enter submits the form like the button does; Shift+Enter keeps the default (new line)
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              e.currentTarget.form?.requestSubmit()
            }
          }}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  )
}
