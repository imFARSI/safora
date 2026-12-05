# Safora

**Heat compliance and Vision AI for Bangladesh's garment factories.** Safora tells a factory when a floor is too hot, or when a camera spots a hazard. It sends the right supervisor a clear action and keeps a record an auditor can follow.

AETHERMIND 2026 · Team WDA (AM26-0253) · Track 2.5, Industry and Enterprise Automation · UN SDG Target 8.8

**Live mockup:** https://safora-teal.vercel.app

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

## System architecture (planned for the 11–20 December build)

Safora has three engines that feed one shared alert workflow:
- a **deterministic rules engine** for heat stress
- a **classical computer-vision pipeline** for hazard detection on CCTV
- a **multimodal vision-language model (VLM)** that answers questions about footage and cites the frames it used

They share an **event-sourced alert state machine** with a **person in the loop** and a **tamper-evident audit log**.

```mermaid
flowchart LR
  subgraph Ingest
    W["WBGT reading<br/>zone · workload · time"]
    V["CCTV clip / RTSP / webcam"]
  end
  subgraph A["A · Heat rules engine"]
    R["Versioned rules<br/>time above limit<br/>interpolated crossing"]
  end
  subgraph B["B · Vision AI engine"]
    K["OpenCV decode<br/>frame sampling<br/>SSIM / pHash keyframes"]
    D["B1 · YOLOX on ONNX Runtime<br/>+ ByteTrack + zone polygons"]
    O["B1 · Obstruction check<br/>diff against a clear reference frame"]
    Q["B2 · Gemini Flash VLM<br/>JSON answers citing frames"]
  end
  H{"Person confirms<br/>Confirm / Dismiss"}
  C["C · Alert state machine<br/>priority queue · deadlines · escalation"]
  P["Web Push (VAPID)<br/>installable phone app"]
  E["D · Verify and close<br/>follow-up reading / clear frame<br/>EHS sign-off"]
  L[("Append-only event store<br/>SQLite WAL · SHA-256 hash chain")]
  X["ReportLab PDF / CSV<br/>shift and audit reports"]
  W --> R --> C
  V --> K --> D --> H
  K --> O --> H
  K --> Q
  H --> C --> P
  C --> E --> X
  R -.-> L
  H -.-> L
  Q -.-> L
  C -.-> L
  E -.-> L
```

### A · Heat compliance engine
- **Input schema:** a WBGT reading in °C, the zone, the workload class (light, moderate or heavy), the meter ID and a timestamp. Pydantic v2 checks value ranges, units, timestamp order and duplicates.
- **Rules as data:** thresholds are declarative and versioned (JSON). Default values follow the ISO 7243:2017 WBGT reference values for each workload level, and the factory's EHS team approves each limit. Every evaluation stores the `rule_id@version` it used, so any past alert can be checked again with exactly the same rule.
- **Evaluation:**
  - Time above a threshold is measured over a sliding window.
  - The time a zone crossed its limit is estimated by linear interpolation between two readings (for example, "above the limit since about 13:10").
  - A reading is flagged as stale when the next one is later than the zone's sampling interval.
  - A rising trend is spotted early from an EWMA and a least-squares slope, before the limit is reached.
- **Determinism:** the engine is made of pure functions with no machine learning. The same inputs always give the same decision, and every rule is unit-tested against hand-calculated cases.

### B1 · Computer-vision detection pipeline
- **Ingestion:** a clip upload, an RTSP stream or a webcam, decoded with OpenCV (FFmpeg backend). Frames are sampled at 1–2 fps.
- **Keyframe selection:** a frame becomes a keyframe when it differs enough from the last one, scored by SSIM and pHash distance, plus a fixed stride. This keeps compute and VLM tokens low without missing events.
- **Person detection:** YOLOX-Nano or YOLOX-S, exported to ONNX and run with ONNX Runtime on the CPU.
  - Frames are letterboxed to 640×640.
  - Detections are filtered by confidence, then non-maximum suppression (NMS) removes duplicate boxes.
  - INT8 dynamic quantization can be used for lower latency on CPU.
- **Multi-object tracking:** ByteTrack assigns short-lived track IDs, so Safora can measure how long people stay in a zone. It never identifies faces or individuals.
- **Zone reasoning:**
  - EHS draws zone polygons once per camera, stored in normalised coordinates.
  - Occupancy uses a point-in-polygon test on each box's foot point (bottom centre).
  - Crowding means occupancy stays above the zone's capacity for at least N seconds.
  - A restricted-route breach means a tracked person enters an exclusion polygon.
- **Static obstruction in exits:** Safora compares each exit area with a clear reference frame from the same camera.
  - It computes a masked absolute difference and an SSIM map, thresholds it with Otsu's method, then applies morphological opening to remove noise.
  - CLAHE normalisation reduces false flags from lighting changes.
  - A persistence filter needs k consecutive keyframes, so people walking past are not flagged.
- **Output:** a structured flag with the hazard type, a confidence score, keyframe IDs and boxes. It goes to a supervisor to confirm before it can become an alert.

### B2 · Video question answering with Gemini Flash
- **Model:** Gemini Flash, a multimodal model. Its input is:
  - the top-k keyframes, with timestamps burned into each image
  - the zone metadata
  - the user's question
- **Retrieval:** a keyframe index by time and zone means only the frames that matter are sent, which keeps token cost down.
- **Constrained decoding:** the model runs at temperature 0 under a fixed safety system prompt, and must answer in a JSON response schema:
  - `answer`
  - `verdict`: `yes`, `no` or `cannot_determine`
  - `evidence`: a list of `{frame_id, timestamp, reason}`
