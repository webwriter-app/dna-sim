import {html, type PropertyValues} from "lit"
import {LitElementWw} from "@webwriter/lit"
import {customElement, state} from "lit/decorators.js"
import {type MsgFn} from "@lit/localize"
import {styleMap} from "lit/directives/style-map.js"

import {localizer} from "@webwriter/lit/localize"
import {sourceLocale, targetLocales} from "../../localization/generated/locale-codes"

import {widgetStyles} from "../components/dna-simulation.styles"
import {codonDrawerStyles} from "../components/codon-drawer.styles"
import {canvasOverlayStyles} from "../components/canvas-overlays.styles"
import {mutationMenuStyles} from "../components/mutation-menu.styles"
import {workspaceStyles} from "../components/workspace.styles"
import {strandStyles} from "../components/strand.styles"
import {translationStyles} from "../components/translation.styles"
import {mrnaStrandStyles} from "../components/mrna-strand.styles"
import {shoelaceLight} from "../components/shoelace-theme"
import {DnaCanvasAlert} from "../components/canvas-alert"
import {DnaCanvasInfoButton} from "../components/canvas-info-button"
import {DnaPhaseCompleteToast} from "../components/phase-complete-toast"
import {DnaSimulationNavbar} from "../components/simulation-navbar"
import {DnaCodonCard} from "../components/codon-card"
import SlIcon from "@shoelace-style/shoelace/dist/components/icon/icon.component.js"
import SlButton from "@shoelace-style/shoelace/dist/components/button/button.component.js"
import SlDialog from "@shoelace-style/shoelace/dist/components/dialog/dialog.component.js"
import SlPopup from "@shoelace-style/shoelace/dist/components/popup/popup.component.js"
import {WorkspaceController} from "../components/workspace-controller"
import {EnzymeController} from "../components/enzyme-controller"
import {CodonDrawerController} from "../components/codon-drawer-controller"
import {MutationEditsController} from "../components/mutation-edits-controller"
import {MutationMenuController} from "../components/mutation-menu-controller"
import {renderCanvasOverlays, renderPointerDragGhost, renderDiscardGhost} from "../components/canvas-overlays"
import {renderStrandContent} from "../components/strand-view"
import {FlowController} from "../components/flow-controller"
import {LessonController} from "../components/lesson-controller"
import {AlertsController} from "../components/alerts-controller"
import {LayoutController} from "../components/layout-controller"
import {SimulationView} from "../components/simulation-view"
import {localizedPhaseLabel} from "../components/localize-text"
import {phaseHintText} from "../components/phase-hint"
import {NavbarController} from "../components/navbar-controller"
import {
  TranscriptionController,
  type TranscriptionHost,
} from "../components/transcription-controller"
import {
  TranslationController,
  type TranslationHost,
} from "../components/translation-controller"
import {
  MoleculeDragController,
  type MoleculeDragHost,
} from "../components/molecule-drag-controller"
import {PhaseCompletionController} from "../components/phase-completion-controller"
import {MutationsController} from "../components/mutations-controller"
import {ResetController} from "../components/reset-controller"
import {
  moleculeById,
} from "../components/baukasten"
import {
  DEFAULT_MRNA_BATCH_VERIFY_MODE,
  DEFAULT_MRNA_INPUT_MODE,
  readMrnaBatchVerifyModeAttr,
  readMrnaInputModeAttr,
} from "../model/transcription"
import {lessonOptions} from "../components/drawer-options"
import {FASTA_MAX_BASES} from "../model/fasta"
import {PublishedSignals} from "../components/published-signals"
import {exportFastaFile, importFastaFile} from "../components/fasta-files"
import {LESSON_DATA_TYPE} from "../model/lesson-data"
import {
  PHASE_ENABLE_KEYS,
  DEFAULT_PHASE_SET_MODE,
  ALL_PHASES_ENABLED,
  readPhaseSetModeAttr,
  readPhaseEnableFlag,
  booleanFromAttribute,
  writePersistedBoolean,
  writePhaseEnableFlag,
  DEFAULT_DNA_SEQUENCE,
  normalizeAnimationSpeed,
  sanitizeDnaSequence,
  readShowInfoCards,
  readShowSequenceTab,
  readCrossPhaseMutations,
  readMarkCodons,
  readMarkStopCodons,
  readCanonicalPhaseOrder,
  readMutationGoalModeAttr,
  writeShowInfoCards,
  writeShowSequenceTab,
  writeCrossPhaseMutations,
  writeMarkCodons,
  writeMarkStopCodons,
  writeCanonicalPhaseOrder,
  type PhaseEnableFlags,
} from "../model/widget-options"

