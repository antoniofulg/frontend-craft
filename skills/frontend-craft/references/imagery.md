# Images, footage and product demonstrations

Read when selecting, sourcing, generating, cropping or reviewing visual media.
For a commercial page, use its existing claim inventory and approved direction;
for a narrow asset repair, keep the scope to that asset and its consumers.
This reference owns media selection, provenance and delivery. Commercial
hierarchy remains in [commercial visuals](commercial-visuals.md).

## Inventory before composing

Locate the project's actual photographs, illustrations, screenshots, video and
media owners. Record what is usable now, what requires permission or replacement,
and which source files can support alternate crops. Separate product evidence
from contextual imagery, generated illustration and prototype content.

Choose each asset by its job: explain a workflow, reveal a material, establish a
place, identify a real person or support a specific claim. When a photograph is
placed to substantiate a claim or show a product, apply the **swap test**: if
swapping it for another image requires changing zero words, it proves nothing
(keep atmospheric editorial photography distinct from proof slots). Inspect the
image or clip itself, including its proposed crop; search titles and metadata
cannot prove what is visible. A short page can legitimately use one image or typography alone.
The number and format follow the information needed, not a media quota.

Use the subject's own material when it communicates the point. If it is missing,
consider a verified product capture, relevant archival/open material, a clearly
illustrative generated image or a purpose-built diagram. Select by relevance,
accuracy and available rights rather than a universal ordering of these sources.
An honest static explanation is preferable to unrelated stock or a fake product
image. Do not invent claims or product details to fill the layout. When images
are missing, avoid wireframe-grid placeholder walls of empty image frames:
switch a photo-less team, venue or feature grid to typography and lists,
reserving only the essential high-value visual slots and identifying what asset
is needed. For each reserved slot that awaits final media, hold its final aspect
ratio with a coherent, declared stand-in asset rather than an empty box or a
fake play button with no playable video, and prefer a declared photographic
stand-in before generating or commissioning unrequested 3D renders. Never repeat
N identical icons as a counting device to represent a number—set the figure
instead.

## Source relevant material

Search the subject's actual context: place and era, material, process, output or
trade terminology. Never write or recall image URLs from memory. Commercial
stock sites (such as Unsplash, Pexels and Pixabay) restrict automated or
AI-driven scraping and selection in their terms; favor user-supplied assets,
real product captures or properly attributed open-license sources (CC0, public
domain, CC BY) such as Wikimedia Commons, Openverse and museum archives. Consult
the original item page and current usage terms, not only an aggregator's result
or a direct download URL. Use project search/browser tools or an available asset
helper; no particular service, API key or bundled script is required.

Prefer a coherent family of images with enough detail and compatible light,
era and treatment. Inspect resolution at the intended display size and crop.
Do not imply that an archival scene or stock person depicts this client's own
premises, team, customers or products. Supply context when viewers might confuse
an illustration, reconstruction or historical view with current product evidence.

Choose the production mode by the asset's job and available tools before
generating or editing visuals:

| Mode | Use when |
| --- | --- |
| **Deterministic source** (SVG, HTML/CSS, Mermaid, data-driven chart) | Exact text labels, UI anatomy, numbers or crisp geometry matter |
| **Generative raster** (image generation tool) | Atmospheric photography, editorial illustration, textures or scenes where raster aesthetics fit and no exact UI or data fidelity is claimed |
| **Hybrid** | Supporting raster art fits the mood, then exact headings, callouts, diagrams or UI labels are composited in SVG or HTML over it so AI text distortion never ships |
| **Prompt-only** | No image tool is available; deliver the scoped brief/prompt clearly and never imply an asset was generated or verified |

**Medium lock:** once a region is designated a real photograph, product capture
or raster artwork, never silently downgrade it mid-build into a CSS gradient
wash, fake styled-div UI or hand-drawn SVG—declare the change explicitly if
missing assets force a different medium.

