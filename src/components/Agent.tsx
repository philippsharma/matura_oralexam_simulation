import {
  useConversationControls,
  useConversationStatus,
  
} from "@elevenlabs/react"

import type {TokenFailureReason} from "../api/getToken"
import getToken from "../api/getToken"
import type {ExamContext} from "../literature/types.ts"
import Timer from "./Timer.tsx"

const EXAM_SECONDS = 15 * 60

// messages to the agent only (contextual updates); the student doesn't hear them
const SYSTEM_NOTE = "[Information du système, l'élève ne l'entend pas]"


type AgentProps = {
  code: string, 
  setErrorReason: (reason: TokenFailureReason | null) => void, // not exact React usestate typing, but enough for agent.tsx
  setStage: (stage: "idle" | "preparation" | "exam" | "finished") => void,
  examContext: ExamContext
}

export default function Agent({setErrorReason, setStage, code, examContext}: AgentProps) {


  const {startSession, endSession, sendContextualUpdate} = useConversationControls()
  const {status} = useConversationStatus()

  const timeAlerts = [
    {
      atSecondsLeft: 10 * 60,
      onReach: () => sendContextualUpdate(`${SYSTEM_NOTE} Il reste environ 10 minutes d'examen. La phase 3 devrait être en cours.`)
    },
    {
      atSecondsLeft: 5 * 60,
      onReach: () => sendContextualUpdate(`${SYSTEM_NOTE} Il reste environ 5 minutes. Si ce n'est pas encore fait, passe aux questions sur l'œuvre entière (phase 4).`)
    },
    {
      atSecondsLeft: 60,
      onReach: () => sendContextualUpdate(`${SYSTEM_NOTE} Il reste environ 1 minute. Termine la question en cours, puis remercie l'élève et annonce la fin de l'examen.`)
    },
  ]

  async function start() {
    const tokenRes = await getToken(code)
    
    if (tokenRes.ok) {
      setStage("exam")
      setErrorReason(null)
      startSession({conversationToken: tokenRes.token,
      dynamicVariables: examContext})
    } else {
      setErrorReason(tokenRes.reason)
    }
    
  
  }
  
  if (status === "connected"){
    
    return (
      <>
        <p>You are now in the exam.</p>
        <Timer durationSeconds={EXAM_SECONDS} alerts={timeAlerts} onEnd={endSession}/>
        <button onClick={endSession}>End</button>
      </>
    )
  }
  else {
    return <button onClick={start}>
      Start 
    </button>
  }
} 