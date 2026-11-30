<!-- webwriter:metadata:start -->
# DNA Simulation (`@webwriter/dna-sim@2.1.2`)
[License: MIT](LICENSE) · Version 2.1.2 · `npm install @webwriter/dna-sim`

Explore DNA structure and genetics through interactive simulations.
<!-- webwriter:metadata:end -->

<!-- webwriter:manual:start -->
## Example

A task without Replication that learners solve with one substitution (`CTT` → `CAT` turns Glu into Val):

```html
<webwriter-dna-simulation phasesetmode="custom" hide-enable-replication mutationgoalmode="target-protein" hide-sequence-tab hide-cross-phase-mutations canonicalphaseorder>
  <script type="application/json" slot="data">{"format":"webwriter-dna-simulation","version":1,"dnaSequence":"TACCTTATT","mutationTargetProtein":"Met-Val"}</script>
</webwriter-dna-simulation>
```

## Settings

- Switches that are on by default are turned off with their `hide-…` attribute, such as `hide-sequence-tab`; there are no `no-…` attributes. A `hide-…` attribute acts whenever it is present, whatever its value (`hide-sequence-tab="false"` still hides the tab), so write it bare or leave it out. `allow-student-pan` is the exception: write `allow-student-pan="false"`.
- The widget opens on the first visible phase. With `phasesetmode="custom"` and every phase switched off, it shows Replication.
- A phase is finished when the helicase has unzipped the whole strand (Replication), the whole mRNA is correct (Transcription), the ribosome reaches the first stop or the last full triplet (Translation), or Verify finds the target protein (Mutations). `canonicalphaseorder` and the `complete` signal go by this. A locked phase button is disabled, with the tooltip "Complete the previous phase first".
- Without `hide-cross-phase-mutations`, Mutations edits carry over to Transcription and Translation and reset their progress: under `canonicalphaseorder`, Mutations locks again once learners leave it, and `complete` stays false until they redo both phases. For a Mutations task after Transcription and Translation, add `hide-cross-phase-mutations`.
- For a fixed task, add `hide-sequence-tab`; otherwise learners can type a strand of their own.

## Text around the widget

- In a `target-protein` task, visible text may name the goal, which the widget shows anyway, but never the solving edit: no base, triplet or codon change that reaches it. Put a worked solution only where learners open it themselves, such as a closed `<details>`.
- Codons are the mRNA triplets (AUG …); the strand in the data block is the template, whose triplets are their complements (TAC …).

## Limitations

- Learner progress, typed strands and mutations are not saved and reset on reload; the document holds only the lesson and the settings.
- One reading frame from the first base; there are no promoters, introns or splicing.
- Older documents may store the lesson in `dna-sequence` and `mutation-target-protein` attributes, read only while there is no valid data block, and may switch settings off with values such as `showinfocards="false"`. Both are still read; write the data block and the `hide-…` attributes instead.

## Using the widget

- Keyboard: Tab reaches the toolkit, the canvas, the bases (Mutations) and the codon reference. On the canvas, arrow keys pan (Shift for larger steps), plus and minus zoom, and 0 or Home recentre. Enter or Space on a toolkit chip places the molecule; on an amino acid, it places it on the ribosome (Translation) or adds it to the goal (Mutations). Delete removes a placed enzyme.
- Files (authors, in the editor; learners cannot import): a FASTA file (`.fasta`, `.fa`) imports as the template strand (first record, 3 to 2000 bases; RNA is read as DNA). Export writes the authored strand as FASTA. The target protein and the settings stay unchanged.
- Print: the controls are hidden, and a caption names the phase and the template strand. Base colours do not follow the theme, because they carry meaning.
<!-- webwriter:manual:end -->