// The lesson (DNA sequence and target protein) is a JSON data block read through `jsonData`
// (`LessonController`); settings are attributes read by the getters below. The widget is split into
// controllers under `src/components/` (workspace, navbar, transcription, translation, enzymes, codon
// drawer, mutation menu and edits, reset); each reaches the widget through a host interface.

/**
 * Interactive DNA simulation of one gene for molecular-genetics lessons, in four phases. Replication,
 * Transcription and Translation: learners pick the right enzyme from a toolkit with distractors
 * (helicase, RNA polymerase, ribosome), watch the strand unzip, type the mRNA and add amino acids with a
 * codon wheel. Mutations: they substitute, insert and delete template bases and see the protein change,
 * optionally until it matches a target protein. Use one widget per gene or task. The lesson (template
 * strand and target protein) is one child `<script type="application/json" slot="data">`; every
 * setting is an attribute. Learner work is never saved to the document.
 *
 * @data {schemas/lesson.schema.json} - The lesson: the template strand and the target protein of the Mutations task.
 * @attr {boolean} hide-enable-replication - Switches `enablereplication` off: no Replication phase when `phasesetmode="custom"`.
 * @attr {boolean} hide-enable-transcription - Switches `enabletranscription` off: no Transcription phase when `phasesetmode="custom"`.
 * @attr {boolean} hide-enable-translation - Switches `enabletranslation` off: no Translation phase when `phasesetmode="custom"`.
 * @attr {boolean} hide-enable-mutations - Switches `enablemutations` off: no Mutations phase when `phasesetmode="custom"`.
 * @attr {boolean} hide-info-cards - Switches `showinfocards` off.
 * @attr {boolean} hide-sequence-tab - Switches `showsequencetab` off.
 * @attr {boolean} hide-cross-phase-mutations - Switches `crossphasemutations` off.
 * @attr {boolean} hide-mark-codons - Switches `markcodons` off.
 * @attr {boolean} hide-mark-stop-codons - Switches `markstopcodons` off.
 * @attr {boolean} hide-canonical-phase-order - Switches `canonicalphaseorder` off, its default. WebWriter writes it when an author turns the order off.
 * @attr {"true" | "false"} [allow-student-pan="true"] - Whether learners may pan and zoom the canvas; only the value `"false"` stops them. Authors can always pan and zoom.
 * @part canvas - The pan and zoom area that shows the strands.
 * @part navbar - The tab and phase bar above the canvas.
 * @cssprop --ww-text-color - Text colour of the widget.
 * @cssprop --ww-font-family - Font of the widget.
 * @cssprop --ww-theme-accent-1 - Colour of the active tab, focus rings and primary buttons.
 * @fires optionschange - Bubbles when the drawer settings or actions change, so the editor reads `options` and `actions` again.
 *
 * @summary Simulate DNA replication, transcription, and translation in phases, including animations.
 */
@customElement("webwriter-dna-simulation")
export class WebwriterDnaSimulation extends LitElementWw implements TranscriptionHost, TranslationHost, MoleculeDragHost {

