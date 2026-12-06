import {
  useConversationControls,
  useConversationStatus,
  
} from "@elevenlabs/react"

import type {TokenFailureReason} from "../api/getToken"
import getToken from "../api/getToken"
import type {ExamContext} from "../literature/types.ts"
import Timer from "./Timer.tsx"
import TextChat from "./TextChat.tsx"

const EXAM_SECONDS = 15 * 60


type AgentProps = {
  code: string, 
  setErrorReason: (reason: TokenFailureReason | null) => void, // not exact React usestate typing, but enough for agent.tsx
  setStage: (stage: "idle" | "preparation" | "exam" | "finished") => void,
  examContext: ExamContext
}

export default function Agent({setErrorReason, setStage, code, examContext}: AgentProps) {


  const {startSession, endSession, sendContextualUpdate} = useConversationControls()
  const {status} = useConversationStatus()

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
    onReach: () => sendContextualUpdate(text),
  }))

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
    return (<>
        <button onClick={start}>
          Start 
        </button>
        <TextChat/>
    </>)
  }
} 