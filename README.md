# Safora

**Heat compliance and Vision AI for Bangladesh's garment factories.** Safora tells a factory when a floor is too hot, or when a camera spots a hazard. It sends the right supervisor a clear action and keeps a record an auditor can follow.

AETHERMIND 2026 · Team WDA (AM26-0253) · Track 2.5, Industry and Enterprise Automation · UN SDG Target 8.8

## The problem

Bangladesh's export garment factories face two safety risks that current tools don't turn into action:
- **Heat.** Dhaka garment factories measured a heat-stress season of about seven months in 2025. Ironing and finishing workers spent 58% of workdays in High heat, and heat cut working-time productivity by about 4.1%.<sup>1</sup>
- **Blocked exits and unwatched cameras.** The 2012 Tazreen Fashions fire killed more than 112 workers, with exits locked or blocked by stacked stock.<sup>2</sup> RSC inspections still logged 93,576 safety hazards in 1,755 factories.<sup>3</sup> Most factories already have CCTV, but footage is usually checked only after an incident.

The Bangladesh Labour Act 2006 (Sections 52, 56 and 58) requires ventilation, safe temperatures, no overcrowding and cooled drinking water.<sup>4</sup> Yet the evidence usually lives in paper logs and chat messages. Each factory also goes through 3.5 or more audits a year, and each one asks for the same records again.<sup>5</sup>

<sub>1 Cornell ILR Global Labor Institute, BRAC University CED, YGEN and BCWS, <i>Six Seasons, Four Summers</i> (2026). 2 Human Rights Watch and NPR reporting, 2012. 3 RSC remediation progress report, Dec 2025. 4 Bangladesh Labour Act 2006, Chapter V. 5 ITC audit reporting for Bangladesh RMG.</sub>

## Round 1 status: static frontend mockup only

This repository holds only the Round 1 frontend mockup and its documentation (rulebook 3.2 and 5.3). It contains HTML, CSS and a small amount of JavaScript that only switches tabs, steps and messages on the page. It has:
- no backend
- no database
- no API calls
- no AI or computer-vision code
- no sensor reading

Every name, time, reading, detection box and answer is hardcoded example data. Backend, database and AI code will be written and committed from 11 December 2026, 12:00 PM, during the 11–20 December build window.

## Team

BRAC University

| Member | Role |
| --- | --- |
| Sadman Rahaman | Team leader · CS |
| Salman Farsi | CSE |
| Md. Asif Ahemed | CS |
| Sadik Mohammad | CSE |

## What Safora does

Safora has two features that end in one shared workflow:

1. **Heat compliance**
   - A supervisor logs calibrated WBGT readings for each zone.
   - Deterministic rules written by the factory's EHS team (WBGT, workload and time above the limit) decide when to raise an alert.
   - No AI sets a limit.
2. **Vision AI on existing CCTV**
   - Camera clips are checked for blocked exits and walkways, crowded rest areas, and people in restricted areas or routes.
   - Staff can ask questions about a clip in plain words. Answers cite timestamps, or say "cannot determine" when the footage doesn't show the answer.
   - A person confirms every camera flag before it becomes an alert.

After that, both features follow the same steps:

1. The alert goes to the supervisor on shift through Safora alerts.
2. The floor action is recorded.
3. A follow-up reading or a clear camera frame shows the fix worked.
4. EHS signs off.
5. Safora produces a shift report for auditors.

## UN SDG Target 8.8

> Protect labour rights and promote safe and secure working environments for all workers.

The official indicator, 8.8.1, counts occupational injuries per 100,000 workers. Injury statistics take years to move, so Safora measures leading indicators for every factory, shift by shift:

| Feature | Indicator | How it is measured |
| --- | --- | --- |
| Heat | Reading coverage | Valid WBGT checks ÷ planned checks, per zone and shift |
| Heat | Time above the limit | Minutes a zone stays above its action level |
| Heat | Follow-up coverage | Heat actions verified by a new reading ÷ all heat actions |
| Vision AI | Hazard review time | From camera flag to the supervisor's decision |
| Vision AI | Hazard resolution time | From confirmed hazard to a clear frame |
| Both | Action completion | Protective actions done before their due time ÷ all actions |

## Pages

| Page | File | Shows |
| --- | --- | --- |
| Landing | `index.html` | Both features, how camera checks work, the question panel, alerts, reports, privacy approach, FAQ |
| Log in | `login.html` | Sign-in form (not connected) and a button that opens the demo workspace |
| Heat compliance | `heat.html` | Zones with WBGT and status, a flag for old readings, the trend against limits, the zone's rule, a manual reading form |
| Vision AI | `video.html` | Camera tabs, a frame with example overlays, an event timeline, the "Ask about this clip" panel, flags to confirm or dismiss |
| Alerts | `alerts.html` | Heat and camera alerts in one queue, each with steps from acknowledgement to an EHS close |
| Reports | `reports.html` | Shift summary, a compliance log of heat and camera events, past reports |
| Image credits | `credits.html` | Photo credits and licences, linked from the footer |
| 404 | `404.html` | Not-found page; Vercel serves it automatically |