  static override readonly dataType = LESSON_DATA_TYPE
  static styles = [
    shoelaceLight,
    widgetStyles,
    codonDrawerStyles,
    canvasOverlayStyles,
    mutationMenuStyles,
    workspaceStyles,
    strandStyles,
    translationStyles,
    mrnaStrandStyles,
  ]

  static scopedElements = {
    "dna-canvas-alert": DnaCanvasAlert,
    "dna-canvas-info-button": DnaCanvasInfoButton,
    "dna-phase-complete-toast": DnaPhaseCompleteToast,
    "dna-simulation-navbar": DnaSimulationNavbar,
    "dna-codon-card": DnaCodonCard,
    "sl-icon": SlIcon,
    "sl-button": SlButton,
    "sl-dialog": SlDialog,
    "sl-popup": SlPopup,
  }

  static optionGroups = {
    lesson: {label: (widget: {msg: MsgFn}) => widget.msg("Lesson")},
    phases: {label: (widget: {msg: MsgFn}) => widget.msg("Phases")},
    transcription: {label: (widget: {msg: MsgFn}) => widget.msg("Transcription")},
    mutations: {label: (widget: {msg: MsgFn}) => widget.msg("Mutations")},
    display: {label: (widget: {msg: MsgFn}) => widget.msg("Display")},
    advanced: {label: (widget: {msg: MsgFn}) => widget.msg("Advanced"), advanced: true},
  }

  static convertFrom = {".fasta": "importFasta", ".fa": "importFasta"}
  static convertTo = {".fasta": "exportFasta"}

  static signals = {
    /** The open phase: `Replication`, `Transcription`, `Translation` or `Mutations`. Not stored in the document. */
    phase: {shape: "string", label: "Phase"},
    /**
     * The template strand the phases show, 3′ → 5′: the authored one, a `sequence-from` source's, or a
     * learner's own (typed in the Sequence tab, or mutated while `crossphasemutations` is on). Not stored.
     */
    sequence: {shape: "string", label: "DNA sequence"},
    /** True once every visible phase is finished; always false while Mutations is shown in `sandbox` mode. Resets on reload. */
    complete: {shape: "boolean", label: "All phases complete"},
  }

  static effects = {
    /**
     * Reads a string signal, such as another simulation's `#id[sequence]`, and shows its A, C, G and T
     * letters (up to 2000) as the template strand instead of the authored one while it has any. Nothing
     * is written to the document.
     */
    "sequence-from": {
      label: "DNA sequence from",
      accepts: ["string"],
      connect(this: WebwriterDnaSimulation, source: {get(): unknown}, lifetime: AbortSignal) {
        this.published.source.set(source)
        lifetime.addEventListener("abort", () => this.published.source.set(null), {once: true})
      },
    },
  }

  // The editor reads an effect label as text and does not call a function, so the instance gives the label in its language.
  /** @internal */
  get effects() {
    return {"sequence-from": {...WebwriterDnaSimulation.effects["sequence-from"], label: this.msg("DNA sequence from")}}
  }

  get actions() {
    return {
      restoreLessonDefaults: {
        label: {_: this.msg("Restore default sequence and target")},
        group: "lesson",
        disabled: !this.lesson.canEdit,
        confirm: {_: this.msg("Restore the default DNA sequence and clear the protein target?")},
      },
    }
  }

  get options() {
    return lessonOptions(this.msg, this.phaseFlags, this.phaseSetMode, this.mrnaInputMode,
      this.mutationGoalMode === "target-protein", this.lesson.canEdit)
  }

  protected localize = localizer(this, {
    sourceLocale,
    targetLocales,
    load: (locale) => import(`../../localization/generated/${locale}.ts`),
    prefer: {pt: "pt-PT"},
    drawer: true,
  })
  msg: MsgFn = this.localize.msg

  workspace = new WorkspaceController(this, {
    getZoomLevel: () => this.zoomLevel,
    setZoomLevel: (z) => { this.zoomLevel = z },
    getLabel: () => this.msg("DNA simulation canvas"),
    getPanEnabled: () => this.allowStudentPan || this.editable,
    onViewportClick: (e) => this.mutationMenu.onViewportClick(e),
    onUserPanZoom: () => this.mutations.dismiss(),
  })

