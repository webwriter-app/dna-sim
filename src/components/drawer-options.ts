import type {MsgFn} from "@lit/localize"
import type {OptionDeclaration, Options, SelectOptionDeclaration} from "@webwriter/lit"

import {localizedPhaseEnableDescription, localizedPhaseEnableLabel} from "./localize-text"
import {
  ANIMATION_SPEED_STEP,
  MAX_ANIMATION_SPEED,
  MIN_ANIMATION_SPEED,
  PHASE_ENABLE_KEYS,
  lockedPhaseEnableKey,
  type PhaseEnableFlags,
  type PhaseSetMode,
} from "../model/widget-options"
import type {MrnaInputMode} from "../model/transcription"

export function lessonOptions(
  msg: MsgFn,
  flags: PhaseEnableFlags,
  phaseMode: PhaseSetMode,
  mrnaMode: MrnaInputMode,
  showProteinGoal: boolean,
  canEditLesson: boolean,
) {
  const label = (text: string) => ({_: text})
  const field = (text: string) => ({label: label(text)})
  const boolean = (text: string, description?: string): OptionDeclaration => ({
    ...field(text), type: "checkbox", attribute: false,
    description: description ? label(description) : undefined,
  })
  const select = (
    text: string,
    attribute: string,
    choices: [string, string][],
    description?: string,
  ): SelectOptionDeclaration => ({
    ...field(text), type: "select", attribute,
    description: description ? label(description) : undefined,
    options: choices.map(([value, text]) => ({value, label: label(text)})),
  })
  const locked = lockedPhaseEnableKey(flags)
  return {
    lesson: {
      label: msg("Lesson"),
      controls: {
        lessonDnaSequence: {
          ...field(msg("DNA sequence")), type: "text", attribute: false,
          disabled: !canEditLesson,
        },
        restoreLessonDefaults: {
          type: "button",
          label: {_: msg("Restore default sequence and target")},
          disabled: !canEditLesson,
          confirm: {_: msg("Restore the default DNA sequence and clear the protein target?")},
        },
      },
    },
    phases: {
      label: msg("Phases"),
      controls: {
        phaseSetMode: select(msg("Visible phases"), "phasesetmode",
          [["all", msg("All phases")], ["custom", msg("Choose phases")]],
          msg("Which processes students see. Choose phases reveals the individual toggles.")),
        ...Object.fromEntries(PHASE_ENABLE_KEYS.map(key => [key, {
          ...boolean(localizedPhaseEnableLabel(msg, key), localizedPhaseEnableDescription(msg, key)),
          hidden: phaseMode !== "custom", disabled: locked === key,
        }])),
        canonicalPhaseOrder: boolean(msg("Finish phases in order"),
          msg("Forward only after the previous visible phase is complete. Going back is always allowed.")),
      },
    },
    transcription: {
      label: msg("Transcription"),
      controls: {
        mrnaInputMode: select(msg("mRNA input"), "mrna-input-mode",
          [["stepwise", msg("Base by base")], ["batch", msg("Whole sequence")]],
          msg("Base by base checks each base immediately. Whole sequence waits until Verify.")),
        mrnaBatchVerifyMode: {
          ...select(msg("Sequence check"), "mrna-batch-verify-mode",
            [["instant", msg("Instant")], ["sequential", msg("With animation")]],
            msg("Instant: the correct prefix stays, the first wrong base flashes. With animation: base by base.")),
          hidden: mrnaMode !== "batch",
        },
      },
    },
    mutations: {
      label: msg("Mutations"),
      controls: {
        mutationGoalMode: select(msg("Task"), "mutationgoalmode",
          [["sandbox", msg("Free mutation")], ["target-protein", msg("Protein goal")]]),
        lessonTargetProtein: {
          ...field(msg("Target protein")), type: "text", attribute: false,
          hidden: !showProteinGoal, disabled: !canEditLesson,
          placeholder: label("Met-Leu-Phe"),
        },
        crossPhaseMutations: boolean(msg("Mutations apply to all phases"),
          msg("On: DNA edits also apply to replication, transcription, and translation. Off: Mutations tab only.")),
      },
    },
    display: {
      label: msg("Display"),
      controls: {
        showInfoCards: boolean(msg("Hints"), msg("Short info cards on the canvas.")),
        showSequenceTab: boolean(msg("Sequence tab for students"),
          msg("Students see the Sequence tab. Teachers always see it.")),
        allowStudentPan: boolean(msg("Allow students to pan and zoom")),
        animationSpeed: {
          ...field(msg("Animation speed")), type: "number", attribute: "animationspeed",
          min: MIN_ANIMATION_SPEED, max: MAX_ANIMATION_SPEED, step: ANIMATION_SPEED_STEP,
          description: label(msg("Speed of replication, transcription, and translation (0.5–2×).")),
        },
      },
    },
    advanced: {
      label: msg("Advanced"),
      open: false,
      controls: {
        markCodons: boolean(msg("Codon dividers"),
          msg("Lines between triplets in Mutations and Translation. Leftover bases are not grouped.")),
        markStopCodons: boolean(msg("Highlight stop codons"),
          msg("Display only. Translation still stops when this is off.")),
      },
    },
  } satisfies Options
}