<!-- webwriter:reference:start -->
## Usage
Each widget is a custom element with a script. From a CDN:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@webwriter/dna-sim/dist/widgets/webwriter-dna-simulation.js"></script>
<webwriter-dna-simulation></webwriter-dna-simulation>
```

With a bundler, run `npm install @webwriter/dna-sim` and import `@webwriter/dna-sim/widgets/webwriter-dna-simulation.js`.

## `WebwriterDnaSimulation` (`<webwriter-dna-simulation>`)

Interactive DNA simulation of one gene for molecular-genetics lessons, in four phases. Replication,
Transcription and Translation: learners pick the right enzyme from a toolkit with distractors
(helicase, RNA polymerase, ribosome), watch the strand unzip, type the mRNA and add amino acids with a
codon wheel. Mutations: they substitute, insert and delete template bases and see the protein change,
optionally until it matches a target protein. Use one widget per gene or task. The lesson (template
strand and target protein) is one child `<script type="application/json" slot="data">`; every
setting is an attribute. Learner work is never saved to the document.

| Name (Attribute Name) | Type | Description | Default |
| :-- | :-- | :-- | :-- |
| `animationspeed` | `number` | Speed factor of the replication, transcription and translation animations, from `0.5` to `2` in steps of 0.1; other values are clamped and rounded. | `1` |
| `phasesetmode` | `"all" \| "custom"` | Which phases learners see: `all` shows Replication, Transcription, Translation and Mutations; `custom` leaves out those switched off with their `hide-enable-…` attribute. | `"all"` |
| `mrnaInputMode` (`mrna-input-mode`) | `"stepwise" \| "batch"` | How learners enter the mRNA in Transcription: `stepwise` checks each base as it is typed; `batch` lets them type the whole sequence and checks it on Verify. | `"stepwise"` |
| `mrnaBatchVerifyMode` (`mrna-batch-verify-mode`) | `"instant" \| "sequential"` | How `batch` input is checked on Verify, once the whole mRNA is typed: `instant` flashes the first wrong base; `sequential` animates base by base and stops there. A wrong entry clears the input. | `"instant"` |
| `mutationgoalmode` | `"sandbox" \| "target-protein"` | Task of the Mutations phase: `sandbox` is free editing and never counts as finished; `target-protein` shows the data block's `mutationTargetProtein` as the goal, and Verify passes when the strand codes for exactly that chain. | `"sandbox"` |
| `showinfocards` | `boolean` | An info button on the canvas that shows the next step, such as which codon to match. On by default; `hide-info-cards` switches it off. Error alerts, completion messages and the goal still show. | `true` |
| `showsequencetab` | `boolean` | The Sequence tab, where learners may type a template strand of their own (not saved). On by default; `hide-sequence-tab` switches it off, so learners keep the authored strand. | `true` |
| `crossphasemutations` | `boolean` | Mutations edits replace the strand in every phase and reset Transcription and Translation progress. On by default; with `hide-cross-phase-mutations`, edits stay in the Mutations phase. | `true` |
| `markcodons` | `boolean` | Dividers between the triplets in Translation and Mutations. On by default; `hide-mark-codons` switches them off. | `true` |
| `markstopcodons` | `boolean` | Highlights stop codons (display only; translation stops at them either way). On by default; `hide-mark-stop-codons` switches it off. | `true` |
| `canonicalphaseorder` | `boolean` | When present, a later phase opens only after every earlier visible phase is finished (see the notes); going back always works. | `false` |
| `enablereplication` | `boolean` | Shows the Replication phase when `phasesetmode="custom"`. On by default; `hide-enable-replication` switches it off. | `true` |
| `enabletranscription` | `boolean` | Shows the Transcription phase when `phasesetmode="custom"`. On by default; `hide-enable-transcription` switches it off. | `true` |
| `enabletranslation` | `boolean` | Shows the Translation phase when `phasesetmode="custom"`. On by default; `hide-enable-translation` switches it off. | `true` |
| `enablemutations` | `boolean` | Shows the Mutations phase when `phasesetmode="custom"`. On by default; `hide-enable-mutations` switches it off. | `true` |
| `hide-enable-replication` | `boolean` | Switches `enablereplication` off: no Replication phase when `phasesetmode="custom"`. | - |
| `hide-enable-transcription` | `boolean` | Switches `enabletranscription` off: no Transcription phase when `phasesetmode="custom"`. | - |
| `hide-enable-translation` | `boolean` | Switches `enabletranslation` off: no Translation phase when `phasesetmode="custom"`. | - |
| `hide-enable-mutations` | `boolean` | Switches `enablemutations` off: no Mutations phase when `phasesetmode="custom"`. | - |
| `hide-info-cards` | `boolean` | Switches `showinfocards` off. | - |
| `hide-sequence-tab` | `boolean` | Switches `showsequencetab` off. | - |
| `hide-cross-phase-mutations` | `boolean` | Switches `crossphasemutations` off. | - |
| `hide-mark-codons` | `boolean` | Switches `markcodons` off. | - |
| `hide-mark-stop-codons` | `boolean` | Switches `markstopcodons` off. | - |
| `hide-canonical-phase-order` | `boolean` | Switches `canonicalphaseorder` off, its default. WebWriter writes it when an author turns the order off. | - |
| `allow-student-pan` | `"true" \| "false"` | Whether learners may pan and zoom the canvas; only the value `"false"` stops them. Authors can always pan and zoom. | `"true"` |
| `sequence-from` | `#id[signal]` | Reads a string signal, such as another simulation's `#id[sequence]`, and shows its A, C, G and T letters (up to 2000) as the template strand instead of the authored one while it has any. Nothing is written to the document. Reads a signal of shape string. | - |