  navbar = new NavbarController(this)

  transcription = new TranscriptionController(this)

  translation = new TranslationController(this)

  mutations = new MutationsController(this)

  moleculeDrag = new MoleculeDragController(this)

  phaseCompletion = new PhaseCompletionController(this)

  resetFlow = new ResetController(this)

  enzymes = new EnzymeController(this)

  codonDrawer = new CodonDrawerController(this)

  mutationMenu = new MutationMenuController(this)

  mutationEdits = new MutationEditsController(this)

  view = new SimulationView(this)

  lesson = new LessonController(this)

  flow = new FlowController(this)

  alerts = new AlertsController(this)

  layout = new LayoutController(this)

  published = new PublishedSignals()
  /** The published signals `phase`, `sequence` and `complete`, stable for the life of the element. */
  get signals() { return this.published.signals }

  /** The open phase: `Replication`, `Transcription`, `Translation` or `Mutations`. Not saved; change it with `setPhase()`. */
  @state() accessor currentPhase = "Replication"
  /** The template strand shown now: the authored one, a linked one or a learner's edit. Not saved. */
  @state() accessor dnaSequence = DEFAULT_DNA_SEQUENCE
  @state() accessor zoomLevel = 100

  /**
   * Template strand of the lesson, 3′ → 5′, as stored in the data block (`dnaSequence`). Setting it in
   * the editor keeps only A, C, G and T and writes the block; `null` restores the default `TACGAAATT`.
   */
  get lessonDnaSequence(): string { return this.lesson.value.dnaSequence }
  set lessonDnaSequence(value: string | null) {
    this.lesson.write({dnaSequence: value === null ? DEFAULT_DNA_SEQUENCE : sanitizeDnaSequence(value)})
  }

  /**
   * Target protein of the lesson as stored in the data block (`mutationTargetProtein`): three-letter
   * amino-acid codes joined by `-`, such as `Met-Val`, or `""`. Setting it in the editor accepts any
   * separator and case; a value with an unknown code is ignored.
   */
  get lessonTargetProtein() { return this.lesson.value.mutationTargetProtein }
  set lessonTargetProtein(value: string | null) { this.mutationEdits.setTargetProtein(value) }

  /**
   * Speed factor of the replication, transcription and translation animations, from `0.5` to `2` in
   * steps of 0.1; other values are clamped and rounded.
   * @attr animationspeed
   * @default 1
   */
  get animationSpeed(): number { return normalizeAnimationSpeed(this.getAttribute("animationspeed")) }
  /**
   * Which phases learners see: `all` shows Replication, Transcription, Translation and Mutations;
   * `custom` leaves out those switched off with their `hide-enable-…` attribute.
   * @attr phasesetmode
   * @default "all"
   */
  get phaseSetMode(): "all" | "custom" { return readPhaseSetModeAttr(this) ?? DEFAULT_PHASE_SET_MODE }
  /**
   * How learners enter the mRNA in Transcription: `stepwise` checks each base as it is typed; `batch`
   * lets them type the whole sequence and checks it on Verify.
   * @attr mrna-input-mode
   * @default "stepwise"
   */
  get mrnaInputMode(): "stepwise" | "batch" { return readMrnaInputModeAttr(this) ?? DEFAULT_MRNA_INPUT_MODE }
  /**
   * How `batch` input is checked on Verify, once the whole mRNA is typed: `instant` flashes the first
   * wrong base; `sequential` animates base by base and stops there. A wrong entry clears the input.
   * @attr mrna-batch-verify-mode
   * @default "instant"
   */
  get mrnaBatchVerifyMode(): "instant" | "sequential" { return readMrnaBatchVerifyModeAttr(this) ?? DEFAULT_MRNA_BATCH_VERIFY_MODE }
  /**
   * Task of the Mutations phase: `sandbox` is free editing and never counts as finished;
   * `target-protein` shows the data block's `mutationTargetProtein` as the goal, and Verify passes when
   * the strand codes for exactly that chain.
   * @attr mutationgoalmode
   * @default "sandbox"
   */
  get mutationGoalMode(): "sandbox" | "target-protein" { return readMutationGoalModeAttr(this) ?? "sandbox" }
  /** The target protein of the lesson, as `lessonTargetProtein`. */
  get mutationTargetProtein() { return this.lesson.value.mutationTargetProtein }