For generated material, use an available image tool when authorized by the task.
Specify the subject, composition, lighting, intended crop and relationship to the
other assets. Keep raster prompts concise (~40–80 words; long prompts lose focal
control), explicitly request calm negative space wherever code overlays will sit,
and cap any unavoidable in-image text to 3–5 words (otherwise composite text in
HTML/SVG per Hybrid mode). For multi-asset sets, a visual style reference beats
repeating style keywords: generate 3–4 style tests, pick the winner, lock the
base prompt, and pass the winning image as a style reference across the batch so
lighting and texture stay coherent—composite text, badges and logos in code
rather than regenerating raster variants. Verify the result visually for false
product features, distorted objects, misleading text and inconsistent identity.
Keep illustrative imagery distinct from testimonials, real staff, product
captures and measured results.

When editing an existing or generated image, work non-destructively: preserve
the original asset and write edits to a new file path. For targeted edits,
declare explicit **invariants** (what must stay unchanged: subject identity,
lighting, camera or perspective, existing typography, background) alongside the
intended **edit region**. Cap generation and repair iterations (default maximum
of two passes): fix the prompt, source mode or layout rather than stacking
destructive raster patches, and remove or confirm unreferenced any rejected
variants so unused assets do not leak into the repository or bundle.

## Keep provenance with the asset

Use the existing asset manifest or credits mechanism. If none exists and assets
are added, retain a small record beside them or in project documentation:

| Field | Record |
| --- | --- |
| Local asset and role | File/variant, page placement and what it communicates |
| Origin | Original item/source page, creator and title when supplied |
| Usage basis | Applicable license/permission and its source; unknown means unresolved |
| Changes | Crop, recolor, composite or other relevant modifications |
| Credit and representation | Required wording/link and its location; illustrative or historical context where needed |

Read the applicable terms before use, including modification, attribution and
redistribution conditions. An open search result does not resolve every right;
name uncertainties and choose a usable alternative when they block inclusion.
Keep required notices in the delivered project, not only in the agent's report.
Use existing credits rather than adding decorative captions to every image.
For generated or project-owned assets, record their actual origin and usage basis
instead of inventing a public license or creator.

Store usable assets through the project's existing media pipeline. Keep source
and attribution links even when a file is downloaded. Prefer stable project
hosting or the established media service over arbitrary external hotlinks;
follow the source's permitted delivery mechanism. Verify downloaded files are
the expected media and inspect them before inclusion. A failed search or download
is a limitation to report, not permission to substitute misleading material.

## Show the actual software

Capture the real product state with authorized access and synthetic or sanitized
data, or compose a scoped demonstration using its real components and owners.
When capturing a local Electron or WebView desktop app, attach via Chrome
DevTools Protocol (CDP) rather than screenshotting an unconfigured window. A
login screen is not a product shot—capture an active, populated workspace state.
Choose a readable detail that proves the point. Preserve enough context to make
the action and result understandable; avoid shrinking a whole dashboard until its
text becomes decoration. Frame real captures with the page's own border radius
and a subtle inset hairline (`outline: 1px solid ...; outline-offset: -1px`) so
edges separate cleanly on matching grounds; avoid fake hand-drawn browser chrome
or traffic-light dots unless genuinely needed. Mark illustrative values and
unconnected prototypes where they could be mistaken for shipped behavior.