**Data block:** The lesson: the template strand and the target protein of the Mutations task.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/dna-sim@2/schemas/lesson.schema.json",
  "title": "DNA simulation lesson",
  "description": "The lesson of a <webwriter-dna-simulation>: the template strand and the target protein of the Mutations task. Write all four keys. A block with only some of them, another format or another version is kept but ignored: the widget shows the default strand TACGAAATT (or the legacy dna-sequence and mutation-target-protein attributes) and does not write the block. An object with none of the four keys counts as no lesson yet, and the first edit writes all four. Unknown keys are kept.",
  "type": "object",
  "properties": {
    "format": {
      "description": "Marks the block as a DNA simulation lesson.",
      "const": "webwriter-dna-simulation"
    },
    "version": {
      "description": "Version of the format; 1 is the only one.",
      "const": 1
    },
    "dnaSequence": {
      "description": "The template strand, 3′ → 5′, in A, C, G and T (lowercase is read as uppercase, other characters are dropped; \"\" shows no strand). Its mRNA is the complement (A → U, T → A, C → G, G → C), read in triplets from the first base to the first stop; there is no search for a start codon. Start with TAC (Met), add one triplet per amino acid, and end with a stop triplet (ATT, ATC or ACT) as the last bases: learners type an mRNA base for every template base, those after the stop included. Without a stop, translation runs to the last full triplet. Template triplets, the complements of the mRNA codons (N = any base): Met TAC; Ala CGN; Arg GCN, TCT, TCC; Asn TTA, TTG; Asp CTA, CTG; Cys ACA, ACG; Gln GTT, GTC; Glu CTT, CTC; Gly CCN; His GTA, GTG; Ile TAA, TAG, TAT; Leu AAT, AAC, GAN; Lys TTT, TTC; Phe AAA, AAG; Pro GGN; Ser AGN, TCA, TCG; Thr TGN; Trp ACC; Tyr ATA, ATG; Val CAN; Stop ATT, ATC, ACT. Any listed triplet works; for a real gene, write the complement of its actual coding strand, codon by codon (coding ATG AAA TGG → template TAC TTT ACC), since a synonymous triplet gives the same protein but not the real sequence.",
      "type": "string",
      "examples": [
        "TACCCATTTACCATT"
      ]
    },
    "mutationTargetProtein": {
      "description": "The protein that learners must reach in the Mutations phase when mutationgoalmode=\"target-protein\": three-letter amino-acid codes joined by \"-\" (any case and separator are read), without Stop, or \"\" for none. Codes: Ala, Arg, Asn, Asp, Cys, Gln, Glu, Gly, His, Ile, Leu, Lys, Met, Phe, Pro, Ser, Thr, Trp, Tyr, Val; one unknown code, Stop included, clears the goal. Verify passes when the edited strand codes for exactly this chain up to its first stop, so make it differ from the protein of dnaSequence. Verify checks only the protein, not how many or which edits learners made; its message names the number of steps. Ignored in sandbox mode; write \"\" there.",
      "type": "string",
      "examples": [
        "Met-Val",
        ""
      ]
    }
  },
  "dependentRequired": {
    "format": [
      "version",
      "dnaSequence",
      "mutationTargetProtein"
    ],
    "version": [
      "format"
    ],
    "dnaSequence": [
      "format"
    ],
    "mutationTargetProtein": [
      "format"
    ]
  }
}
```

</details>

**Signals:**
- `phase` (string): The open phase: `Replication`, `Transcription`, `Translation` or `Mutations`. Not stored in the document.
- `sequence` (string): The template strand the phases show, 3′ → 5′: the authored one, a `sequence-from` source's, or a learner's own (typed in the Sequence tab, or mutated while `crossphasemutations` is on). Not stored.
- `complete` (boolean): True once every visible phase is finished; always false while Mutations is shown in `sandbox` mode. Resets on reload.

**Properties:**
- `signals`: The published signals `phase`, `sequence` and `complete`, stable for the life of the element.
- `currentPhase`: The open phase: `Replication`, `Transcription`, `Translation` or `Mutations`. Not saved; change it with `setPhase()`.
- `dnaSequence`: The template strand shown now: the authored one, a linked one or a learner's edit. Not saved.
- `lessonDnaSequence`: Template strand of the lesson, 3′ → 5′, as stored in the data block (`dnaSequence`). Setting it in the editor keeps only A, C, G and T and writes the block; `null` restores the default `TACGAAATT`.
- `lessonTargetProtein`: Target protein of the lesson as stored in the data block (`mutationTargetProtein`): three-letter amino-acid codes joined by `-`, such as `Met-Val`, or `""`. Setting it in the editor accepts any separator and case; a value with an unknown code is ignored.
- `mutationTargetProtein`: The target protein of the lesson, as `lessonTargetProtein`.
- `allowStudentPan`: Whether learners may pan and zoom the canvas, as the `allow-student-pan` attribute says.
- `mutationsSequence`: Sequence the Mutations tab displays and edits.

**Events:**
- `optionschange`: Bubbles when the drawer settings or actions change, so the editor reads `options` and `actions` again.

**CSS parts:**
- `canvas`: The pan and zoom area that shows the strands.
- `navbar`: The tab and phase bar above the canvas.

**CSS properties:**
- `--ww-text-color`: Text colour of the widget.
- `--ww-font-family`: Font of the widget.
- `--ww-theme-accent-1`: Colour of the active tab, focus rings and primary buttons.

**Methods:**
- `refreshDrawer()`: Tell the editor to read `options` and `actions` again.
- `restoreLessonDefaults()`: Restore the default strand `TACGAAATT` and clear the target protein (editor action).
- `importFasta(file)`: Read a FASTA file (first record, 3 to 2000 bases) and return a function that makes it the template strand; throws with a message for an unusable file.
- `exportFasta()`: The authored template strand as `dna-template-strand.fasta`, or `null` while there is none.
- `setPhase(phase)`: Open a visible phase (`Replication`, `Transcription`, `Translation`, `Mutations`); ignored while `canonicalphaseorder` locks it.
- `setDnaSequence(value)`: Use another template strand: in the editor it is written to the lesson, for learners it is shown only.
- `substituteBase(index, base)`: Replace the DNA template base at `index` (Mutations phase).
- `insertBase(index, base)`: Insert a DNA template base before `index`.
- `deleteBase(index)`: Delete the DNA template base at `index`.

**Editing config:** `label: DNA Simulation` · `uninsertable: true` · `importFormats: .fasta, .fa` · `exportFormats: .fasta`

## Examples
Markup from the package's snippets: the most complete example of each widget variant, and one from each snippet. `…` marks a data URL shortened to its media type. Copy the structure and attribute encoding, then replace the content.

<details>
<summary>DNA Simulation: <code>&lt;webwriter-dna-simulation&gt;</code></summary>

```html
<webwriter-dna-simulation>
  <script type="application/json" slot="data">{"format":"webwriter-dna-simulation","version":1,"dnaSequence":"TACGAAATT","mutationTargetProtein":""}</script>
</webwriter-dna-simulation>
```

</details>

## Snippets
Examples and templates that WebWriter inserts as they are: DNA Simulation (`@webwriter/dna-sim/snippets/dna-simulation.html`).

*Attributes configure a widget in HTML; properties, methods and events are its JavaScript API. Signals are values a widget publishes; a widget with an id publishes them as `#id[signal]`, which another widget's effect attribute reads. Editing config describes how [WebWriter](https://webwriter.app) treats the widget.*
<!-- webwriter:reference:end -->

---
*Generated with @webwriter/build@1.16.0*
