# matura_oralexam_simulation
This tool provides the possibility of simulating the Matura Oral Exam in French. 

Tool description: 

A simulator of the matura oral examination in French for people with German as first language. Exam sequence and evaluation are in accordance with the guidelines for the Swiss Matura Exam with German as first language (Richtlinien für die schweizerische Maturitätsprüfung - Erstsprache Deutsch, RFSM). It follows the exam sequence as defined for the "standard" level. The exam centers around a randomly chosen excerpt from a chosen literature work. The student gets preparation time to look at the excerpt, and then is asked questions about it. ElevenLabs voice agent takes on the role of the examiner. At the end of the exam, a performance evaluation is provided which is based on the Swiss Matura exam guidelines.  

Features: Must have

- Live Call interaction with agent, with automatic turn taking -> working microphone connection, audio processing and audio output is needed -> WORKS ✓
- Excerpt is randomly chosen and displayed -> Excerpts need to be stored  WORKS ✓
- Evaluation based on RFSM -> transcript needs to be processed by AI agent. This enables evaluation on many aspects but not fluency, which would need a different approach.
- context file for accurate questions about the work WORKS ✓
- Built in timer and prompting phase transitions WORKS ✓

Features: Maybe

more likely:
- Self insert Excerpt and literature work context -> very good idea, probably I'll implement. Else not realistic that I supply all the context files for different literature works.
- Assuring consistency through descriptions for different grade levels -> good idea, will probably be part of grading rubric
- "hold to think" button 
- Include advanced level sequence ("erweitertes Niveau" )

less likely:

- Fluency evaluation: would need evaluation of voice, not only transcript (approaches: sending audio to different model, timing-based calculations) -> probably not, out of scope
- Showing language errors during interaction -> in a later stage, not really that useful
- Highlighting and notes on excerpt in preparation phase -> the excerpt is actually not really the focus in the exam, it's more about connection to the work, high-level ideas etc. So maybe leave out. 


Features: cut

- Accounts -> although would be useful if inserting own context is possible...
- Progress tracking
- Optional Questions about other works or other topics chosen by the examiner (not implemented from 2.4.2.2)
- Multiple languages
- Pronunciation evaluation

ElevenLabs agent: 

The agent works through a audio input -> transcription -> processing -> reponse as text -> text read out pipeline. Thus the students input is always transcribed into text before the agent sees it. Certain aspects such as intonation, pronunciation etc. cannot be processed by the agent. 

Exam flow:

(RFSM reference: section 2.4.2.2)


- preparation (15 minutes in total): 
Student is shown excerpt and gets to prepare.
- Phases 1-4 (15 minutes in total)
Phase 1: student is asked to read aloud a few lines from the excerpt 
Phase 2: student is asked to summarize the core ideas
Phase 3: student is asked to elaborate on connection between the excerpt and the text as a whole, and additionally the literary current 
Phase 4: student answers questions about content-related and historical aspects of the text

# note: compare with prompt, mention additional nuances/changes

Evaluation:

(RFSM reference: section 2.4.3.2)
In this section of the RFSM, evaluation criteria are grouped under: "linguistic expression" ("sprachlicher Ausdruck"), which I will call "language skills"; knowledge about the literary work; and ability to react to unexpected input. For obtaining the final grade, a partial grade is obtained for each criterion group, which are combined in a weighted mean. In the following, each criterion group and its grading approach will be discussed.


- Language skills:
This group consists of several subskills, which are:

Accuracy in regard to word formation and sentence structure ("Korrektheit bezüglich Formenbildung und Satzbau"); 
Variety and appropriateness of vocabulary ("Differenziertheit und Angemessenheit des Wortschatzes"); 
Elaborateness  of the linguistic structures used ("Elaboriertheit der verwendeten sprachlichen Strukturen"); 
Fluency ("Sprachfluss"); 
(additionally, pronunciation is mentioned, however this will be left out since it cannot be graded under our current format)

For grading the linguistic skills, I have decided to take an analytic approach - i.e. the LLM chooses a separate grade for each subskill, and then a weighted mean is calculated from these grades. This is similar to how the final grade is calculated. This approach works because you typically get enough evidence for each subskill, with all of them being fairly assessable independently. 

For choosing a grade for each subskill, descriptors corresponding to grades 2-6 are provided, with half steps for grades 4-6. These have been adapted from the « CECR – Volume complémentaire (© Conseil de l'Europe, 2021) » (from now on referred to as VC). Since CEFR uses reference levels, the following mapping from levels to swiss grade format has been used:

|-----|-----|
| 6   | C1-2| 
| 5.5 | B2+ | 
| 5   | B2  | 
| 4.5 | B1+ | 
| 4   | B1  | 
| 3   | A2  |
| 2   | A1  | 


For the language skills section, the subskills map to CEFR graded scales in the following way:

Accuracy in regard to word formation and sentence structure - "Correction grammaticale", VC 5.1, p. 138.
Elaborateness of linguistic structures used - "Etendue linguistique générale", VC 5.1. p 136-137
Variety of vocabulary - « Étendue du vocabulaire », VC 5.1 p. 137 ; VC 5.1 « Maîtrise du vocabulaire », p. 138–139 ;



- Knowledge of chosen literature work:
Plot, Characters, Themes and Motives, historical background, stylistic features





- Ability to understand the impulses and questions from the examiner and to react to unexpected prompts

Output: Each of the three criterions graded 1-6, half steps. A short explanation text for each outcome, using excerpts from the trannscript as evicence. Summary grade 1-6, rounded to nearest 0.5. >= 4 -> pass. Weighting (not based on RFSM): Language skills: 40%; Knowledge of chosen literature work: 40%; Ability to understand impulses and questions: 20%;

Privacy: Hume stores audio when data retention is on 





Notes:

- Author background: 
In context files, there is no separate field for more in-depth information about the author. The RFSM mentions the author only in the Programm ("Fähigkeit, Beziehungen zum Autor/zur Autorin und seiner/ihrer Zeit herzustellen", 2.4.4.1), not in theoral exam phases (2.4.2.2) or the oral grading criteria (2.4.3.2). Links to the author are therefore covered within `historicalBackground` and, where useful, in individual questions.

- Excerpt questions:
From the description of the phases of the oral exam (2.4.2.2), it's not clear whether the student should be asked questions which are specific to the *excerpt*. Phase 3 only describes "making connections between excerpt and the whole work, and the literary current" and does not mention questions explicity, unlike phase 4. However, it makes sense to ask excerpt-specific questions, since the student gets 15 minutes of preparation time to read the excerpt. Answering question about it would has more educational value than solely summarizing and situating it within the plot of the work. Thus, I have decided to include excerpt-level questions which will be asked during phase 3, interpreting "making connections between excerpt, whole work and literary current" as also answering excerpt-specific questions.