Keep product fragment styling within its own scope and retain its established
states and semantics. A marketing composition does not authorize restyling the
underlying application. For interactive examples, follow
[useful demonstrations](landing-pages.md#demonstrate-value-through-a-useful-interaction).
Never expose customer identifiers, credentials or private account details in a
capture; check the exported file as well as the rendered crop.

## Purpose-built diagrams and illustrations

When a diagram or illustration communicates something available media cannot,
depict a named object, process or result from the subject. Establish a coherent
visual vocabulary: shape, stroke/fill treatment, palette, perspective and level
of detail. For drawn objects and illustrations (when the medium is illustration
rather than photography), check **silhouette readability first**, pick one
consistent light direction with three tonal steps (light, base and shadow) plus
a tight contact shadow so objects do not float, and vary detail across three
viewing scales rather than uniform single-fill shapes. Make the main structure
readable first, then add the distinguishing parts and smaller informative details. Inspect both the intended display size
and the mobile version; detail that becomes visual noise should be simplified.
Polish is not a reason to invent product features, mechanisms or physical details.

Route the medium through the [asset modes above](#source-relevant-material) by
actual job and available tools: a structured diagram uses deterministic markup
or SVG; richer illustrative artwork uses raster generation or a hybrid
composite.
Use real labels and meaningful relationships rather than decorative interface
bars. Keep necessary labels readable, translatable and available as text, and
provide an equivalent explanation for information conveyed visually. Use the
existing illustration style when one exists. A product concept or reconstruction
is identified as illustrative, not presented as a photograph or shipped result.

## Prepare and inspect delivery

Use a consistent treatment that preserves the information the image must convey.
Choose crops per viewport when the subject or text area needs it. Preserve the
important object, face or UI result on a phone; place text over photography on
its calmest region over a directional ink scrim (a gradient rising only from the
text edge, or a solid plate) verified ≥ 4.5:1 against actual rendered pixels
rather than a convenient background sample. Inspect duotone and tint treatments
on every image—they flatten pale subjects (snow, white walls, bright paper) into
blank washes. Keep text in HTML when it must adapt, translate or remain
selectable. Inspect text-led social, Open Graph and ad images at actual mobile
feed width before shipping; never resolve text overflow by shrinking required
legal, pricing or methodological qualifiers—shorten the headline, recrop or
adjust the layout instead. On Open Graph images, covers and variable-crop
banners, keep the focal subject, mark and primary message inside a central safe
zone (~70–80% of the frame) so platform crops or overlaid UI chrome never clip
essential content. Provide contextual alternative text for informative
media and the appropriate empty alternative for decorative images.

**Logos and co-branding.** Pick the logo variant that fits the container and
surface—horizontal lockup in headers and footers, compact mark/symbol in
favicons and tight spaces, inverted or monochrome variants on dark or saturated
grounds. Preserve proportional clear space and minimum legible size, balance
partner or customer logo rows by equal optical weight rather than identical
bounding boxes, and never distort, rotate or add unapproved drop shadows or
gradients to a brand mark.

Use the project's existing image optimization and responsive delivery. Supply
appropriate dimensions and reserve layout space; match resolution and format to
the displayed role. Check actual intrinsic pixel dimensions against the rendered
slot size (and DPR) so hero photography, banners, Open Graph images and raster
logos do not upscale blurry—`naturalWidth > 0` alone proves the file loaded, not
that its resolution fits the slot—and never stretch a soft or out-of-focus
photograph full-bleed (keep soft frames in small slots or replace them). Give important opening media suitable loading
priority and defer offscreen media where appropriate. Verify decoding/loading,
missing-media behavior, layout shifts and real crops in the supported
environments. Use [performance](performance.md) when media affects loading or
responsiveness.

Add footage when movement explains a process, place or result better than a
still. Inspect the clip, its audio, looping seam, file size and poster frame.
Supply captions/transcripts or description when needed for equivalent access to
information. Respect reduced-motion preferences, provide appropriate playback
controls and keep the main content usable when autoplay is blocked or video fails.
Follow [motion](motion.md) for movement and [interaction and accessibility](interaction-accessibility.md)
for behavior. A static image is valid when footage adds no useful evidence.
The `video-craft` skill, when installed, produces the video file itself: loop,
encodes, poster and delivery manifest. This guide keeps the decision to use
footage and its integration in the page.

Before delivery, check the actual assets, crops, required credits and fallback
states. List unresolved replacements or permissions and the checks not performed.
When a build includes open placeholder slots or synthetic product fragments,
close delivery with a compact **Material Ask**: list every open slot (location,
aspect/size, needed asset) and name **the one piece of real material that would
most improve the page**. An asset's presence, license metadata or successful
HTTP response alone does not prove visual suitability, truthful representation
or a working rendered result.
