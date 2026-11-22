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

## Page 4: progressive alignment comparison

The mmLIP alignment comparison is inserted after the mmLIP introduction. Click the diagram, use Reveal next, or use the normal next-slide control to reveal its seven build states. Previous reverses the build before leaving the slide. Reset replays the scene; Original Figure 1 opens the complete source figure. After the final build, Next advances to the RaPhy-AD introduction. Printing reveals the full comparison.

Scientific source: mmLIP Figure 1(a,b), fetched from the authors' project page at https://mmlip-project.github.io/fig01.png. The original figure is kept unchanged in `dist/assets/mmlip-figure1.png`. The interactive scene preserves the MLP/vision-encoder versus LiDAR-encoder/projector distinction and trainable/frozen states shown there.

Implementation references: `ScopeFields.vue` and `StageMorph.vue` from https://github.com/almightychang/pytorch-day-korea-2026 supply the step-driven reveal pattern, and `DataFlow.vue` supplies the orthogonal edge-routing construction. These are adapted to the existing dependency-free slide viewer in `dist/alignment.js`; this is a new diagram rather than a copy of the repository's presentation.