  /**
   * An info button on the canvas that shows the next step, such as which codon to match. On by default;
   * `hide-info-cards` switches it off. Error alerts, completion messages and the goal still show.
   * @attr showinfocards
   * @default true
   */
  get showInfoCards(): boolean { return readShowInfoCards(this) }
  set showInfoCards(value: boolean) { this._setBooleanOption(writeShowInfoCards, value) }
  /**
   * The Sequence tab, where learners may type a template strand of their own (not saved). On by default;
   * `hide-sequence-tab` switches it off, so learners keep the authored strand.
   * @attr showsequencetab
   * @default true
   */
  get showSequenceTab(): boolean { return readShowSequenceTab(this) }
  set showSequenceTab(value: boolean) { this._setBooleanOption(writeShowSequenceTab, value) }
  /**
   * Mutations edits replace the strand in every phase and reset Transcription and Translation progress.
   * On by default; with `hide-cross-phase-mutations`, edits stay in the Mutations phase.
   * @attr crossphasemutations
   * @default true
   */
  get crossPhaseMutations(): boolean { return readCrossPhaseMutations(this) }
  set crossPhaseMutations(value: boolean) { this._setBooleanOption(writeCrossPhaseMutations, value) }
  /**
   * Dividers between the triplets in Translation and Mutations. On by default; `hide-mark-codons`
   * switches them off.
   * @attr markcodons
   * @default true
   */
  get markCodons(): boolean { return readMarkCodons(this) }
  set markCodons(value: boolean) { this._setBooleanOption(writeMarkCodons, value) }
  /**
   * Highlights stop codons (display only; translation stops at them either way). On by default;
   * `hide-mark-stop-codons` switches it off.
   * @attr markstopcodons
   * @default true
   */
  get markStopCodons(): boolean { return readMarkStopCodons(this) }
  set markStopCodons(value: boolean) { this._setBooleanOption(writeMarkStopCodons, value) }
  /**
   * When present, a later phase opens only after every earlier visible phase is finished (see the
   * notes); going back always works.
   * @attr canonicalphaseorder
   * @default false
   */
  get canonicalPhaseOrder(): boolean { return readCanonicalPhaseOrder(this) }
  set canonicalPhaseOrder(value: boolean) { this._setBooleanOption(writeCanonicalPhaseOrder, value) }
  /** Whether learners may pan and zoom the canvas, as the `allow-student-pan` attribute says. */
  get allowStudentPan(): boolean { return booleanFromAttribute(this.getAttribute("allow-student-pan")) }
  set allowStudentPan(value: boolean) {
    this._setBooleanOption((widget, on) => writePersistedBoolean(widget, "allow-student-pan", on), value)
  }