- **Grounding check:** every cited `frame_id` must be one of the frames Safora sent. If it isn't, the answer becomes `cannot_determine`, which removes answers pointing at frames that don't exist.
- **Data minimisation:** only sampled keyframes leave Safora's storage, and only on the paid API tier, so they are not used for training. Every prompt and response is hashed and logged.
- **Graceful degradation:** a timeout and a circuit breaker stop retries when the model is down. Safora then shows a summary from the detector alone, marked unverified.

### C · Alert orchestration
- **Finite-state machine:** `OPEN → ACKNOWLEDGED → ACTION_TAKEN → VERIFIED → CLOSED`, or `DISMISSED` with a reason. The server rejects any other transition.
- **Person-in-the-loop gate:** heat alerts open automatically from the rules engine. Camera flags open only after a supervisor confirms them.
- **Scheduling:**
  - Alerts sit in a priority queue ordered by a severity score.
  - Each alert has an owner and a deadline, and APScheduler timers escalate overdue alerts to EHS.
- **Delivery:** Safora alerts are sent as Web Push notifications (VAPID, `pywebpush`) to an installable web app with a service worker. Open screens update live through Server-Sent Events.

### D · Verification and reporting
- **Closing needs evidence:** either a follow-up WBGT reading below the limit or a clear frame from the obstruction check, plus an EHS sign-off.
- **Reports:** ReportLab builds the shift and audit PDFs, with CSV export alongside. Each report lists the rule versions and event IDs behind it, so an auditor can trace any line back to the raw event.

### Event store
- **Event sourcing:** every reading, flag, question, answer, decision and transition is written as an immutable event to SQLite in WAL mode. `BEFORE UPDATE` and `BEFORE DELETE` triggers stop anyone editing or deleting an event.
- **Tamper evidence:** each event stores the SHA-256 hash of the event before it. The resulting hash chain shows if any record was altered.
- **Read models:** the alert queue, the dashboards and the reports are all built from the event stream.

### API, security and deployment
- **API:**
  - FastAPI (async, ASGI on Uvicorn), with Pydantic v2 request and response models and auto-generated OpenAPI docs.
  - Video processing runs as background tasks, and the VLM endpoint is rate-limited.
- **Access control:** JWT authentication with three roles: EHS officer, floor supervisor, and a read-only auditor.
- **Frontend:** plain HTML, CSS and JavaScript with no framework, a PWA manifest and a service worker. It works from 390px phone screens up.
- **Deployment:**
  - The frontend is served by Vercel as a static site with clean URLs.
  - The API runs as a Docker container with a persistent volume for SQLite.
  - Secrets are kept in environment variables.

### Evaluation plan
- **Detection quality:** precision and recall of flags for each hazard type on labelled test clips, and false positives per camera-hour.
- **Speed:** end-to-end latency per keyframe on CPU, from decode to flag.
- **VLM answers:** how often answers are grounded in real frames, how often the model says `cannot_determine`, and the JSON schema pass rate.
- **Heat rules:** unit tests against hand-calculated cases, plus replays of past readings to check the same rule always gives the same result.

### Privacy by design
- No face recognition, no worker identity and no per-worker scoring.
- Track IDs are temporary and dropped after each clip.
- Retention limits are set for clips and keyframes.

### Tech stack

| Layer | Technology |
| --- | --- |
| API | Python 3.11, FastAPI, Uvicorn (ASGI), Pydantic v2 |
| Heat engine | Pure-Python rules with versioned JSON rule sets; ISO 7243 WBGT reference values |
| Video I/O | OpenCV (FFmpeg backend); SSIM and pHash keyframe selection |
| Detection | YOLOX-Nano / YOLOX-S (Apache 2.0) exported to ONNX, ONNX Runtime CPU, optional INT8 quantization |
| Tracking | ByteTrack (MIT) |
| Obstruction check | OpenCV: masked frame difference, SSIM map, Otsu thresholding, morphological opening, CLAHE |
| Vision-language model | Gemini Flash API (multimodal), JSON response schema, temperature 0 |
| Alerts | Finite-state machine, APScheduler timers, Web Push (VAPID, pywebpush), Server-Sent Events |
| Storage | SQLite (WAL), append-only event store, SHA-256 hash chain |
| Reports | ReportLab (PDF), CSV |
| Auth | JWT, role-based access control |
| Frontend | HTML, CSS, vanilla JavaScript, PWA (manifest and service worker) |
| Hosting | Vercel (frontend), Docker container with a persistent volume (API) |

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
- **Google Veo** generated the scenes in the pitch video.
- No image or video in this repository was made by AI. Every photograph is a real, credited photograph (listed below).

**Open-source tools and assets used now**
- Fonts: Figtree and IBM Plex Mono (SIL Open Font License). See `assets/fonts/`.
- Icons: Lucide (ISC licence). See `assets/LUCIDE-LICENSE.txt`.
- Hosting: Vercel.

**Outside APIs and open-source tools planned for the build** (none are in this repository yet)
- Gemini API (Google)
- YOLOX (Apache 2.0) and ONNX Runtime
- ByteTrack (MIT)
- OpenCV
- FastAPI, Uvicorn and Pydantic
- APScheduler and pywebpush
- SQLite
- ReportLab
- Docker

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
