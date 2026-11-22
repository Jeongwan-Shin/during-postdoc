# During PostDoc

A responsive, static presentation for Jeongwan Shin, DGIST Intelligent Radio Sensing Lab.

## Content

1. During PostDoc
2. Contents
3. First research topic: https://openreview.net/pdf?id=yh7GIsTnFh
4. Second research topic: https://openreview.net/pdf?id=Ks3gpeXBaZ
5. Reflections on recent external seminars (heading only)
6. Future research plans (heading only)

The two research sections are introductions to mmLIP and RaPhy-AD, based on the abstracts and opening Introduction text visible in the user-opened OpenReview PDF tabs. Each explains the motivation, research gap, and core idea. The design reference is used solely for styling and presenter affiliation.

## Editing

Content is in `dist/slides.js`; styles are in `dist/styles.css`. Add slides to `window.POSTDOC_SLIDES`; navigation and page counts update automatically. Update chapter links (`data-goto`) when inserting slides before an existing chapter. All hosted assets are under `dist/assets`.

## Viewing

Serve `dist` using any static HTTP server. Keyboard: arrows, Home/End, O for overview, F for fullscreen, P for print. Touch: swipe horizontally. Direct slide links use `#/1` through `#/6`.

White background, black text, DGIST blue (#064b91), blue footer bar, original lab wordmark, and the DGIST mark from the supplied design reference. The linked PyTorch Day repository informed slide navigation and a large presentation canvas.

## Browser editor

Click Edit (or E) to edit slide text directly or use the labeled panel. Add, duplicate, reorder, delete, undo, and add PNG/JPEG/WebP images (up to 1.5 MB each). Changes save automatically in this browser's local storage. They are not synchronized to the hosted source or other devices. Export a JSON backup and import it on another device to continue. Closing the editor restores presentation mode. The original source content remains in `dist/slides.js`.

All presentation text and editor controls are in English. Content revision 2 migrates unchanged legacy defaults while retaining browser edits, slide order, and additional slides. Intro fields remain editable and are included in JSON backups.

## Page 4: vector motion comparison

The comparison is a newly drawn SVG animation based on Figure 1(a,b). Every point, token, model, arrow, embedding-space contour, and annotation is a vector object. No cropped bitmap is used in the scene. The original figure is available separately in the reference dialog.

Click the diagram, Reveal next, or the normal next-slide control to advance thirteen states: the complete vision pathway first, then the complete projector pathway, followed by the final comparison. Radar circles become square feature tokens and move upward through the vertical encoder stack. Representation points move into a green vision space or a purple projector space. Reverse and Reset animate the state back. Trainable and frozen modules follow Figure 1.

The scene uses a restrained geometric motion language with finite, step-triggered transitions. It retains the deck's white background and DGIST blue. Reduced-motion settings disable animation. The step-driven progression adapts the supplied PyTorch Day example (ScopeFields.vue / StageMorph.vue) at https://github.com/almightychang/pytorch-day-korea-2026.

Scientific reference: mmLIP Figure 1(a,b), https://mmlip-project.github.io/fig01.png.

The radar plot key identifies colored circles as Target and gray squares as Clutter. Hₜ is labeled Text prompt. The vertical LLM-dependent training indicator has an upward triangular arrowhead.