  /**
   * Shows the Replication phase when `phasesetmode="custom"`. On by default; `hide-enable-replication`
   * switches it off.
   * @attr enablereplication
   * @default true
   */
  get enableReplication(): boolean { return this._readPhaseFlag("enableReplication") }
  set enableReplication(value: boolean) { this._setPhaseFlag("enableReplication", value) }
  /**
   * Shows the Transcription phase when `phasesetmode="custom"`. On by default; `hide-enable-transcription`
   * switches it off.
   * @attr enabletranscription
   * @default true
   */
  get enableTranscription(): boolean { return this._readPhaseFlag("enableTranscription") }
  set enableTranscription(value: boolean) { this._setPhaseFlag("enableTranscription", value) }
  /**
   * Shows the Translation phase when `phasesetmode="custom"`. On by default; `hide-enable-translation`
   * switches it off.
   * @attr enabletranslation
   * @default true
   */
  get enableTranslation(): boolean { return this._readPhaseFlag("enableTranslation") }
  set enableTranslation(value: boolean) { this._setPhaseFlag("enableTranslation", value) }
  /**
   * Shows the Mutations phase when `phasesetmode="custom"`. On by default; `hide-enable-mutations`
   * switches it off.
   * @attr enablemutations
   * @default true
   */
  get enableMutations(): boolean { return this._readPhaseFlag("enableMutations") }
  set enableMutations(value: boolean) { this._setPhaseFlag("enableMutations", value) }

  /** Sequence the Mutations tab displays and edits. */
  get mutationsSequence(): string {
    return this.crossPhaseMutations ? this.dnaSequence : this.mutationEdits.workingCopy
  }

  get phaseFlags(): PhaseEnableFlags {
    return {
      enableReplication: this.enableReplication,
      enableTranscription: this.enableTranscription,
      enableTranslation: this.enableTranslation,
      enableMutations: this.enableMutations,
    }
  }

  private _animationSpeed = this.animationSpeed
  private _crossPhaseMutations = this.crossPhaseMutations
  private _settingsObserver = new MutationObserver(() => this._syncSettings())
  private _frames = new Set<number>()
  private _connection = 0

  connectedCallback() {
    super.connectedCallback()
    this.currentPhase = this.view.visiblePhases[0]
    this.navbar.activeTab = "phasen"
    this.lesson.sync(true)
    this.afterRender(() => this.workspace.resetView(this.flow.defaultZoomForPhase(this.currentPhase)))
    this._settingsObserver.observe(this, {attributes: true})
    this._syncSettings()
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this._connection++
    this._settingsObserver.disconnect()
    this.flow.resetAnimation()
    this.mutations.dismiss()
    this._cancelFrames()
  }

  /** @internal */
  nextFrame(callback: () => void) {
    if (!this.isConnected) return
    const frame = requestAnimationFrame(() => {
      this._frames.delete(frame)
      if (this.isConnected) callback()
    })
    this._frames.add(frame)
  }

  private _cancelFrames() {
    for (const frame of this._frames) cancelAnimationFrame(frame)
    this._frames.clear()
  }

  /** @internal */
  afterRender(callback: () => void) {
    const connection = this._connection
    void this.updateComplete.then(() => {
      if (this.isConnected && connection === this._connection) callback()
    })
  }

  protected override dataPending() {
    this.lesson.sync(true)
    this.refreshDrawer()
  }

  protected override dataError() {
    this.refreshDrawer()
  }

  private _syncSettings() {
    this.lesson.sync()
    const speed = this.animationSpeed
    if (speed !== this._animationSpeed) {
      this._animationSpeed = speed
      this.layout.setSpeed(speed)
      if (this.flow.timerRunning) this.flow.startTimer()
    }
    const crossPhase = this.crossPhaseMutations
    if (crossPhase !== this._crossPhaseMutations) {
      if (crossPhase) this.mutationEdits.applyLessonSequenceEdit(this.mutationEdits.workingCopy)
      else this.mutationEdits.workingCopy = this.dnaSequence
      this._crossPhaseMutations = crossPhase
    }
    if (!this.showInfoCards) this.alerts.hintOpen = false
    this.flow.ensureCurrentPhaseEnabled()
    this.requestUpdate()
    this.refreshDrawer()
  }

  /** Tell the editor to read `options` and `actions` again. */
  refreshDrawer() {
    if (this.isConnected) this.dispatchEvent(new Event("optionschange", {bubbles: true}))
  }

  private _setBooleanOption(write: (widget: Element, value: boolean) => void, value: boolean) {
    if (this.editable && typeof value === "boolean") write(this, value)
  }

