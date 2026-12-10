/**
 * Family History Photos - Interactive Workflow Guide & Help
 * Clear step-by-step instructions, updated screenshots (click to enlarge),
 * dockable follow-along mode, and plain-English answers.
 */
(() => {
  'use strict';

  const ROADMAP = [
    { num: 1, label: 'Gather', firstStepIdx: 0 },
    { num: 2, label: 'Organize & Tag', firstStepIdx: 1 },
    { num: 3, label: 'Restore', firstStepIdx: 4 },
    { num: 4, label: 'Save & Share', firstStepIdx: 5 }
  ];

  const STEPS = [
    {
      step: 1,
      stageNum: 1,
      badge: 'Lesson 1 of 6 · Gather',
      title: 'Step 1: Load your photos and optional family tree',
      shortTitle: '1. Gather',
      desc: 'Start in <strong>1 Gather</strong> to bring your materials into the app. Open a few favorite pictures, scan a local folder or NAS drive, import from Cloud storage, and load an optional PAF or GEDCOM (<code>.ged</code>) family tree.',
      bullets: [
        '<strong>Pick photos or Scan folder:</strong> Opens pictures from your computer or USB drive privately in your browser without copying them to any server.',
        '<strong>Cloud storage &amp; Network drive (NAS):</strong> Index large libraries from Google Drive, Google Photos, OneDrive, iCloud ZIP, or a QNAP/Synology/SMB NAS without filling your hard drive.',
        '<strong>Family tree (.ged) &amp; Consolidate unique photos:</strong> Import your PAF, Ancestry, or MyHeritage <code>.ged</code> tree (kept saved automatically across visits), or copy unique photos while skipping duplicates.',
        '<strong>Connected accounts:</strong> Sign into FamilySearch Beta or Google Drive only if you use them, then click <strong>Continue to Organize &amp; Tag</strong>.'
      ],
      tip: 'Step 1 only gathers your sources on your device. Photo matching, folder re-linking, face recognition, and tagging happen next in Step 2.',
      screenshot: './help-screenshots/step-1-gather.png?v=20261209',
      screenshotCaption: 'Gather screen: load computer or USB photos, Cloud storage, NAS, or a .ged family tree.',
      actionText: 'Go to Gather',
      runAction: (app) => {
        if (app && app.setMode) app.setMode('gather');
        highlightElement('#section-gather');
      }
    },
    {
      step: 2,
      stageNum: 2,
      badge: 'Lesson 2 of 6 · Organize & Tag',
      title: 'Step 2 (Ledger): Match faces, name relatives, and edit details',
      shortTitle: '2A. Ledger & Face Match',
      desc: 'In <strong>2 Organize &amp; Tag</strong>, click any photo row in the <strong>Ledger</strong> (or switch to <strong>Contact sheet</strong>) to tag relatives, edit dates and places, or click <strong>Match faces</strong> in the top bar to recognize unnamed people automatically.',
      bullets: [
        '<strong>Open Face Studio / Tag faces in Studio:</strong> Zooms in large on group portraits so you can draw or adjust face boxes and tag relatives quickly.',
        '<strong>Match faces:</strong> Compares unnamed faces across your album against relatives you already tagged, shows side-by-side crops, and lets you confirm each match.',
        '<strong>Pull from PAF / GEDCOM &amp; Row actions:</strong> Link relatives directly to your <code>.ged</code> tree, or click <strong>Lab</strong>, <strong>Review</strong>, or <strong>Delete</strong> on any row.'
      ],
      tip: 'Always review suggested face matches side by side so lookalike siblings or cousins are never mixed up.',
      screenshot: './help-screenshots/step-2-identify.png?v=20261209',
      screenshotCaption: 'Organize & Tag Ledger: run Match faces or select any print to tag relatives on the right.',
      actionText: 'Go to Photo Ledger',
      runAction: (app) => {
        if (app && app.setMode) app.setMode('catalog');
        if (app && app.setLayout) app.setLayout('ledger');
        highlightElement('#catalog-center');
      }
    },
    {
      step: 3,
      stageNum: 2,
      badge: 'Lesson 3 of 6 · Organize & Tag',
      title: 'Step 2 (People / Tree): Re-link folders and browse every relative',
      shortTitle: '2B. People / Tree',
      desc: 'Switch to <strong>People / Tree</strong> inside <strong>2 Organize &amp; Tag</strong> to view everyone in your family tree, scan Google Drive or local folders for matching PAF filenames, and attach photos directly to any relative.',
      bullets: [
        '<strong>Filter your family list:</strong> Switch between <strong>All relatives</strong>, <strong>Have photos</strong>, <strong>Suggested matches</strong>, and <strong>Need a photo</strong>, or search by name.',
        '<strong>Scan Google Drive or computer folder:</strong> Matches your indexed folders against filenames and names in your <code>.ged</code> tree so you can review and link matches in batches.',
        '<strong>Attach photos directly:</strong> Add computer files or link existing album photos straight to any relative on the list.'
      ],
      tip: 'Loaded thousands of relatives in Gather? Every person is searchable here in People / Tree, with linked relatives easy to filter at the top.',
      screenshot: './help-screenshots/step-2-people.png?v=20261209',
      screenshotCaption: 'People / Tree view: load or change your .ged tree, scan folders for matches, and attach photos by person.',
      actionText: 'Open People / Tree',
      runAction: (app) => {
        if (app && app.setMode) app.setMode('catalog');
        if (app && app.setLayout) app.setLayout('people');
        highlightElement('#catalog-center');
      }
    },
    {
      step: 4,
      stageNum: 2,
      badge: 'Lesson 4 of 6 · Organize & Tag',
      title: 'Step 2 (Global Map): Pin where family memories happened',
      shortTitle: '2C. Global Map',
      desc: 'Open <strong>Global Map</strong> to see where your family photos were taken. Every print with an address or camera GPS coordinate appears as an interactive pin.',
      bullets: [
        '<strong>Easy address lookup:</strong> Type any address or town in the right-hand Location field and click <strong>Drop pin</strong> (or <strong>Auto-geocode address &amp; EXIF</strong>).',
        '<strong>Filter by branch or decade:</strong> View one family branch or one decade at a time, or click <strong>Fit all pins</strong> to see the whole map.',
        '<strong>Click any pin:</strong> Preview the photo right on the map and jump straight to <strong>Open Lab</strong> or <strong>Inspect in Ledger</strong>.'
      ],
      tip: 'Phones and digital cameras often store GPS coordinates inside JPEG files, which are mapped automatically when loaded.',
      screenshot: './help-screenshots/step-2-map.png?v=20261209',
      screenshotCaption: 'Global Map: filter pins by family branch or decade and click any pin to preview or open Photo Lab.',
      actionText: 'Open Global Map',
      runAction: (app) => {
        if (app && app.setMode) app.setMode('catalog');
        if (app && app.setLayout) app.setLayout('map');
        highlightElement('#catalog-center');
      }
    },
    {
      step: 5,
      stageNum: 3,
      badge: 'Lesson 5 of 6 · Restore (Optional)',
      title: 'Step 3 (Optional): Restore faded, blurry, or damaged scans',
      shortTitle: '3. Restore (Photo Lab)',
      desc: 'Have faded, blurry, black-and-white, or scratched prints? Open <strong>3 Restore</strong> (Photo Lab) to clean and upscale them non-destructively before saving or sharing.',
      bullets: [
        '<strong>Restore photo to 4K &amp; Quick repairs:</strong> Upscale small scans to 4K, apply the <strong>1980s wedding &amp; portrait fix</strong>, smooth pixelation, or erase specks and dots in one click.',
        '<strong>6 repair tabs:</strong> Switch between <strong>4K Restore</strong>, <strong>Color &amp; Cast</strong>, <strong>Light &amp; Tone</strong>, <strong>Crop &amp; Tilt</strong>, <strong>Eraser</strong>, and <strong>Red-Eye</strong>.',
        '<strong>Compare &amp; Save safely:</strong> Drag the split line left and right to compare Before and After, click <strong>Undo</strong> or <strong>Reset</strong> anytime, and click <strong>Save &amp; return to photos</strong> when finished.'
      ],
      tip: 'Step 3 is optional. If a photo already looks sharp, click "Continue to Save & Share" at the top right to move ahead.',
      screenshot: './help-screenshots/step-3-restore.png?v=20261209',
      screenshotCaption: 'Photo Lab: compare original vs. restored with the split curtain and run 4K restore or quick repairs.',
      actionText: 'Open Photo Lab',
      runAction: (app) => {
        if (app && app.setMode) app.setMode('lab');
        highlightElement('#section-lab');
      }
    },
    {
      step: 6,
      stageNum: 4,
      badge: 'Lesson 6 of 6 · Save & Share',
      title: 'Step 4: Sync to FamilySearch and save permanent JPEG backups',
      shortTitle: '4. Save & Share',
      desc: 'When your photos and tags are ready, open <strong>4 Save &amp; Share</strong> to sync relatives and memories to FamilySearch Beta, export JPEGs with embedded metadata, or verify Google Drive backups.',
      bullets: [
        '<strong>PAF / GEDCOM to FamilySearch Beta Sync:</strong> Remembers every relative you already synced so you can click <strong>Pick up where I left off</strong> anytime.',
        '<strong>Upload to FamilySearch Memories:</strong> Click <strong>Compare</strong> to check existing records side by side, then click <strong>Upload</strong> for single photos or batch uploads.',
        '<strong>Save JPEG Backups, 4K ZIP &amp; Drive Verify:</strong> Download a 4K Archive ZIP, save JPEGs with names, dates, places, and stories baked into EXIF/IPTC metadata, copy Ancestry/MyHeritage citations, or verify your Google Drive backup folder with MD5 checksums.'
      ],
      tip: 'If someone in your photo is not on FamilySearch yet, use "+ Add to FS" in Organize & Tag or create their record during Compare.',
      screenshot: './help-screenshots/step-4-save.png?v=20261209',
      screenshotCaption: 'Save & Share: resume FamilySearch syncing, upload Memories, export 4K JPEGs, and verify Drive backups.',
      actionText: 'Go to Save & Share',
      runAction: (app) => {
        if (app && app.setMode) app.setMode('sync');
        highlightElement('#section-sync');
      }
    }
  ];

  const FAQS = [
    {
      q: 'Why did Gather load my .ged tree — where do I browse all relatives and scan folders?',
      a: '<strong>1 Gather</strong> is only for loading your photo sources and <code>.ged</code> file. Once loaded, click <strong>Continue to Organize &amp; Tag</strong> and switch to the <strong>People / Tree</strong> tab. Every relative appears there with filters (<strong>All relatives</strong>, <strong>Have photos</strong>, <strong>Suggested matches</strong>, <strong>Need a photo</strong>) plus buttons to scan Google Drive or a computer folder for matching files.'
    },
    {
      q: 'How does Match faces recognize relatives across photos?',
      a: 'Whenever you tag a face in <strong>Open Face Studio</strong> or on a single-person portrait, the app learns that relative locally in your browser. Click <strong>Match faces</strong> in the top bar during <strong>2 Organize &amp; Tag</strong> to compare unnamed faces across your album, review crops side by side, and confirm each match.'
    },
    {
      q: 'How do Cloud storage, NAS indexing, and Consolidate unique photos work?',
      a: 'When you connect Google Drive, Google Photos, OneDrive, or a NAS folder in <strong>1 Gather</strong>, the app builds a lightweight index without copying all files onto your hard drive. From there, <strong>Consolidate unique photos</strong> lets you copy or move only unique images to Google Drive or your NAS while automatically skipping duplicate copies.'
    },
    {
      q: 'If I tag someone on a photo first, does it connect to my PAF / GEDCOM tree?',
      a: 'Yes. When a <code>.ged</code> file is loaded, typing a relative\'s name in the right-hand Inspector suggests matching records from your family tree so you can link them in one click. Linked records show a <strong>PAF</strong> indicator in the Ledger and Inspector.'
    },
    {
      q: 'Will I lose my family tree or FamilySearch progress if I close the browser?',
      a: 'No. Your imported <code>.ged</code> tree, indexed library metadata, and FamilySearch sync progress are saved automatically on your device. Next time you open <strong>4 Save &amp; Share</strong>, click <strong>Pick up where I left off</strong> to continue with the next unsynced person.'
    },
    {
      q: 'Will Photo Lab edits overwrite my original picture files?',
      a: 'Never. Photo Lab edits are non-destructive inside the browser. You can click <strong>Undo</strong> or <strong>Reset</strong> at any time, and your original files on disk or in the cloud are never altered.'
    },
    {
      q: 'How do I switch between the sample archive and my own family photos?',
      a: 'In <strong>1 Gather</strong> (or under <strong>Cloud &amp; sample controls</strong> in the left sidebar), click <strong>Clear current photos</strong> (or <strong>Clear sample photos</strong>) to start fresh, then pick your own files or scan a folder. You can click <strong>Load sample photos</strong> or <strong>Reload Demo</strong> anytime to bring back the practice album.'
    }
  ];

  let currentStep = 0;
  let activeTab = 'tour'; // 'tour' | 'faq'
  let appBridge = null;

  function highlightElement(selector) {
    try {
      const el = document.querySelector(selector);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('tutorial-highlight');
      setTimeout(() => el.classList.remove('tutorial-highlight'), 3200);
    } catch (e) {
      console.warn('Could not highlight:', selector, e);
    }
  }

  function injectStyles() {
    if (document.getElementById('tutorial-styles')) return;
    const style = document.createElement('style');
    style.id = 'tutorial-styles';
    style.textContent = `
      .tutorial-overlay {
        position: fixed;
        inset: 0;
        background: rgba(20, 21, 24, 0.54);
        backdrop-filter: blur(2px);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
        opacity: 0;
        visibility: hidden;
        transition: opacity 160ms cubic-bezier(0.22, 1, 0.36, 1), visibility 160ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .tutorial-overlay.active {
        opacity: 1;
        visibility: visible;
      }
      .tutorial-modal {
        background: #ffffff;
        border: 1px solid #e2e2e8;
        border-radius: 14px;
        box-shadow: 0 24px 60px rgba(20, 21, 24, 0.24);
        max-width: 740px;
        width: 100%;
        max-height: 92vh;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        font-family: var(--font, "Plus Jakarta Sans", system-ui, sans-serif);
        font-variant-numeric: tabular-nums;
        color: #141518;
      }
      .tutorial-header {
        padding: 16px 20px 14px;
        border-bottom: 1px solid #e2e2e8;
        background: #f7f7f9;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .tutorial-header-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .tutorial-title-box {
        display: flex;
        align-items: center;
        gap: 11px;
      }
      .tutorial-icon {
        width: 34px;
        height: 34px;
        border-radius: 7px;
        background: #1b5e4a;
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: var(--display, "Newsreader", Georgia, serif);
        font-size: 15px;
        font-weight: 600;
        flex-shrink: 0;
      }
      .tutorial-title {
        margin: 0;
        font-family: var(--display, "Newsreader", Georgia, serif);
        font-size: 21px;
        font-weight: 500;
        letter-spacing: -0.02em;
        color: #141518;
      }
      .tutorial-subtitle {
        margin: 2px 0 0;
        font-size: 13.5px;
        color: #52545d;
      }
      .tutorial-header-actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .tutorial-btn {
        background: #ffffff;
        border: 1px solid #c7c9d1;
        border-radius: 6px;
        padding: 6px 12px;
        height: 34px;
        cursor: pointer;
        font-size: 13.5px;
        font-weight: 500;
        color: #141518;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        white-space: nowrap;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .tutorial-btn:hover {
        background: #f1f1f4;
        border-color: #9ea2ae;
      }
      .tutorial-btn.primary {
        background: #1b5e4a;
        border-color: #1b5e4a;
        color: #ffffff;
        font-weight: 600;
      }
      .tutorial-btn.primary:hover {
        background: #144838;
        border-color: #144838;
      }
      .tutorial-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
        pointer-events: none;
      }
      .tutorial-tabs {
        display: inline-flex;
        align-self: flex-start;
        padding: 3px;
        border-radius: 8px;
        background: #ebebf0;
        border: 1px solid #e2e2e8;
        gap: 3px;
      }
      .tutorial-tab-btn {
        background: transparent;
        border: 0;
        padding: 6px 13px;
        border-radius: 6px;
        font-size: 13.5px;
        font-weight: 500;
        color: #52545d;
        cursor: pointer;
        transition: background-color 140ms cubic-bezier(0.22, 1, 0.36, 1), color 140ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .tutorial-tab-btn:hover {
        color: #141518;
      }
      .tutorial-tab-btn.active {
        background: #ffffff;
        color: #141518;
        font-weight: 600;
        box-shadow: 0 1px 2px rgba(20, 21, 24, 0.08);
      }
      .tutorial-body {
        padding: 18px 22px 20px;
        overflow-y: auto;
        flex: 1;
      }
      .tutorial-roadmap {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 4px;
        padding: 4px;
        background: #f7f7f9;
        border: 1px solid #e2e2e8;
        border-radius: 10px;
        margin-bottom: 14px;
      }
      .tutorial-road-step {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 6px 8px;
        border-radius: 7px;
        border: 1px solid transparent;
        background: transparent;
        font-size: 13px;
        font-weight: 500;
        color: #52545d;
        cursor: pointer;
        text-align: left;
        min-width: 0;
        transition: background-color 140ms cubic-bezier(0.22, 1, 0.36, 1), color 140ms cubic-bezier(0.22, 1, 0.36, 1), border-color 140ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .tutorial-road-step:hover {
        background: rgba(255, 255, 255, 0.72);
        color: #141518;
      }
      .tutorial-road-step.is-done {
        color: #1b5e4a;
      }
      .tutorial-road-step.is-active {
        background: #ffffff;
        border-color: #e2e2e8;
        color: #141518;
        font-weight: 600;
        box-shadow: 0 1px 2px rgba(20, 21, 24, 0.08);
      }
      .tutorial-road-num {
        width: 20px;
        height: 20px;
        border-radius: 999px;
        border: 1px solid #c7c9d1;
        color: #52545d;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 600;
        flex-shrink: 0;
      }
      .tutorial-road-step.is-done .tutorial-road-num {
        border-color: #b7d7cb;
        background: #eaf4f0;
        color: #1b5e4a;
      }
      .tutorial-road-step.is-active .tutorial-road-num {
        background: #1b5e4a;
        border-color: #1b5e4a;
        color: #ffffff;
      }
      .tutorial-road-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .step-progress-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
        padding-bottom: 8px;
        border-bottom: 1px solid #ededf1;
        gap: 8px;
        flex-wrap: wrap;
      }
      .step-badge {
        font-size: 13px;
        font-weight: 600;
        color: #1b5e4a;
      }
      .step-dots {
        display: flex;
        gap: 7px;
        align-items: center;
      }
      .step-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #d1d3dc;
        cursor: pointer;
        border: 0;
        padding: 0;
        transition: background-color 140ms cubic-bezier(0.22, 1, 0.36, 1), transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .step-dot.active {
        background: #1b5e4a;
        transform: scale(1.25);
      }
      .step-dot.done {
        background: #84b8a6;
      }
      .step-title {
        font-family: var(--display, "Newsreader", Georgia, serif);
        font-size: 22px;
        font-weight: 500;
        letter-spacing: -0.02em;
        margin: 0 0 6px 0;
        color: #141518;
        line-height: 1.25;
      }
      .step-desc {
        font-size: 14.5px;
        line-height: 1.55;
        color: #3c3e47;
        margin: 0 0 12px 0;
      }
      .step-screenshot {
        margin: 12px 0 14px;
        border: 1px solid #e2e2e8;
        border-radius: 10px;
        overflow: hidden;
        background: #f1f1f4;
      }
      .step-screenshot img {
        display: block;
        width: 100%;
        max-height: 280px;
        object-fit: cover;
        object-position: top center;
        cursor: zoom-in;
      }
      .step-screenshot figcaption {
        padding: 9px 12px;
        font-size: 13px;
        color: #3c3e47;
        background: #f7f7f9;
        border-top: 1px solid #e2e2e8;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .step-bullets {
        background: #f7f7f9;
        border: 1px solid #e2e2e8;
        border-radius: 8px;
        padding: 12px 16px;
        margin-bottom: 12px;
      }
      .step-bullets ul {
        margin: 0;
        padding-left: 18px;
      }
      .step-bullets li {
        font-size: 14px;
        line-height: 1.55;
        color: #141518;
        margin-bottom: 6px;
      }
      .step-bullets li:last-child {
        margin-bottom: 0;
      }
      .step-action-card {
        background: #eaf4f0;
        border: 1px solid #b7d7cb;
        border-radius: 8px;
        padding: 11px 14px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 12px;
        flex-wrap: wrap;
      }
      .step-action-desc {
        font-size: 13.5px;
        color: #141518;
      }
      .step-tip {
        padding: 10px 14px;
        border-radius: 8px;
        background: #fef8ea;
        border: 1px solid #ebd7a7;
        color: #5c3a06;
        font-size: 13.5px;
        line-height: 1.5;
      }
      .tutorial-footer {
        padding: 12px 20px;
        border-top: 1px solid #e2e2e8;
        background: #f7f7f9;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .tutorial-footer-left,
      .tutorial-footer-right {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .tutorial-lightbox {
        position: fixed;
        inset: 0;
        z-index: 100025;
        background: rgba(17, 18, 20, 0.9);
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 20px;
        gap: 12px;
      }
      .tutorial-lightbox.active {
        display: flex;
      }
      .tutorial-lightbox img {
        max-width: 95vw;
        max-height: 82vh;
        object-fit: contain;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.22);
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.65);
        background: #ffffff;
      }
      .tutorial-lightbox-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        width: 100%;
        max-width: min(95vw, 1120px);
        color: #f3f4f6;
        font-size: 14px;
        font-weight: 500;
      }
      .faq-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .faq-item {
        background: #f7f7f9;
        border: 1px solid #e2e2e8;
        border-radius: 8px;
        padding: 14px 16px;
      }
      .faq-q {
        font-size: 15px;
        font-weight: 600;
        color: #141518;
        margin: 0 0 6px 0;
      }
      .faq-a {
        font-size: 14px;
        color: #3c3e47;
        line-height: 1.55;
        margin: 0;
      }
      /* Floating Docked Assistant */
      .tutorial-docked {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 9999;
        width: 390px;
        max-width: calc(100vw - 32px);
        background: #ffffff;
        border: 1px solid #b7d7cb;
        border-radius: 12px;
        box-shadow: 0 18px 42px rgba(20, 21, 24, 0.22);
        padding: 15px;
        display: none;
        flex-direction: column;
        gap: 10px;
        font-family: var(--font, "Plus Jakarta Sans", system-ui, sans-serif);
        animation: tutorialSlideUp 180ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .tutorial-docked.active {
        display: flex;
      }
      @keyframes tutorialSlideUp {
        from { transform: translateY(16px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
      .docked-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .docked-badge {
        font-size: 13px;
        font-weight: 600;
        color: #1b5e4a;
      }
      .docked-actions {
        display: flex;
        gap: 6px;
        align-items: center;
      }
      .docked-title {
        font-family: var(--display, "Newsreader", Georgia, serif);
        font-size: 18px;
        font-weight: 500;
        margin: 0;
        color: #141518;
      }
      .docked-desc {
        font-size: 13.5px;
        color: #52545d;
        line-height: 1.45;
        margin: 0;
      }
      .docked-nav-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 8px;
        border-top: 1px solid #ededf1;
      }
      .tutorial-highlight {
        outline: 2.5px solid #1b5e4a !important;
        outline-offset: 3px !important;
        box-shadow: 0 0 20px rgba(27, 94, 74, 0.28) !important;
      }
      @media (max-width: 640px) {
        .tutorial-modal {
          max-height: 94vh;
          border-radius: 12px;
        }
        .tutorial-roadmap {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .tutorial-header {
          padding: 12px 14px;
        }
        .tutorial-body {
          padding: 14px;
        }
        .tutorial-title {
          font-size: 18px;
        }
        .tutorial-footer {
          padding: 10px 14px;
        }
        .tutorial-footer-left,
        .tutorial-footer-right {
          width: 100%;
          justify-content: space-between;
        }
        .tutorial-docked {
          bottom: 74px;
          left: 10px;
          right: 10px;
          width: auto;
          max-width: none;
          padding: 12px;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .tutorial-overlay, .tutorial-btn, .tutorial-tab-btn, .tutorial-road-step, .step-dot, .tutorial-docked {
          animation: none !important;
          transition: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function openScreenshotLightbox(src, caption) {
    let lb = document.getElementById('tutorial-lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'tutorial-lightbox';
      lb.className = 'tutorial-lightbox';
      lb.innerHTML = `
        <div class="tutorial-lightbox-bar">
          <span id="tutorial-lightbox-caption"></span>
          <button type="button" class="tutorial-btn" id="tutorial-lightbox-close">Close</button>
        </div>
        <img id="tutorial-lightbox-img" src="" alt="">
      `;
      document.body.appendChild(lb);
      lb.querySelector('#tutorial-lightbox-close').onclick = () => lb.classList.remove('active');
      lb.onclick = (e) => {
        if (e.target === lb) lb.classList.remove('active');
      };
    }
    lb.querySelector('#tutorial-lightbox-img').src = src;
    lb.querySelector('#tutorial-lightbox-img').alt = caption || '';
    lb.querySelector('#tutorial-lightbox-caption').textContent = caption || 'Full Screen Picture';
    lb.classList.add('active');
  }

  function renderModalContent() {
    const body = document.getElementById('tutorial-modal-body');
    if (!body) return;

    if (activeTab === 'faq') {
      body.innerHTML = `
        <div class="faq-list">
          <p style="font-size:14px;color:#52545d;margin:0 0 4px;">Plain-English answers to common questions:</p>
          ${FAQS.map((item) => `
            <div class="faq-item">
              <h4 class="faq-q">${item.q}</h4>
              <p class="faq-a">${item.a}</p>
            </div>
          `).join('')}
        </div>
      `;
      return;
    }

    const s = STEPS[currentStep];
    body.innerHTML = `
      <div class="tutorial-roadmap" aria-label="Workflow overview">
        ${ROADMAP.map((r) => `
          <button type="button" class="tutorial-road-step ${r.num === s.stageNum ? 'is-active' : (r.num < s.stageNum ? 'is-done' : '')}" data-roadmap-step="${r.firstStepIdx}">
            <span class="tutorial-road-num">${r.num}</span>
            <span class="tutorial-road-label">${r.label}</span>
          </button>
        `).join('')}
      </div>

      <div class="step-progress-row">
        <span class="step-badge">${s.badge}</span>
        <div class="step-dots">
          ${STEPS.map((_, i) => `
            <button type="button" class="step-dot ${i === currentStep ? 'active' : (i < currentStep ? 'done' : '')}" data-step="${i}" title="${STEPS[i].shortTitle}" aria-label="${STEPS[i].shortTitle}"></button>
          `).join('')}
        </div>
      </div>

      <h3 class="step-title">${s.title}</h3>
      <p class="step-desc">${s.desc}</p>

      ${s.screenshot ? `
        <figure class="step-screenshot" id="step-screenshot-fig" title="Click to enlarge screenshot">
          <img src="${s.screenshot}" alt="${s.title}">
          <figcaption>
            <span>${s.screenshotCaption || s.title}</span>
            <button type="button" class="tutorial-btn primary" id="btn-enlarge-shot" style="height:28px;padding:0 10px;font-size:13px;">Enlarge picture</button>
          </figcaption>
        </figure>
      ` : ''}

      <div class="step-bullets">
        <ul>
          ${s.bullets.map((b) => `<li>${b}</li>`).join('')}
        </ul>
      </div>

      <div class="step-action-card">
        <div class="step-action-desc">
          <strong>Try it now:</strong> Open this screen while keeping the guide docked in the corner.
        </div>
        <button class="tutorial-btn primary" type="button" id="btn-run-step-action">
          ${s.actionText}
        </button>
      </div>

      <div class="step-tip">
        <strong>Note:</strong> ${s.tip}
      </div>
    `;

    const actionBtn = document.getElementById('btn-run-step-action');
    if (actionBtn) {
      actionBtn.onclick = () => {
        dockTutorial();
        if (s.runAction) s.runAction(appBridge);
      };
    }

    const figEl = document.getElementById('step-screenshot-fig');
    if (figEl && s.screenshot) {
      figEl.onclick = () => openScreenshotLightbox(s.screenshot, s.screenshotCaption || s.title);
    }

    body.querySelectorAll('[data-roadmap-step]').forEach((btn) => {
      btn.onclick = () => {
        const idx = parseInt(btn.getAttribute('data-roadmap-step'), 10);
        goToStep(idx);
      };
    });

    body.querySelectorAll('.step-dot').forEach((dot) => {
      dot.onclick = () => {
        const stepNum = parseInt(dot.getAttribute('data-step'), 10);
        goToStep(stepNum);
      };
    });

    const prevBtn = document.getElementById('tutorial-btn-prev');
    const nextBtn = document.getElementById('tutorial-btn-next');
    if (prevBtn) {
      prevBtn.disabled = currentStep === 0;
    }
    if (nextBtn) {
      nextBtn.textContent = currentStep === STEPS.length - 1 ? 'Finish guide' : 'Next lesson →';
    }
  }

  function renderDockedContent() {
    const s = STEPS[currentStep];
    const docked = document.getElementById('tutorial-docked-assistant');
    if (!docked) return;

    docked.innerHTML = `
      <div class="docked-header">
        <span class="docked-badge">Lesson ${s.step} of ${STEPS.length} · ${s.shortTitle}</span>
        <div class="docked-actions">
          <button type="button" class="tutorial-btn" id="docked-expand" style="height:28px;padding:0 9px;font-size:12.5px;" title="Return to full guide">Expand</button>
          <button type="button" class="tutorial-btn" id="docked-close" style="height:28px;padding:0 9px;font-size:12.5px;" title="Close guide">Close</button>
        </div>
      </div>
      <h4 class="docked-title">${s.title}</h4>
      <p class="docked-desc">${s.desc.replace(/<[^>]+>/g, '')}</p>
      <button type="button" class="tutorial-btn primary" id="docked-action" style="width:100%;">${s.actionText}</button>
      <div class="docked-nav-row">
        <button type="button" class="tutorial-btn" id="docked-prev" style="height:30px;padding:0 10px;font-size:13px;" ${currentStep === 0 ? 'disabled' : ''}>← Back</button>
        <span style="font-size:13px;font-weight:600;color:#52545d;">${currentStep + 1} of ${STEPS.length}</span>
        <button type="button" class="tutorial-btn primary" id="docked-next" style="height:30px;padding:0 10px;font-size:13px;">${currentStep === STEPS.length - 1 ? 'Done' : 'Next →'}</button>
      </div>
    `;

    document.getElementById('docked-expand').onclick = expandTutorial;
    document.getElementById('docked-close').onclick = closeTutorial;
    document.getElementById('docked-action').onclick = () => {
      if (s.runAction) s.runAction(appBridge);
    };
    document.getElementById('docked-prev').onclick = () => {
      if (currentStep > 0) goToStep(currentStep - 1);
    };
    document.getElementById('docked-next').onclick = () => {
      if (currentStep < STEPS.length - 1) goToStep(currentStep + 1);
      else closeTutorial();
    };
  }

  function goToStep(idx) {
    currentStep = Math.max(0, Math.min(STEPS.length - 1, idx));
    renderModalContent();
    renderDockedContent();
  }

  function openTutorial(tab = 'tour') {
    injectStyles();
    buildDOM();
    activeTab = tab;

    const overlay = document.getElementById('tutorial-overlay');
    const docked = document.getElementById('tutorial-docked-assistant');
    if (overlay) overlay.classList.add('active');
    if (docked) docked.classList.remove('active');

    const tabTour = document.getElementById('tab-btn-tour');
    const tabFaq = document.getElementById('tab-btn-faq');
    if (tabTour) tabTour.classList.toggle('active', activeTab === 'tour');
    if (tabFaq) tabFaq.classList.toggle('active', activeTab === 'faq');
    const footer = document.getElementById('tutorial-modal-footer');
    if (footer) footer.style.display = activeTab === 'faq' ? 'none' : 'flex';

    renderModalContent();
  }

  function closeTutorial() {
    const overlay = document.getElementById('tutorial-overlay');
    const docked = document.getElementById('tutorial-docked-assistant');
    const lb = document.getElementById('tutorial-lightbox');
    if (overlay) overlay.classList.remove('active');
    if (docked) docked.classList.remove('active');
    if (lb) lb.classList.remove('active');
  }

  function dockTutorial() {
    const overlay = document.getElementById('tutorial-overlay');
    const docked = document.getElementById('tutorial-docked-assistant');
    if (overlay) overlay.classList.remove('active');
    if (docked) {
      renderDockedContent();
      docked.classList.add('active');
    }
  }

  function expandTutorial() {
    openTutorial(activeTab);
  }

  function buildDOM() {
    if (document.getElementById('tutorial-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'tutorial-overlay';
    overlay.className = 'tutorial-overlay';
    overlay.innerHTML = `
      <div class="tutorial-modal" role="dialog" aria-modal="true" aria-labelledby="tutorial-modal-title">
        <div class="tutorial-header">
          <div class="tutorial-header-top">
            <div class="tutorial-title-box">
              <div class="tutorial-icon">FH</div>
              <div>
                <h2 class="tutorial-title" id="tutorial-modal-title">Workflow Guide &amp; Help</h2>
                <p class="tutorial-subtitle">Clear screenshots and plain-English instructions for every step</p>
              </div>
            </div>
            <div class="tutorial-header-actions">
              <button class="tutorial-btn" id="tutorial-btn-dock" title="Shrink to corner so you can practice on the screen">Dock to corner</button>
              <button class="tutorial-btn" id="tutorial-btn-close" title="Close guide">Close</button>
            </div>
          </div>

          <div class="tutorial-tabs">
            <button class="tutorial-tab-btn active" id="tab-btn-tour" type="button">Picture walkthrough (6 lessons)</button>
            <button class="tutorial-tab-btn" id="tab-btn-faq" type="button">Questions &amp; answers</button>
          </div>
        </div>

        <div class="tutorial-body" id="tutorial-modal-body"></div>

        <div class="tutorial-footer" id="tutorial-modal-footer">
          <div class="tutorial-footer-left">
            <button class="tutorial-btn" id="tutorial-btn-prev" type="button">← Previous lesson</button>
          </div>
          <div class="tutorial-footer-right">
            <button class="tutorial-btn" id="tutorial-btn-dock-footer" type="button">Try on screen</button>
            <button class="tutorial-btn primary" id="tutorial-btn-next" type="button">Next lesson →</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const docked = document.createElement('div');
    docked.id = 'tutorial-docked-assistant';
    docked.className = 'tutorial-docked';
    document.body.appendChild(docked);

    document.getElementById('tutorial-btn-close').onclick = closeTutorial;
    document.getElementById('tutorial-btn-dock').onclick = dockTutorial;
    document.getElementById('tutorial-btn-dock-footer').onclick = () => {
      dockTutorial();
      if (STEPS[currentStep].runAction) STEPS[currentStep].runAction(appBridge);
    };

    document.getElementById('tab-btn-tour').onclick = () => {
      activeTab = 'tour';
      document.getElementById('tab-btn-tour').classList.add('active');
      document.getElementById('tab-btn-faq').classList.remove('active');
      document.getElementById('tutorial-modal-footer').style.display = 'flex';
      renderModalContent();
    };

    document.getElementById('tab-btn-faq').onclick = () => {
      activeTab = 'faq';
      document.getElementById('tab-btn-faq').classList.add('active');
      document.getElementById('tab-btn-tour').classList.remove('active');
      document.getElementById('tutorial-modal-footer').style.display = 'none';
      renderModalContent();
    };

    document.getElementById('tutorial-btn-prev').onclick = () => {
      if (currentStep > 0) goToStep(currentStep - 1);
    };

    document.getElementById('tutorial-btn-next').onclick = () => {
      if (currentStep < STEPS.length - 1) goToStep(currentStep + 1);
      else closeTutorial();
    };

    overlay.onclick = (e) => {
      if (e.target === overlay) closeTutorial();
    };

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const lb = document.getElementById('tutorial-lightbox');
        if (lb && lb.classList.contains('active')) {
          lb.classList.remove('active');
        } else if (overlay.classList.contains('active')) {
          closeTutorial();
        }
      }
    });
  }

  window.FamilyHistoryTutorial = {
    open: (tab = 'tour') => openTutorial(tab),
    close: () => closeTutorial(),
    goToStep: (i) => goToStep(i),
    setAppBridge: (bridge) => { appBridge = bridge; },
    init: (bridge) => {
      if (bridge) appBridge = bridge;
      injectStyles();
      buildDOM();
    }
  };
})();
