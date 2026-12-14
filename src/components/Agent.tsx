import {
  useConversationControls,
  useConversationMode,
  useConversationStatus,
  type HookOptions,
} from "@elevenlabs/react"

import type {TokenFailureReason} from "../api/getToken"
import getToken from "../api/getToken"
import type {ExamContext} from "../literature/types.ts"
import Timer from "./Timer.tsx"
import TextChat, { type ChatMessage } from "./TextChat.tsx"
import { useEffect, useRef, useState } from "react"

const EXAM_SECONDS = 15 * 60


type AgentProps = {
  code: string, 
  setErrorReason: (reason: TokenFailureReason | null) => void, // not exact React usestate typing, but enough for agent.tsx
  setStage: (stage: "idle" | "preparation" | "exam" | "finished") => void,
  examContext: ExamContext
}

export default function Agent({setErrorReason, setStage, code, examContext}: AgentProps) {


  const {startSession, endSession, sendContextualUpdate, sendUserMessage} = useConversationControls()
  const {status} = useConversationStatus()
  const {mode} = useConversationMode()
  const [textOnly, setTextOnly] = useState(false) // if true, the agent will only send text messages, no audio
  const [messages, setMessages] = useState<ChatMessage[]>([])
  // time alert waiting to be sent (ref: must survive re-renders, but changing it shouldn't re-render or re-run the effect below)
  const pendingAlert = useRef<string | null>(null)

  // [minutes left, expected part of the exam / instruction] (no phase numbers, so the agent doesn't repeat them)
  const checkpoints: [number, string][] = [
    [13, `Il reste environ 13 minutes. Le résumé de l'extrait devrait être en cours.`],
    [11, `Il reste environ 11 minutes. Il serait temps de situer l'extrait dans l'œuvre.`],
    [8, `Il reste environ 8 minutes. La discussion de l'extrait dans l'œuvre devrait être en cours.`],
    [5, `Il reste environ 5 minutes. Si ce n'est pas encore fait, élargis aux questions sur l'œuvre entière.`],
    [3, `Il reste environ 3 minutes. Continue avec des questions sur l'œuvre entière.`],
    [1, `Il reste environ 1 minute. Laisse l'élève finir sa réponse, puis remercie-le et annonce la fin de l'examen.`],
  ]
  const timeAlerts = checkpoints.map(([minutes, text]) => ({
    atSecondsLeft: minutes * 60,
    onReach: () => { pendingAlert.current = text },
  }))

  // Send pending alerts only when the agent stops speaking (student's turn begins), so they never
  // arrive while the LLM is generating a reply (suspected cause of primary LLM failures / fallbacks)
  useEffect(() => {
    if (mode === "listening" && pendingAlert.current) {
      sendContextualUpdate(pendingAlert.current)
      pendingAlert.current = null
    }
  }, [mode, sendContextualUpdate])
  
  function toggleTextOnly() {
    setTextOnly(prev => !prev)
  }

  async function start() {
    const tokenRes = await getToken(code)
    pendingAlert.current = null // don't carry over an unsent alert from a previous session
    
    if (tokenRes.ok) {
      setStage("exam")
      setErrorReason(null)
      const config: HookOptions = textOnly ? {
        signedUrl: tokenRes.signedUrl, // text only needs a websocket connection, which needs the signed url
        dynamicVariables: examContext,
        overrides: {
          conversation: {
            textOnly: true
          }
        },
        onMessage: ({role, message}) => {
          if (role === "agent") addMessage("agent", message)
        },
      } : {
        conversationToken: tokenRes.token,
        dynamicVariables: examContext
      }
      startSession(config)
    } else {
      setErrorReason(tokenRes.reason)
    }
    
  
  }

  function addMessage(role: ChatMessage["role"], text: string) {
    setMessages(prev => [...prev, {role, text}])
  }

  function sendMessage(text: string) {
    addMessage("user", text)
    sendUserMessage(text)
  }
  
  if (status === "connected"){
    
    return (
      <>
        <p>You are now in the exam.</p>
        {textOnly ? <TextChat messages={messages} sendMessage={sendMessage} /> 
        : <Timer durationSeconds={EXAM_SECONDS} alerts={timeAlerts} onEnd={endSession}/> }
        <button onClick={endSession}>End</button>
      </>
    )
  }
  else {
    return (<>
        <button onClick={toggleTextOnly}>
          {textOnly ? "Text only: ON" : "Text only: OFF"}
        </button>
          
        <button onClick={start}>
          Start 
        </button>
    </>)
  }
} 