  private _readPhaseFlag(key: (typeof PHASE_ENABLE_KEYS)[number]) {
    return readPhaseEnableFlag(this, key) ?? ALL_PHASES_ENABLED[key]
  }

  private _setPhaseFlag(key: (typeof PHASE_ENABLE_KEYS)[number], value: boolean) {
    if (!this.editable || typeof value !== "boolean") return
    if (!value && !PHASE_ENABLE_KEYS.some(other => other !== key && this._readPhaseFlag(other))) return
    writePhaseEnableFlag(this, key, value)
  }

  protected willUpdate() {
    this.transcription.syncModes()
    const linked = this.published.source.get()?.get()
    const next = typeof linked === "string" ? sanitizeDnaSequence(linked).slice(0, FASTA_MAX_BASES) : null
    if ((next || null) !== this.lesson.linkedSequence) {
      this.lesson.linkedSequence = next || null
      this.lesson.sync()
    }
  }

  protected updated(changed: PropertyValues<this>) {
    super.updated(changed)
    if (changed.has("editable")) this.refreshDrawer()
    this.published.update(this)
    this.alerts.syncHintExpansion()
    this.navbar.syncView(this.renderRoot)
    const codonCard = this.renderRoot.querySelector("dna-codon-card")
    if (codonCard instanceof DnaCodonCard) {
      codonCard.tab = this.currentPhase === "Mutations" ? "list" : this.codonDrawer.tab
      codonCard.allowDrag = this.currentPhase === "Translation"
      codonCard.pickable = this.view.mutationTeacherEditing
      codonCard.requestUpdate()
    }

    this.layout.update()
    this.enzymes.maybeStartPolymeraseExit()
    this.mutationMenu.reposition()
  }

  /** Restore the default strand `TACGAAATT` and clear the target protein (editor action). */
  restoreLessonDefaults() {
    this.lesson.restoreDefaults()
  }

  /** Read a FASTA file (first record, 3 to 2000 bases) and return a function that makes it the template strand; throws with a message for an unusable file. */
  importFasta(file: File) {
    return importFastaFile(this, file)
  }

  /** The authored template strand as `dna-template-strand.fasta`, or `null` while there is none. */
  exportFasta() {
    return exportFastaFile(this)
  }

  /** Open a visible phase (`Replication`, `Transcription`, `Translation`, `Mutations`); ignored while `canonicalphaseorder` locks it. */
  setPhase(phase: string) {
    this.flow.setPhase(phase)
  }

  /** Use another template strand: in the editor it is written to the lesson, for learners it is shown only. */
  setDnaSequence(value: string) {
    this.flow.setDnaSequence(value)
  }

  /** @internal */
  startMoleculeDrag(nativeEvent: DragEvent, moleculeId: string) {
    const molecule = moleculeById(this.msg, moleculeId)
    if (molecule) this.moleculeDrag.onDragStart(nativeEvent, molecule)
  }

  /** Replace the DNA template base at `index` (Mutations phase). */
  substituteBase(index: number, base: string) {
    this.mutationEdits.substituteBase(index, base)
  }

  /** Insert a DNA template base before `index`. */
  insertBase(index: number, base: string) {
    this.mutationEdits.insertBase(index, base)
  }

  /** Delete the DNA template base at `index`. */
  deleteBase(index: number) {
    this.mutationEdits.deleteBase(index)
  }

  // ── Host interfaces of the controllers ────────────────────────────────────

  /** @internal */
  showErrorAlert(message: string, onDismiss?: () => void) {
    this.alerts.showError(message, onDismiss)
  }

  /** @internal */
  setErrorAlertDismiss(onDismiss: () => void) {
    this.alerts.setErrorDismiss(onDismiss)
  }

  /** @internal */
  showWrongAminoAcidAlert() {
    this.showErrorAlert(
      this.msg("That amino acid does not match the current codon. Check the codon wheel and try again."),
    )
  }

