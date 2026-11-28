import {useState} from "react"

import Display from "./Display.tsx"
import Agent from "./Agent.tsx"

import type {Excerpt, LiteratureWork} from "../literature/types.ts"
import {lavare} from "../literature/lavare.ts"
import {normalizeWork, getRandomExcerpt, buildExamContext} from "../literature/literatureHelpers.ts"

import type { TokenFailureReason} from "../api/getToken.ts"
import Timer from "./Timer.tsx"

type ExamProps = {
  code: string;
  setErrorReason: (reason: TokenFailureReason | null) => void;
}

type ExamStage = "idle" | "preparation" | "exam" | "finished"

export default function Exam({code, setErrorReason}: ExamProps) {

  const [stage, setStage] = useState<ExamStage>("idle")
  const [excerpt, setExcerpt] = useState<Excerpt | null>(null)
  const [currentWork] = useState<LiteratureWork>(() => normalizeWork(lavare)) //later choosable work, but now lavare
  const PREPARATION_SECONDS = 15 * 60
 

  function startPreparation(): void {
    setExcerpt(getRandomExcerpt(currentWork))
    setStage("preparation")
  }

  return (
    <>
      {stage === "idle" && <button onClick={startPreparation}>Start preparation</button>}
      {excerpt && (
        <>
          {stage === "preparation" && <Timer durationSeconds={PREPARATION_SECONDS} onEnd={() => setStage("exam")}/>}
          {(stage === "preparation" || stage === "exam") && (
            <>
              <Agent code={code} setErrorReason={setErrorReason} setStage={setStage} examContext={buildExamContext(currentWork, excerpt)}/>
              <Display excerptText={excerpt.text}/>
            </>
            )}
        </>
      )}
      {stage === "finished" && <p>Exam finished</p>}
    </>
  )
}