These parts are not built yet and appear only as mockups:
- sign-in
- saved readings
- rule evaluation
- the camera detector
- the vision model
- clip upload
- PDF export
- push alerts

## Planned build, 11–20 December 2026

| Part | Plan |
| --- | --- |
| A · Heat rule engine | Deterministic Python rules: WBGT, workload and time, versioned and set by EHS. Readings that are too old get flagged. |
| B1 · Detector | YOLOX person detector (Apache 2.0) running on CPU through ONNX Runtime, which counts people in each zone. Comparing each frame with a clear photo of the same view finds still objects in exits. |
| B2 · Ask the footage | Gemini Flash, which is multimodal, reads sampled keyframes as images under a fixed safety prompt. It only sees keyframes, and every query is logged. |
| C · Alert service | One queue sorted by severity, with an owner and due time for each alert. Safora alerts are pushed to the supervisor's phone through an installable web app. Overdue alerts are flagged to EHS. |
| D · Verify and report | Closing an alert needs a follow-up reading or a clear frame, plus an EHS sign-off. Shift and audit reports export as PDF (ReportLab) and CSV. |
| Event log | An append-only SQLite log of every reading, flag, question and decision, with its time and rule version. |
| Stack | FastAPI, SQLite, OpenCV, YOLOX on ONNX Runtime, Gemini API (paid tier, so footage is not used for training), ReportLab, HTML/CSS/JS |
| Hosting | Frontend on Vercel. In production, the API and database go on a small server with a persistent disk. |

**Built to fail safely:** if the vision model is offline, Safora shows a summary from the detector alone, marked unverified.

## Not an AI wrapper (rulebook 7.2)

Two of Safora's engines use no language model at all: the heat rule engine and the person detector. The vision model only sees keyframes that Safora samples, under a fixed safety prompt. A person confirms every camera flag, and the event log records every reading, flag, question and decision. Safora's own logic decides what becomes an alert, who owns it and when it can close.

## Competition rules this repository follows

- **Rule 3.2.** The repository is public and was created on 5 December 2026, after the 25 November opening date.
- **Rules 3.2 and 5.3.** Before 11 December 2026, 12:00 PM, it holds only the static frontend mockup and documentation.
- **Rule 5.2.** Backend, database and AI code will be committed during the 11–20 December build. There will be commits on at least 8 of the 10 days, and each team member who writes code will push from their own GitHub account.
- **Rule 7.1.** The code is open source under the MIT licence.
- **Rule 7.2.** AI tools, outside APIs and open-source tools are listed below. No image or video here was made by AI.

## AI and third-party disclosure (rulebook 7.2)

**AI tools**
- **Claude** (Anthropic) helped write the code, the example data and the documentation.
- **Gemini** (Google) is the vision model planned for the build. It is not in this repository yet.
- No image or video in this repository was made by AI. Every photograph is a real, credited photograph (listed below).

**Open-source tools and assets used now**
- Fonts: Figtree and IBM Plex Mono (SIL Open Font License). See `assets/fonts/`.
- Icons: Lucide (ISC licence). See `assets/LUCIDE-LICENSE.txt`.
- Hosting: Vercel.

**Outside APIs and open-source tools planned for the build** (none are in this repository yet)
- Gemini API (Google)
- YOLOX (Apache 2.0)
- ONNX Runtime
- OpenCV
- FastAPI
- SQLite
- ReportLab

**Photos**

These come from Wikimedia Commons and stand in for camera frames. The detection boxes, counts and labels drawn over them are illustrations; this mockup has not analysed the images.
- "Working conditions of Garment workers in Bangladesh" by Fahad Faisal, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0). [Source](https://commons.wikimedia.org/wiki/File:Working_conditions_of_Garment_workers_in_Bangladesh.jpg)
- "Remi Holdings LEED certified factories in Bangladesh" by Fahad Faisal, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0). [Source](https://commons.wikimedia.org/wiki/File:Remi_Holdings_LEED_certified_factories_in_Bangladesh.jpg)
- "Garment factory in Bangladesh Women working" by Tareq Salahuddin, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0). [Source](https://commons.wikimedia.org/wiki/File:Garment_factory_in_Bangladesh_Women_working.jpg)
- "Modern warehouse with pallet rack storage system" by Axisadman, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0). [Source](https://commons.wikimedia.org/wiki/File:Modern_warehouse_with_pallet_rack_storage_system.jpg)

The photos were resized and converted to WebP, and the warehouse photo was cropped. The resized copies of the CC BY-SA photos are shared under the same licence.

**Data:** all example data. No real factory, worker or reading is shown.

## Licence

The code is under the MIT licence; see [LICENSE](LICENSE). The photos keep their own licences, listed above.