  /** Wait for render, then ask the navbar to focus its mRNA field. @internal */
  focusMrnaInput() {
    this.afterRender(() => {
      const navbar = this.renderRoot.querySelector("dna-simulation-navbar")
      if (navbar instanceof DnaSimulationNavbar) navbar.focusMrnaInput()
    })
  }

  /** @internal */
  playSlotSnapFade() {
    this.moleculeDrag.playSlotSnapFade()
  }

  /** @internal */
  onTranscriptionCompleteReady() {
    this.enzymes.maybeStartPolymeraseExit()
  }

  /** @internal */
  focusActiveCodon() {
    this.afterRender(() => this.codonDrawer.centerOnActiveCodon())
  }

  /** @internal */
  onStopCodonReached() {
    this.translation.releaseTrnasAtStop()
  }

  /** @internal */
  onRibosomeFillComplete() {
    this.translation.beginRibosomeSplit()
  }

  /** @internal */
  focusPolypeptide() {
    this.afterRender(() => this.codonDrawer.centerOnPolypeptide())
  }

  /** @internal */
  onTranslationComplete() {
    this.flow.onTranslationComplete()
  }

  /** @internal */
  scaleAnimMs(ms: number): number {
    return this.flow.scaleAnimMs(ms)
  }

  /** @internal */
  stopTimer() {
    this.flow.stopTimer()
  }

  /** @internal */
  phaseHintText(): string | null {
    return phaseHintText(this.msg, {
      currentPhase: this.currentPhase,
      dnaSequenceLength: this.dnaSequence.length,
      replicationEnabled: this.view.animationEnabled,
      snappedHelicase: this.enzymes.snappedHelicase,
      transcriptionEnabled: this.view.transcriptionEnabled,
      transcription: this.transcription,
      translation: this.translation,
      mutationShowGoal: this.view.mutationShowGoal,
      mutationTargetChain: this.view.mutationTargetChain,
      teacherEditing: this.view.teacherEditing,
    })
  }

  // ── Main render ───────────────────────────────────────────────────────────

  render() {
    return html`
      <div class="print-caption">
        ${localizedPhaseLabel(this.msg, this.currentPhase)} · ${this.msg("Template strand (3′ → 5′)")} <code>${this.dnaSequence}</code>
      </div>
      <div class="sim-shell" style=${styleMap(this.layout.style)}>
        <dna-simulation-navbar
          part="navbar"
          contenteditable="false"
          .showSequenceTab=${this.view.sequenceTabVisible}
          .phases=${this.view.visiblePhases}
          .lockedPhases=${this.view.lockedPhases}
          @dna-navbar-action=${this.navbar.onAction}>
        </dna-simulation-navbar>

        <div class="canvas-row" contenteditable="false">
          <div class="canvas-area" part="canvas">
            ${this.workspace.render(renderStrandContent(this))}
            <div class="canvas-overlays">
              ${renderCanvasOverlays(this)}
              ${renderPointerDragGhost(this)}
              ${renderDiscardGhost(this)}
              ${this.view.showCodonReference ? this.codonDrawer.renderToggle() : null}
            </div>
          </div>
          ${this.codonDrawer.renderDrawer()}
        </div>
      </div>

      <sl-dialog
        class="reset-confirm-dialog"
        label=${this.resetFlow.confirmLabel}
        no-header
        .open=${this.resetFlow.confirmOpen}
        @sl-after-hide=${() => this.resetFlow.closeConfirm()}>
        ${this.resetFlow.confirmMessage}
        <sl-button slot="footer" variant="default" size="small" @click=${() => this.resetFlow.closeConfirm()}>
          ${this.msg("Cancel")}
        </sl-button>
        <sl-button slot="footer" variant="danger" size="small" @click=${() => this.resetFlow.confirm()}>
          ${this.resetFlow.confirmActionLabel}
        </sl-button>
      </sl-dialog>
    `
  }

}
