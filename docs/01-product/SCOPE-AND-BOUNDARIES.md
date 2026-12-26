# Syncora — Scope and Boundaries

## Document Status

**Status:** Source of Truth
**Applies To:** Current Syncora Version (the from-scratch build currently underway — all confirmed modules built in parallel, per the confirmed product decision to build everything alongside rather than in staged phases)
**Audience:** Product, Engineering, Design, QA, Architecture, and all Implementation Agents (human developers, Claude, Antigravity, Cursor, or any other coding tool working on this codebase)

This document is the **authoritative scope reference** for the current Syncora version. If a module, feature, or capability is not confirmed here, it must not be implemented. If a module is confirmed here, it must not be silently dropped. This document outranks any single developer's or agent's judgment about what "should" be in scope.

---

## Purpose

Syncora is being built by multiple people and implementation agents working on different modules **in parallel**, on top of a shared foundation (multi-tenant data model, Auth/RBAC, Notification Engine — see `MULTI-TENANCY.md` and `AUTH-AND-AUTHORIZATION.md`). Parallel work on a fast-moving, broad-scope product creates two opposite risks, and this document exists specifically to prevent both:

1. **Scope loss** — a module that was already confirmed (e.g., Fees, Mentor Connect) quietly disappears because the person/agent working on a different module didn't know it was still in scope, or because it looked "unfinished" and got treated as cut.
2. **Scope creep** — a feature that was never confirmed (a generic ERP module, an AI capability, a new role) quietly gets built because it "seemed reasonable" or "other platforms have it," without anyone actually deciding to add it.

A third, specific risk gets its own dedicated section because it's been explicitly called out as non-negotiable: **AI must not creep into the current version**, in any form — not even as "harmless" placeholder infrastructure.

This document is not a feature wishlist. It is the dividing line between *what must be built*, *what may be built once a decision is made*, *what is explicitly excluded*, and *what nobody is allowed to guess about*.

---

## Source of Truth Rules

1. **Confirmed modules must not be removed.** A module listed as Category A below stays in scope regardless of implementation order, difficulty, or how "done" it looks.
2. **New modules must not be introduced without product confirmation.** If it's not in the Authoritative Module List, it doesn't get built, no matter how small it seems.
3. **Incomplete modules must not be silently dropped.** "We haven't gotten to it yet" is not the same as "it's out of scope." See Section 9.
4. **Future-scope modules must not be implemented early**, even partially, even as a "quick version." See Section 13.
5. **AI must not be implemented** — not the feature, not the infrastructure, not a placeholder for it. See Section 11.
6. **If documentation conflicts, the conflict must be raised, not silently resolved.** If this document appears to disagree with `ROLE-PERMISSION-MATRIX.md`, `MULTI-TENANCY.md`, or `AUTH-AND-AUTHORIZATION.md`, that's a flag to raise to the product owner, not something to quietly pick a side on.

---

## Current Version Scope

This is Syncora's **first build** — a genuine from-scratch implementation (no prior codebase to inherit from; see the engineering plan's Day-1 assumptions). There is no "V1 vs V1.5" split in this version: the confirmed product decision is that **all confirmed modules (core academic/operational modules plus Library, Fees, Transport, Hostel, Messages, and Mentor Connect) are built together, in parallel**, not staged into later phases. "Current version" in this document means exactly that combined scope — not a trimmed-down MVP subset of it.

What belongs in this version: everything in the Authoritative Module List marked **Category A**, built on the shared foundation (multi-tenancy, Auth/RBAC, Notification Engine).
What does not belong in this version: AI (Section 11, absolute), and anything marked **Category C — Future Scope** (Section 13) or **Category D — Requires Product Decision** (Section 14) until it is explicitly resolved and this document is updated.

---

## Confirmed Module List

Every module discovered across prior Syncora planning (product analysis, engineering plan, and the Role-Permission-Matrix) is listed below, reconciled where naming overlapped, and classified.

**Category legend:** **A** = Confirmed In Scope · **B** = Confirmed Supporting Capability (required, but not a standalone nav module) · **C** = Future Scope · **D** = Requires Product Decision · **E** = Explicitly Out of Scope

| # | Module | Category | Current Version Status | Primary Users | Notes |
|---|---|---|---|---|---|
| 1 | Dashboard (Student / Faculty / Institution Admin views) | A | Confirmed In Scope | All roles (role-specific view each) | Three distinct dashboards, not one shared UI — confirmed, load-bearing decision |
| 2 | Profile | A | Confirmed In Scope | All roles | Personal + permitted-editable fields per role |
| 3 | Authentication | B | Confirmed Supporting Capability | All roles | Platform-wide mechanism (login/session/tokens), not a navigable "module" in the UI sense |
| 4 | Registration / Institutional Registration | A | Confirmed In Scope | Institution Admin (registers users), Super Admin (onboards institutions) | |
| 5 | User Management | A | Confirmed In Scope | Institution Admin (own institution), Super Admin (Institution Admin accounts) | |
| 6 | Institution Management | A | Confirmed In Scope | Super Admin | Platform-level: creating/configuring/suspending institutions |
| 7 | Organization Management | A | Confirmed In Scope | Institution Admin | Institution's own configuration (distinct from #6 — see reconciliation note below) |
| 8 | Academic Structure (Departments, Programs/Courses, Classes, Subjects) | A | Confirmed In Scope | Institution Admin (manage), Faculty/Student (read, scoped) | One module with four structural submodules, not four separate modules |
| 9 | Calendar | A | Confirmed In Scope | All roles | Central calendar aggregating classes/exams/events/holidays |
| 10 | Timetable / Smart Timetable | A | Confirmed In Scope | Institution Admin (manage), Faculty/Student (view, scoped) | Rule-based scheduling + conflict detection; explicitly **not** AI-generated (see Section 11) |
| 11 | Events | A | Confirmed In Scope | Institution Admin (manage), Faculty (propose, per approval) | Feeds the Calendar |
| 12 | Tasks | A | Confirmed In Scope | Institution Admin, Faculty | |
| 13 | Attendance | A | Confirmed In Scope | Faculty (mark, assigned scope), Student (view own), Institution Admin (oversight) | Faculty marking/correction window is confirmed: T through end of T+2 (the "T+2 Rule") — see the Attendance module scope definition |
| 14 | Assignments | A | Confirmed In Scope | Faculty (create/grade, assigned scope), Student (submit) | |
| 15 | Exams | A | Confirmed In Scope | Institution Admin (schedule), Faculty (assigned), Student (view) | |
| 16 | Results | A | Confirmed In Scope | Faculty (enter, assigned scope), Institution Admin (publish/oversight), Student (view own) | |
| 17 | Notices | A | Confirmed In Scope | Institution Admin, Faculty (scoped), Student/all (view) | |
| 18 | Notifications | B | Confirmed Supporting Capability | All roles | The Notification Engine is a platform capability every other module feeds into — not itself a navigable content module. **Now also confirmed to carry current-version messaging functionality (see #28, Messages)** — the engine's architecture must remain decoupled enough that a standalone Chat/Inbox module can be extracted later without disrupting existing Notification Engine functionality, APIs, database architecture, workflows, or module boundaries. |
| 19 | People (Directory) | A | Confirmed In Scope | All roles (scoped visibility) | |
| 20 | Approvals | A | Confirmed In Scope | All roles (submit/review per role) | The generic, reusable Approval Engine providing approval-workflow processing consumed by **Leave Management (#34)**, Hostel, Transport, Fees exceptions, and Events. The Approvals module owns approval-routing logic only — it does not own or absorb the domain-specific business logic, records, or data of the modules that consume it (see the Leave Management scope definition below for how this separation applies). |
| 21 | Reports | A | Confirmed In Scope | Faculty (own scope), Institution Admin, Super Admin | |
| 22 | Settings | A | Confirmed In Scope | All roles | Personal preferences (all roles) + institution/platform configuration (admins) |
| 23 | Help & Support | A | Confirmed In Scope | All roles | Present in the confirmed sidebar/navigation module set |
| 24 | Library | A | Confirmed In Scope | All roles (scoped) | Reinstated — see Non-Negotiable Preservation Rules, Section 9 |
| 25 | Fees | A | Confirmed In Scope | Student, Institution Admin | Reinstated |
| 26 | Transport | A | Confirmed In Scope | Student, Institution Admin | Reinstated |
| 27 | Hostel | A | Confirmed In Scope | Student, Institution Admin | Reinstated |
| 28 | Messages | B | **Confirmed — Resolved.** Current-version messaging is handled entirely through the Notification Engine (#18); no standalone module in this version | Confirmed as a capability delivered via Notifications; a standalone module is explicitly Future Scope | Reinstated as a capability, not a standalone module, for the current version. **Standalone Chat/Inbox subsystem is Future Scope** — see Future Scope table. The Notification Engine must not be architecturally coupled in a way that prevents extracting a dedicated Chat/Inbox module later (see the Notifications supporting-capability note below). |
| 29 | Mentor Connect | A | Confirmed In Scope | Student, Faculty, Institution Admin | Reinstated |
| 30 | Role Management | B | Confirmed Supporting Capability | Institution Admin, Super Admin | RBAC mechanism underlying User Management, not a separate nav destination |
| 31 | Permission Management | B | Confirmed Supporting Capability | Institution Admin, Super Admin | Same as above — governed by `ROLE-PERMISSION-MATRIX.md` |
| 32 | Super Admin Portal | A | Confirmed In Scope | Super Admin | Explicitly confirmed as its own separate portal, not a view inside the Institution Admin experience |
| 33 | AI Assistant / AI features (any form) | E | **Explicitly Out of Scope** | N/A | See Section 11 — absolute exclusion for this version |
| 34 | Leave Management | A | Confirmed In Scope | Faculty, Management/Staff, Institution Admin | **Standalone module** (newly confirmed) — owns leave-specific business logic, records, types, policies, balances, and history. Uses the generic Approvals Engine (#20) for approval processing, but is not reduced to an Approvals workflow. **Students explicitly excluded** — see the Leave Management module scope definition and Section "Student Exclusion Boundary" below. |

**Reconciliation note (#6 vs #7):** "Institution Management" and "Organization Management" appeared as separate items in prior planning. They are reconciled here as: **Institution Management** = Super Admin's platform-level authority to create/configure/suspend institutions (tenants); **Organization Management** = an Institution Admin's authority to configure their *own* institution (branding, policies, structure) from inside their own tenant. These are not duplicates — they are the same underlying concept exercised at two different scopes (platform vs. tenant), consistent with the platform/institution authority split established in `ROLE-PERMISSION-MATRIX.md`.

**Module vs. Submodule vs. Feature vs. Supporting Capability, applied:**
- **Module** — a distinct area of functionality with its own scope and (usually) its own navigation entry: Attendance, Fees, Library, etc.
- **Submodule** — a structural part of a module: Departments/Programs/Classes/Subjects are submodules of Academic Structure, not four separate modules.
- **Feature** — a capability within a module: "Mark Attendance," "Publish Results," "Generate Report" are features inside their respective modules, not modules themselves.
- **Supporting Capability** — required, cross-cutting infrastructure that other modules depend on but that isn't itself something a user "navigates to" as content: Authentication, Notifications, Role/Permission Management.
- **Workflow** — a cross-module process: the Approval Workflow (Section 8 of `ROLE-PERMISSION-MATRIX.md`) spans the Approvals module plus whichever module the request originated from (Leave Management, Hostel, Transport, Fees).

---

## Module Scope Definitions

For every **Category A** module, the confirmed scope, boundary, explicit exclusions, and dependencies. (Category B supporting capabilities are covered in their own short entries at the end of this section, since they don't carry the same "in scope / not included" shape as content modules.)

### Dashboard
- **In Scope:** Three role-specific dashboards (Student, Faculty, Institution Admin) as separately designed screens — see the confirmed dashboard spec.
- **Boundaries:** Each role sees only their own dashboard type. No shared/generic dashboard, no cross-role dashboard access.
- **Explicitly Not Included:** AI-generated insights or proactive nudges (e.g., "leave now, class starts in 20 minutes") — that's future-scope AI, not a current-version dashboard feature.
- **Dependencies:** Attendance, Assignments, Exams, Results, Notices, Approvals, Calendar (each dashboard pulls summary data from these).

### Profile
- **In Scope:** View/edit of own permitted fields per role; Institution Admin management of users' institution-controlled fields.
- **Boundaries:** Role-based field-level edit permissions per `ROLE-PERMISSION-MATRIX.md`.
- **Explicitly Not Included:** Social/public profile features beyond what's needed for institutional identity.
- **Dependencies:** User Management, Authentication.

### Registration / Institutional Registration
- **In Scope:** Institution Admin registering/inviting users into their institution; Super Admin onboarding new institutions.
- **Boundaries:** Institution Admin can only register into their own `organization_id`; only Super Admin creates new institutions.
- **Explicitly Not Included:** Public self-service institution sign-up without Super Admin verification (unless explicitly confirmed later).
- **Dependencies:** Institution Management, User Management, Authentication.

### User Management
- **In Scope:** Institution Admin managing users (create/edit/deactivate) within their institution; Super Admin managing Institution Admin accounts. **Confirmed decision — Dynamic Designation & Independently Managed Responsibilities (generalized beyond Faculty):** Institution Admin can set and update any user's **designation/title** (e.g., Assistant Professor → Associate Professor → Professor; or Registrar, Principal, Dean, Director, or other institution-defined positions) at any time without deleting/recreating the account, and independently assign or remove **additional institutional responsibilities** (e.g., HOD, Dean, Director, or other institution-defined leadership/administrative responsibilities) without affecting the designation. Both designation values and responsibility types must be institution-definable, not hardcoded to a fixed list — the system must support custom, institution-specific positions and responsibilities alongside the common examples (Chancellor, Vice Chancellor, Pro Vice Chancellor, Registrar, Principal, Dean, Director, HOD, Professor/Associate Professor/Assistant Professor, and institution-defined Staff positions). **Retaining historical/auditable information about designation and responsibility changes is expected, consistent with the general audit-logging principle** (see Data Boundaries / `ROLE-PERMISSION-MATRIX.md` Section 17.6).
- **Boundaries:** Strict tenant isolation — see `MULTI-TENANCY.md`. Designation and additional-responsibility changes are Institution Admin actions scoped to their own institution, same as any other User Management action. A user's designation and their additional responsibilities are stored and managed as **separate, independent attributes** — changing one must never require changing, clearing, or recreating the other. Removing an additional responsibility (e.g., HOD) must not affect the designation, and vice versa; the UI/data representation should be able to display both together (e.g., "Professor" + "HOD") or the designation alone once a responsibility is removed. **Critically: none of these designations or responsibilities — including Chancellor, Vice Chancellor, Pro Vice Chancellor, Registrar, Principal, Dean, Director, or HOD — automatically grant any application-level System Role, permission, or scope.** A designation/title is an organizational label only; what a person can actually do in Syncora is governed exclusively by their assigned System Role, Permission, Scope, and any explicit Delegated Authority — see the new "Organizational Structure & RBAC Architecture" section below for the full principle.
- **Explicitly Not Included:** Super Admin directly managing individual Student/Faculty accounts (that authority belongs to Institution Admin). A hardcoded, closed list of designations/responsibilities that institutions cannot extend. Treating HOD, Dean, Director, Chancellor, Vice Chancellor, Pro Vice Chancellor, Registrar, or Principal as automatic top-level platform roles or as automatically equivalent to Institution Admin — see the Role Boundaries section and the new Organizational Structure & RBAC Architecture section.
- **Dependencies:** Institution Management, Role Management, Authentication, Academic Structure (department/unit association for HOD-type and other unit-leadership responsibilities, where applicable).

### Institution Management
- **In Scope:** Super Admin creating, configuring, and suspending/offboarding institutions.
- **Boundaries:** Platform-level only — Institution Admin does not have this authority for their own institution beyond their own configuration (see Organization Management).
- **Explicitly Not Included:** Automated institution onboarding without Super Admin verification (unless later confirmed).
- **Dependencies:** None upstream (this is close to the root of the tenant hierarchy).

### Organization Management
- **In Scope:** Institution Admin configuring their own institution's settings, branding, and policies.
- **Boundaries:** Scoped strictly to the Institution Admin's own `organization_id`.
- **Explicitly Not Included:** Cross-institution configuration of any kind.
- **Dependencies:** Institution Management (an institution must exist before it can be configured).

### Academic Structure (Departments / Programs / Classes / Subjects)
- **In Scope:** Institution Admin managing the full structural hierarchy; Faculty/Student read access scoped to their own assignment.
- **Boundaries:** Faculty cannot view structure outside their assigned scope, even read-only.
- **Explicitly Not Included:** AI-assisted structure generation or optimization.
- **Dependencies:** Organization Management (structure lives inside an institution).

### Calendar
- **In Scope:** Central aggregation of classes, exams, events, holidays, and deadlines; feeds the Notification Engine on changes.
- **Boundaries:** Personal calendar items are Own-scope; institutional events are Institution-Admin/Faculty-managed per role.
- **Explicitly Not Included:** External calendar sync (Google Calendar, Outlook) unless explicitly confirmed later.
- **Dependencies:** Timetable, Events, Exams, Notifications.

### Timetable / Smart Timetable
- **In Scope:** CRUD scheduling, rule-based conflict detection (teacher/room/section/time), room allocation, drag-and-drop editing.
- **Boundaries:** Institution Admin owns authorship; Faculty/Student have view-only access to their own scope.
- **Explicitly Not Included:** **AI-based automatic conflict-free generation ("AI Timetable Optimizer") is explicitly excluded from this version — see Section 11.** The rule-based, human-edited version is what's in scope.
- **Dependencies:** Academic Structure, Notification Engine.

### Events
- **In Scope:** Institutional events distinct from regular class sessions; Faculty can propose per approval, Institution Admin approves/manages.
- **Boundaries:** Feeds the same central Calendar; does not duplicate calendar data.
- **Explicitly Not Included:** Public/external event ticketing or registration systems.
- **Dependencies:** Calendar, Approvals, Notifications.

### Tasks
- **In Scope:** Personal/assigned task tracking for Institution Admin and Faculty (Student inclusion is a smaller open question — see Section 14).
- **Boundaries:** Own-scope by default; Institution Admin can assign tasks to Faculty/staff.
- **Explicitly Not Included:** Full project-management tooling (dependencies, Gantt charts, etc.) — this is lightweight task tracking, not a PM suite.
- **Dependencies:** User Management.

### Attendance
- **In Scope:** Faculty marking attendance for assigned classes; Student viewing own record; Institution Admin oversight/override.
- **Boundaries — Confirmed Faculty Marking & Correction Window (T+2 Rule):** Faculty may **mark** attendance that was never created, and **correct** attendance that was already marked, for a class from the Attendance Date (T) through the end of T+2 (i.e., T, T+1, and T+2 are all within the window — T+2 counts *inclusive* of the Attendance Date as the starting point, not "two days after T"). This single rule governs both actions identically:
  - **Marking** (creating a record that doesn't yet exist) — allowed on T, T+1, or T+2. A Faculty member who forgot to mark attendance on T can still create the missed record on T+1 or T+2.
  - **Correcting** (editing a record that already exists) — allowed on T, T+1, or T+2, using the same window as marking.
  - **Example (Attendance Date = 9 Sep):** 9 Sep (T) — mark/correct allowed. 10 Sep (T+1) — mark missed attendance or correct, allowed. 11 Sep (T+2) — mark missed attendance or correct, allowed. 12 Sep (T+3) — **locked**; Faculty can no longer mark or correct.
  - **After T+2 (starting T+3):** the attendance record is **read-only for Faculty** — no marking, no correction. Any further change requires an authorized administrative workflow (Institution Admin override, audit-logged per Section 14 of `ROLE-PERMISSION-MATRIX.md`) — this is the existing Institution Admin override capability, now with its trigger condition precisely defined as "any change requested at or after T+3."
  - **Cutoff time:** the window closes at **end of day on T+2** (i.e., the lock takes effect at the start of T+3). No existing Syncora requirement specifies institution timezone handling or a server-side "end of day" definition for this cutoff — **flagged separately below as a smaller, still-open implementation detail; it does not affect or reopen the confirmed T+2 day-count rule itself.**
  - This is a **confirmed, non-configurable rule** for the current version — not a per-institution setting, not a TBD default. It replaces the prior "exact duration TBD" placeholder.
- **Explicitly Not Included:** AI attendance prediction, AI behavioral pattern analysis — explicitly future scope (Section 11). A configurable/per-institution attendance window (the T+2 rule is fixed, not a setting).
- **Dependencies:** Academic Structure, Timetable, Notifications.

### Assignments
- **In Scope:** Faculty creating/grading assignments for assigned classes; Student submitting.
- **Boundaries:** Faculty scoped to assigned classes only; Students edit only their own pre-deadline submission.
- **Explicitly Not Included:** AI-assisted grading, AI plagiarism detection, AI-generated feedback.
- **Dependencies:** Academic Structure, Notifications.

### Exams
- **In Scope:** Exam scheduling, room/seating, invigilator assignment — administered by Institution Admin, scoped visibility for Faculty/Student.
- **Boundaries:** Distinct from Results (grading outcomes) — this module is administration/logistics only.
- **Explicitly Not Included:** AI-based seating optimization or scheduling.
- **Dependencies:** Academic Structure, Timetable, Notifications.

### Results
- **In Scope:** Faculty entering marks for assigned classes; Institution Admin publish authority/oversight; Student viewing own published results.
- **Boundaries:** Students never see unpublished results; post-publish corrections are Institution-Admin-only and audit-logged.
- **Explicitly Not Included:** AI result analysis, AI-generated performance predictions.
- **Dependencies:** Exams, Assignments, Notifications.

### Notices
- **In Scope:** Institution Admin (institution-wide), Faculty (class/department-scoped) creating and publishing notices.
- **Boundaries:** Faculty notices scoped to their own class/department by default.
- **Explicitly Not Included:** AI-generated notice content/summarization.
- **Dependencies:** Notifications.

### People (Directory)
- **In Scope:** Role-scoped directory browsing — Student (own class/section peers, limited fields), Faculty (assigned classes + colleagues), Institution Admin (full institution directory).
- **Boundaries:** Exact field-level privacy for student-to-student visibility is a smaller open item — see Section 14.
- **Explicitly Not Included:** Public/searchable-outside-institution directory of any kind.
- **Dependencies:** User Management.

### Approvals
- **In Scope:** The generic, reusable Approval Engine providing approval-routing/processing for **Leave Management**, Hostel, Transport, Event, and Fee-exception requests.
- **Boundaries:** Approval separation enforced — no role approves its own request. The Approvals module owns approval-routing logic only; it does **not** own or absorb any consuming module's domain-specific data or business logic (e.g., leave balances/types/policies belong to Leave Management, not to Approvals).
- **Explicitly Not Included:** Complex multi-stage/conditional approval chains beyond what's documented in the Approval Workflow Matrix, unless confirmed. Leave Management is **not** to be reduced to "just an Approvals workflow" — it is a standalone module that consumes this engine (see below).
- **Dependencies:** Notifications, and whichever source module (Leave Management/Hostel/Transport/Fees/etc.) originated the request.

### Leave Management
*(Newly confirmed standalone module — Category A.)*
- **In Scope:** Leave request creation and submission; Faculty leave applications; Staff/Management leave applications; configurable leave types; institution-defined leave policies; leave balance tracking where applicable; leave history; leave request status tracking; approval/rejection routed through the generic Approvals Engine; authorized-approver workflows; leave notifications; leave-related reporting for authorized users; institution-level leave administration.
- **Module Ownership:** Leave Management owns leave-specific business logic, leave records, leave types, leave policies, leave balances, leave history, and leave-specific reporting. The generic **Approvals Engine** (above) owns reusable approval-routing only and must not duplicate or absorb this domain logic — the two remain architecturally separate even though they work together (see the Leave event flow: `Leave Management → Leave Request Created → Approvals Engine → Authorized Approver → Approved/Rejected → Leave Management updates status, history, and balance`).
- **Boundaries — Role scope:**
  - **Faculty:** apply for leave; view own leave balance (where applicable); view own leave history; view own leave request status.
  - **Management/Staff:** apply for leave per assigned role/permissions; view own leave information; participate in approvals only where explicitly authorized. *(See the Requires Product Decision entry on Staff/Management role representation — this does not create a new confirmed role.)*
  - **Institution Admin:** configure institution-level leave policies and leave types; manage leave records within their own institution; view institution-level leave reporting; approve/manage leave requests only where authorized by the approval workflow; strictly scoped to their own `organization_id`.
  - **Super Admin:** must not automatically have access to individual Faculty/Staff leave records across institutions; platform-level aggregate reporting may be permitted consistent with existing Super Admin data boundaries; any deeper access must follow the existing controlled, audited support-access model (see `ROLE-PERMISSION-MATRIX.md` Section 13).
- **Student Exclusion Boundary (non-negotiable):** Students must **not** have access to Leave Management — no leave balance, no employee leave types, no employee leave policies, no employee leave approval workflow. Students are not employees. Student holidays, festival holidays, semester breaks, academic breaks, and institution closures belong to **Calendar / Academic Calendar / institutional scheduling**, not Leave Management. Do not introduce student leave functionality unless a separate future product decision explicitly changes this boundary.
- **Explicitly Not Included:** Payroll, salary processing, leave encashment, HR recruitment, employee performance management, employee onboarding beyond Syncora's existing User Management, attendance/payroll integration, or any other full-HRMS functionality — Leave Management must not silently expand into a general HR system. Also excluded: AI-based leave/absence prediction (see the AI Boundary section — unaffected by this update).
- **Dependencies:** User Management, Organization Management, Approvals Engine, Notifications, Calendar, Reports. *(See the updated Module Interdependency Map below.)*

#### Faculty Leave Impact on Timetable & Student Notifications
*(Newly confirmed cross-module behavior — clarifies where responsibility sits when a Faculty member's approved leave affects scheduled lectures. This is a coordination rule between three already-confirmed modules, not a new module.)*

- **Ownership split (must not blur):**
  - **Leave Management owns:** leave requests, leave approval status, leave dates, leave policies, leave balances, leave records.
  - **Timetable / Smart Timetable owns:** scheduled lectures, lecture cancellation, lecture substitution, substitute-Faculty assignment, room allocation, schedule changes, timetable updates. **Leave Management must not directly manage timetable entries**, and Timetable must remain independently capable of handling substitution for reasons unrelated to leave (emergency absence, unavailability, administrative changes) — substitution is not exclusively a Leave-Management-triggered event.
  - **Notification Engine owns:** detecting the notification-triggering event, resolving the precisely affected Students, delivering the notification, and notification status/delivery records.
  - **Calendar owns:** displaying the resulting academic-schedule changes where applicable.
- **In Scope:** Faculty leave impact detection; identifying affected lectures/sections/students/rooms/timetable entries; lecture cancellation; lecture substitution; substitute-Faculty assignment; room reassignment; immediate student notifications; immediate notification *updates* when previously-communicated lecture details subsequently change (substitute changes, room changes, timing changes, cancellation); resulting Timetable and Calendar updates.
- **Notification content and privacy boundary:** affected Students must receive only the operational schedule impact — Faculty/Professor name, date, original and/or new lecture time, subject/course, class/section, room, and status (Cancelled / Pending substitution / Substituted). Students must **never** receive medical information, personal reasons for leave, leave documents, leave balance information, or internal approval details.
- **Notification targeting:** notifications must be precisely scoped to only the Students actually enrolled in the affected class/section/subject — never broadcast institution-wide or to unrelated departments/sections.
- **Delivery timing:** the Notification Engine must trigger the notification immediately after the relevant authorized action completes (leave approval affecting a lecture, or a substitution being created/updated) — **near-real-time**, event-driven delivery, not batched into daily summaries or dependent on a manual trigger or dashboard refresh. ("Near-real-time" rather than absolute "real-time" is the accurate framing here, since actual delivery still depends on push-notification service availability, the recipient's connectivity, and device availability — the functional requirement is that the system *triggers* the notification immediately upon the authorized change, not that delivery is instantaneous or guaranteed.)
- **Explicitly Not Included:** AI-based substitute-Faculty recommendations, AI timetable optimization, AI-based absence prediction, or any AI-generated scheduling decision — substitute assignment and scheduling decisions remain rule-based and/or manually performed by authorized users, consistent with Syncora's absolute AI exclusion (see the AI Boundary section — unaffected by this update).
- **Dependencies:** Leave Management (leave-approval trigger), Timetable/Smart Timetable (substitution/cancellation logic), Notification Engine (delivery), Calendar (resulting display).

### Reports
- **In Scope:** Institution-level reporting for Institution Admin; own-scope performance reports for Faculty; platform/cross-institution aggregate reporting for Super Admin.
- **Boundaries:** Super Admin's cross-institution reporting is aggregate/statistical, not raw institution-level data access.
- **Explicitly Not Included:** AI-powered analytics, predictive reporting, natural-language report generation.
- **Dependencies:** Attendance, Assignments, Exams, Results, Fees (as data sources).

### Settings
- **In Scope:** Personal preferences (all roles); institution configuration (Institution Admin); platform configuration (Super Admin).
- **Boundaries:** Scoped per role per the reconciliation note above (Settings vs. Organization Management vs. Institution Management).
- **Explicitly Not Included:** N/A — this is a boundary-drawing module by nature; its explicit exclusions are captured in the reconciliation note.
- **Dependencies:** Authentication.

### Help & Support
- **In Scope:** In-app help/support access for all roles, per the confirmed sidebar/navigation module list.
- **Boundaries:** Content and support-ticket routing scope is a smaller open item — see Section 14 if a support-ticketing system (vs. static help content) is intended.
- **Explicitly Not Included:** Live chat support infrastructure unless explicitly confirmed.
- **Dependencies:** None significant.

### Library
- **In Scope:** Catalog browsing (all roles), borrowing/renewal/reservation (Student/Faculty), catalog and issue/return management (Institution Admin).
- **Boundaries:** No separate Librarian role exists currently — Institution Admin holds this authority (see `ROLE-PERMISSION-MATRIX.md` Section 15 for the potential future role).
- **Explicitly Not Included:** AI-based book recommendations.
- **Dependencies:** User Management, Notifications (due-date reminders).

### Fees
- **In Scope:** Student viewing/paying own fees; Institution Admin configuring fee structure, verifying payments, approving exceptions/refunds.
- **Boundaries:** Faculty has no access to this module. Super Admin sees aggregate/platform reporting only, not individual records, by default.
- **Explicitly Not Included:** AI-based fee-default risk prediction or automated collections.
- **Dependencies:** User Management, Approvals (for exceptions/refunds), Notifications.

### Transport
- **In Scope:** Student viewing own route; Institution Admin managing routes, vehicles, and student assignment.
- **Boundaries:** Institution-scoped; no cross-institution route sharing.
- **Explicitly Not Included:** AI-based route optimization.
- **Dependencies:** User Management, Notifications (delay/change alerts).

### Hostel
- **In Scope:** Student applying for accommodation; Institution Admin approving, allocating, and managing rooms.
- **Boundaries:** Assumed student-facing only unless Faculty accommodation is explicitly confirmed (see Section 14).
- **Explicitly Not Included:** AI-based room-matching/allocation optimization.
- **Dependencies:** User Management, Approvals, Notifications.

### Mentor Connect
- **In Scope:** Institution Admin assigning mentors; Student/Faculty interacting within an assigned mentor-mentee relationship.
- **Boundaries:** Mentor assignment is Institution-Admin-only, not self-service.
- **Explicitly Not Included:** AI-based mentor-matching algorithms.
- **Dependencies:** User Management, Notifications (messaging functionality for Mentor Connect, like all current-version messaging, is delivered through the Notification Engine — see the Messages module scope note below).

### Super Admin Portal
- **In Scope:** A separate portal (not a view inside the Institution Admin experience) for Institution Management, cross-institution reporting, and platform configuration.
- **Boundaries:** Confirmed as architecturally separate — Super Admin authority does not automatically extend into an institution's internal academic/personal data (see `ROLE-PERMISSION-MATRIX.md` Section 13).
- **Explicitly Not Included:** Any AI-driven platform monitoring/anomaly detection.
- **Dependencies:** Institution Management, User Management, Reports.

**Supporting Capabilities (Category B) — brief scope notes:**
- **Authentication:** Login, session management, and tenant-aware backend authorization. Credential format, session transport, and provider are pending architecture approval. Required before any module functions; not itself a navigable module.
- **Notifications:** The Notification Engine — event detection, affected-user resolution, channel delivery (push/email/SMS). Every content module above feeds into it; it has no independent "scope" beyond serving those modules. **Now also confirmed as the current-version home for messaging functionality (see Messages, below).**
- **Messages:** *(Confirmed decision — resolved from the prior "Requires Product Decision" status.)* For the current version, messaging-related functionality (e.g., Student↔Faculty, Institution Admin broadcast, Mentor Connect communication) is handled entirely **through the existing Notification Engine** — there is no standalone Chat or Inbox subsystem in this version. **Student-to-student direct messaging is explicitly out of scope for the current version** (confirmed, not pending — see Explicitly Out of Scope) and must not be introduced as a Student Chat, Student Inbox, or peer-to-peer messaging feature. This means Messages has no independent data model, screens, or API surface beyond what the Notification Engine already provides. A dedicated Chat/Inbox module — which may support richer person-to-person communication, including potentially student-to-student, subject to a future formal scope decision — is planned for a **future version** (see Future Scope) — the Notification Engine's architecture must be designed so that module can be introduced later without disrupting existing Notification Engine functionality, APIs, database architecture, user workflows, or module boundaries. In practice this means: do not hardcode messaging-specific logic in a way that assumes it will never be extracted, and do not build real-time direct-messaging infrastructure now (that is explicitly future scope, not current). Do not accidentally describe or implement Notification Engine functionality as a general-purpose chat system.
- **Role Management / Permission Management:** The RBAC mechanism defined in `ROLE-PERMISSION-MATRIX.md`. Implemented as infrastructure supporting User Management, not a separate feature area.

---

## Module Interdependency Map

```
Institution Management (Super Admin)
        │
        ▼
Organization Management (Institution Admin)
        │
        ▼
User Management ──────────────┐
        │                      │
        ▼                      ▼
Academic Structure      Role/Permission Management
(Departments/Programs/         │
 Classes/Subjects)             ▼
        │              Authentication (cross-cutting,
        │               required by every module)
        ▼
Timetable / Smart Timetable
        │
        ├──────────────┬───────────────┬──────────────┐
        ▼              ▼               ▼              ▼
   Attendance     Assignments        Exams          Events
        │              │               │              │
        │              │               ▼              │
        │              │            Results            │
        │              │               │              │
        └──────────────┴───────┬───────┴──────────────┘
                                ▼
                     Notifications (platform capability —
                      every module above feeds it)
                                │
                                ▼
                    Calendar ── People ── Notices ── Reports

Independent-but-parallel operational modules (each depends on
User Management + Notifications, not on each other):
   Library    Fees    Transport    Hostel    Mentor Connect    Leave Management**

Messages*, for the current version, is not an independent module — it is
delivered entirely through Notifications, with no separate data model
or API surface of its own.

Approvals is a cross-cutting workflow engine consumed by:
   Leave Management, Hostel, Transport, Fees (exceptions), Events

*Messages' architecture is now confirmed (previously unresolved): current-
 version messaging lives entirely inside the Notification Engine. A
 standalone Chat/Inbox module is Future Scope — see the Future Scope
 table — and the Notification Engine must remain decoupled enough to
 support extracting it later without disruption.

**Leave Management also depends on Organization Management (institution-
  level leave policy configuration), the Approvals Engine (approval
  routing), and Calendar/Timetable for the cross-module notification
  flow below — it is not merely "another Approvals workflow."
```

**Faculty Leave → Timetable → Notification flow (newly confirmed, cross-module):**

```
Leave Management
        │
        ▼
Faculty Leave Approved
        │
        ▼
Timetable / Smart Timetable
        │
        ├── Identify affected lectures/sections/students/rooms
        │
        ├── Cancel lecture   (if no substitute yet)
        │
        ├── Reschedule lecture
        │
        └── Assign Substitute Faculty
                 │
                 ▼
          Notification Engine
                 │
                 ▼
          Concerned Students only (precisely targeted,
          operational details only — see the Leave
          Management module scope above for the full
          privacy boundary and notification-content rules)
```

Timetable remains independently capable of handling substitution for reasons unrelated to leave (emergency absence, faculty unavailability, administrative changes) — this flow is Leave Management *triggering* Timetable's existing substitution capability, not Leave Management owning it.

**Upstream dependencies** (must exist first): Institution Management → Organization Management → User Management → Academic Structure → everything else.
**Downstream dependencies** (depend on the module in question): Timetable depends on Academic Structure; Attendance/Assignments/Exams depend on Timetable + Academic Structure; Results depends on Exams/Assignments; Reports depends on Attendance/Assignments/Exams/Results/Fees/Leave Management as data sources; Leave Management's approval step depends on the Approvals Engine; Leave-driven Timetable changes depend on the Notification Engine for student-facing delivery.

---

## Parallel Development Rules

**Ownership Boundaries:** whoever is building a module (Library, Fees, Transport, etc.) works within that module's service/controller/screen boundaries and does not modify another module's code to "fix" something unless the fix is in a shared foundation piece (guards, shared services) — and even then, changes to shared foundation code should be flagged, not silently pushed.

**Shared Data Boundaries:** shared entities (Organization, User, Role, Permission, Department, AcademicSession) follow the canonical schema defined in `DATA-MODEL.md` / `SCHEMA-CONVENTIONS.md`. No module defines its own copy of a shared entity or bypasses the shared repository-layer tenant filter.

**Interface Boundaries:** modules communicate through defined API contracts (`API-CONVENTIONS.md`) and the shared Notification Engine — not through direct database access into another module's tables, and not through ad hoc direct function calls that skip the service layer.

**Scope Boundaries:** a developer or agent working on one module must NOT:
- Remove another module from the codebase, navigation, or this document.
- Rewrite unrelated modules "while they're in there."
- Add functionality not listed as Category A for their module.
- Introduce a new architectural pattern (a new state management approach, a new auth mechanism, a new data-access pattern) without approval — consistency across 29+ modules is what makes parallel development safe.

**Leave Management specifically** — the implementation team/agent for this module must NOT:
- Duplicate the generic Approvals Engine's routing logic inside Leave Management.
- Create a separate authentication mechanism.
- Bypass tenant isolation.
- Access another module's database tables directly (notably Timetable's tables — Leave Management triggers Timetable's substitution logic through a defined contract, it does not write to Timetable's data directly).
- Invent HR or Payroll functionality.
- Introduce Student Leave Management in any form.

Leave Management should communicate through defined API contracts, shared services where officially defined, the generic Approvals Engine, and the Notification Engine — the same integration pattern every other operational module follows.

**Integration Boundaries:** all modules must remain compatible with the shared foundation at all times — a module's implementation cannot assume a different tenant model, a different auth mechanism, or a different notification pattern than what's documented in the foundation docs.

---

## Non-Negotiable Scope Preservation Rules

A module must **NOT** be considered removed, cut, or deprioritized because:
- Its UI has not yet been built.
- Its backend has not yet been implemented.
- Another team/agent is currently working on it.
- It is not currently visible in the navigation being actively tested.
- Its requirements are still being refined.
- It depends on another module that isn't finished yet.

**If a confirmed (Category A) module is incomplete: keep it in scope, mark it as pending implementation, do not remove it from this document, the navigation plan, or the codebase's intended structure.** This explicitly applies to Library, Fees, Transport, Hostel, and Mentor Connect — these were previously removed once already in earlier product discussion and then explicitly reinstated; they must not be silently dropped a second time under the guise of "focusing on the core modules first," since the confirmed decision is that everything builds in parallel, not staged. **Messages** is likewise preserved as a confirmed capability — now resolved to be delivered through the Notification Engine for the current version, per the confirmed decision — and must not be silently expanded into a standalone Chat/Inbox subsystem, nor silently dropped as a capability, before that future-scope decision is made. **The same protection now applies to Leave Management**, newly confirmed as a standalone module: it must not be quietly folded back into "just an Approvals workflow," and its student-exclusion boundary must not be silently loosened by treating it as a general-purpose absence/holiday feature for all roles.

---

## Scope Creep Prevention

Developers and implementation agents must **NOT** add, without explicit product confirmation and an update to this document first:
- Generic campus/college/ERP management features "because other platforms have them" (e.g., a generic HR/Payroll module, a generic CRM, a generic inventory system beyond Library's own catalog).
- Additional modules not listed in the Confirmed Module List.
- New user roles beyond Student, Faculty, Institution Admin, Super Admin (see Section 15 and the Future Roles list in `ROLE-PERMISSION-MATRIX.md`).
- New workflows beyond those in the confirmed Approval Workflow Matrix.
- New infrastructure layers (message queues beyond what's already planned for notifications, new databases, new external service integrations) without approval.
- "Smart"/automated behavior that isn't rule-based per the confirmed Smart Timetable spec (i.e., anything that would actually require a model rather than explicit business rules) — this now explicitly includes substitute-Faculty assignment: it must remain rule-based and/or manually performed, never an AI-generated recommendation.
- Leave Management expanding into a full HRMS — payroll, salary processing, leave encashment, HR recruitment, employee performance management, or attendance/payroll integration are not automatically included just because Leave Management is now confirmed as standalone.
- Any AI functionality whatsoever — see below.

---

## AI Boundary — Explicitly Out of Scope

> **AI is out of scope for this version — do not implement AI Assistant, AI Timetable Optimizer, LLM/RAG/agents/vector DB/AI-specific tables or endpoints. Design for structured data; do not build AI.**

This statement is absolute and appears verbatim, unmodified, per the confirmed product decision.

**Explicit AI Exclusions (do not implement):**
AI Assistant · AI Chatbot · AI Timetable Optimizer · AI Scheduling Engine · Large Language Models · LLM integrations · RAG systems · Retrieval-Augmented Generation · AI agents · Autonomous agents · Agent orchestration · Vector databases · Vector embeddings · Embedding pipelines · AI-specific database tables · AI-specific API endpoints · Prompt storage systems · Conversation memory systems for AI · AI recommendation engines · AI-generated academic recommendations · AI-powered analytics · AI prediction models · AI automation agents · AI-specific background processing · AI model infrastructure.

**Prohibited Indirect AI Infrastructure (do not implement, even as "harmless" preparation):**
AI-ready infrastructure built ahead of need · AI placeholders · unused AI services · empty AI API routes · future AI database tables · vector fields added "just in case" · LLM service abstractions · prompt management infrastructure · agent frameworks. **The current system must not contain dormant AI infrastructure of any kind.**

**Structured Data Requirement (what IS acceptable and expected):** well-designed relational data models, clear entity relationships, structured academic/timetable/attendance/assignment/event data, clean API contracts, clean service boundaries, and an extensible architecture where naturally appropriate — because good data design is good engineering regardless of AI, not because it's secretly AI preparation.

**Not Acceptable, specifically:** creating AI tables for future use, adding vector columns to any table, adding embedding pipelines, creating LLM service layers, adding AI endpoints, adding agent frameworks, adding prompt management systems — none of this belongs in the current version under any framing (defensive, exploratory, "just in case," or otherwise).

**Future AI Compatibility:** the current version should produce clean, structured, well-related data. That is sufficient preparation. Future AI capability will be a separate, explicitly-decided future version — not something the current build should reach toward.

---

## Explicitly Out of Scope

**AI:** everything listed in the AI Boundary section above, without exception.

**Billing & Commercial Functionality (MVP):** payment gateway integration, subscription management, billing/invoice screens, payment processing, subscription renewal/expiry logic, AMC management, payment-status workflows, plan-based access restrictions, recurring payment logic, and any plan/tier/subscription/payment fields on core entities — confirmed business direction exists (see the Business Model entry in Requires Product Decision and the Billing & Commercial Model principle in Architectural Boundaries), but none of this is implemented in the current version.

**Student-to-Student Messaging (confirmed):** direct peer-to-peer student messaging — Student Chat, Student Inbox, or any similar peer-to-peer messaging feature — is confirmed **out of scope for the current version**. This is a resolved decision, not a pending one: it may only be reconsidered via a separate, future, explicit scope decision. Current-version messaging (Student↔Faculty, Institution Admin broadcast, Mentor Connect communication) remains delivered entirely through the Notification Engine — see Messages (Confirmed Module List #28) and the Notifications supporting-capability note. Do not describe or implement Notification Engine functionality as a general-purpose chat system.

**Future Modules (not yet confirmed for any version, distinct from Category C items which ARE confirmed for a future version):** a Parent-facing app/portal (the Parent role itself is unresolved — see Section 14, not confirmed future scope, just unresolved), LMS integration, HR/Payroll modules, a generic CRM.

**Unconfirmed Features:** self-service public institution sign-up without Super Admin verification; external calendar sync (Google/Outlook); live chat support infrastructure; social/public profile features; complex multi-stage approval chains beyond the documented Approval Workflow Matrix.

**Infrastructure Not Required for Current Version:** microservices architecture (confirmed modular monolith is sufficient at this stage — see the engineering plan's architecture decision), Kubernetes, multi-region deployment, a general-purpose message bus beyond notification job coordination, or WhatsApp delivery. A Redis-backed notification queue remains a candidate pending architecture approval.

---

## Future Scope

| Feature / Module | Reason Deferred | Current Version Impact | Future Dependency |
|---|---|---|---|
| AI Assistant, AI Timetable Optimizer, and all other AI capabilities | Explicit product decision — AI excluded from current version entirely | None — no AI-adjacent scaffolding should exist now | Requires a working, structured current version to consume from later |
| **Standalone Chat/Inbox subsystem (and real-time direct-messaging infrastructure)** | **Confirmed decision** — current-version messaging must remain inside the Notification Engine; a dedicated Chat/Inbox module is planned for a future version | None on the current version — current messaging capability (see Messages, Confirmed Module List #28) already covers Student↔Faculty and admin-broadcast messaging through Notifications; **student-to-student messaging is confirmed out of scope for the current version regardless of this future item** | Requires the Notification Engine to remain architecturally decoupled enough to extract a dedicated module without disrupting existing APIs, database architecture, workflows, or module boundaries. Whether the future Chat/Inbox module includes student-to-student messaging is a **separate future scope decision**, not implied by this entry. |
| **Billing & Commercial Functionality** — payment gateway, subscription management, billing/invoice screens, payment processing, subscription renewal/expiry logic, AMC management, payment-status workflows, plan-based access restrictions, recurring payment logic | **Confirmed decision** — business direction (annual SaaS subscription, tiered, plus optional one-time implementation fees) is set, but MVP implementation is explicitly deferred to keep the current version billing-agnostic | None — no plan/subscription/payment fields exist anywhere in the current schema or business logic | Requires a separate `Subscription`/`Contract`-type entity attached externally to `organization_id`, introduced without redesigning core entities or modules (see the Billing & Commercial Model principle in Architectural Boundaries) |
| LMS Integration | Proposed in earlier roadmap discussion, never confirmed for current version | None | Requires stable Academic Structure and Assignments/Results modules |
| Parent-facing app/portal | Role itself unresolved (see Section 14) — this entry exists to record that a decision, if made in favor, would be future scope, not current | None | Requires resolution of the Parent role question first |
| Multi-region / enterprise-scale infrastructure | Premature at current team size and validation stage | None — modular monolith is the correct current architecture | Requires real usage/scale data to justify |
| Enterprise expansion (hospitals, NGOs, companies, government) | Confirmed as a long-term vision, not current-version work | None | Requires education-vertical product-market validation first |

Future scope items must not be implemented now, must not require dormant infrastructure now, and must not block current-version development.

---

## Requires Product Decision

| Item | What Is Known | What Is Missing | Temporary Boundary |
|---|---|---|---|
| Parent role | Appeared inconsistently in earlier planning; no dashboard/permissions ever defined | Whether it's an active role, a future role, or dropped entirely | Do not build any Parent-facing screens, roles, or permissions |
| Business model — commercial billing mechanics | **Business direction confirmed:** annual SaaS subscription (Standard/Professional/Enterprise) is the primary model, open to both Colleges and Universities regardless of institution type (tier depends on size/requirements, not category), plus optional one-time implementation/onboarding fees (data migration, configuration, training, integrations, institution-specific setup); Enterprise remains SaaS with custom annual pricing rather than a separate one-time-purchase model. | Exact pricing numbers, plan feature boundaries, and billing mechanics — none of this is an MVP concern; see the Billing & Commercial Model note below and the Future Scope table. | **MVP remains billing-agnostic regardless of the confirmed direction above** — do not build payment gateway, subscription management, billing/invoice screens, payment processing, subscription renewal/expiry logic, AMC management, payment-status workflows, plan-based access restrictions, or recurring payment logic. Do not add plan/tier/subscription/payment fields to any core entity. Feature access is governed entirely by RBAC (`ROLE-PERMISSION-MATRIX.md`), never by commercial tier. |
| Attendance cutoff-time mechanics (timezone / server "end of day" definition) | **Confirmed:** Faculty marking/correction window is T through end of T+2 (the "T+2 Rule"), non-configurable — see the Attendance module scope definition above. This is resolved and is *not* an open item. | Only the precise mechanics of "end of day" (institution local timezone vs. server timezone vs. UTC) for the T+2 cutoff moment | Implement using institution local time as the working assumption; confirm before launch. **This does not affect or reopen the T+2 day-count rule itself, which is fixed.** |
| Faculty result-publish authority | Confirmed Faculty enters marks | Whether Faculty can publish directly or must route through Institution Admin | Default to Institution-Admin-final-publish until confirmed otherwise |
| Refund dual-sign-off threshold (Fees) | Confirmed Institution Admin approves refunds | Whether a threshold requires escalation/dual sign-off | Single-approver default until confirmed |
| Super Admin support-access process (cross-institution) | Confirmed this needs to be audited/time-boxed, not standing access | The actual workflow design | Do not build any standing cross-institution data access for Super Admin |
| Tasks — Student inclusion | Confirmed for Institution Admin/Faculty | Whether Students get personal task tracking too | Build for Institution Admin/Faculty first; treat Student inclusion as pending |
| Help & Support — static content vs. ticketing system | Confirmed module exists | Whether it needs a support-ticket backend or just static help content | Default to static help content until confirmed |
| **Staff / Management role representation** | Leave Management is confirmed as a standalone Category A module. Faculty has confirmed Leave Management access. Students are explicitly excluded. Institution Admin has confirmed institution-level leave configuration/administration responsibility. **(Note: HOD is no longer part of this open item — HOD is now separately confirmed as an assignable/removable Faculty responsibility, not a top-level role; see Role Boundaries and the User Management module scope definition.)** | How non-Faculty **Staff** and **Management** users (referenced in the Leave Management decision) are represented within the current four-role architecture (Student, Faculty, Institution Admin, Super Admin) — Staff/Management is **not** a confirmed platform role today. | Do **not** create a new top-level Staff, Management, or HR role until this is formally confirmed. Until then: Faculty has confirmed Leave Management access; Institution Admin manages institution-level leave configuration and administration; any additional Staff/Management access must be governed through the existing RBAC architecture (`ROLE-PERMISSION-MATRIX.md`) without inventing a new confirmed top-level role. |

Do not silently resolve any of the above by guessing. Do not implement beyond the confirmed default/temporary boundary listed.

---

## Role Boundaries

The four confirmed roles are **Student, Faculty, Institution Admin, Super Admin**. This document defines **what modules exist and their scope**; it does not duplicate role-by-role permission detail — that is `ROLE-PERMISSION-MATRIX.md`'s job. The relationship is:

> **Module Scope → Defined Here (SCOPE-AND-BOUNDARIES.md)**
> **Role Permissions → Defined in `ROLE-PERMISSION-MATRIX.md`**

Consistency check: every Category A module in this document has a corresponding entry in `ROLE-PERMISSION-MATRIX.md`'s Master Matrix and Detailed Module Permission Matrices — if a module exists here but has no permission entry there (or vice versa), that's a documentation gap to fix immediately, not a signal to guess.

**Leave Management role-model note:** the Leave Management decision references "Faculty," "Management," and "Staff" as intended users. Faculty is a confirmed role and its Leave Management access is confirmed. **Management and Staff are not confirmed platform roles** — see the "Staff / Management role representation" entry in Requires Product Decision above. This document does not silently invent those as new roles; it only confirms that the Leave Management *module* exists and that Faculty and Institution Admin have defined access to it now.

**Faculty Designation & HOD — confirmed decision (resolves the prior "Department Head (HOD) role" open item):** the four confirmed roles are unchanged by this decision — **HOD does not become a new platform role**. Instead, two previously-conflated concepts are now explicitly separated for the Faculty role:
- **Designation** (Assistant Professor, Associate Professor, Professor, or other institution-defined positions) — a dynamic, editable attribute of a Faculty user's profile, changeable by Institution Admin at any time (e.g., on promotion) without deleting or recreating the account.
- **Additional institutional responsibility** (HOD, Dean, Director, or other institution-defined leadership/administrative responsibilities) — an assignable and removable flag, independent of designation, managed by Institution Admin. A Faculty member may hold a designation with zero or more additional responsibilities at once, and removing a responsibility (e.g., HOD) does not alter the designation.

This remains entirely within the existing **Faculty role's** permission tier in `ROLE-PERMISSION-MATRIX.md` — HOD/Dean/Director are responsibility attributes that may inform *scope* (e.g., a Faculty member with the HOD responsibility may reasonably see department-wide data they wouldn't otherwise), not new entries in the role model itself. Any change to what an HOD responsibility actually *permits* beyond standard Faculty scope is a separate, not-yet-made decision and must be added to `ROLE-PERMISSION-MATRIX.md` explicitly before being implemented — this document only confirms that the responsibility exists, is assignable/removable, and is independent of designation.

---

## Organizational Structure & RBAC Architecture

*(New section — confirms, at the product-scope level, the architectural generalization already fully specified in `ROLE-PERMISSION-MATRIX.md`. This section states the principle and the boundary; the complete mechanics — System Role definitions, Scope levels, Delegation types, and per-module permission matrices — live in `ROLE-PERMISSION-MATRIX.md` and are not duplicated here.)*

**Confirmed architectural principle:** Syncora must distinguish six separate concepts, and must never conflate them:

1. **Designation / Title** — a person's institutional position (Professor, Dean, Director, HOD, Vice Chancellor, Registrar, Principal, or an institution-defined custom title). Purely organizational; carries no inherent system meaning.
2. **System Role** — the person's actual application-level access category (e.g., Super Admin, Institution Admin, Faculty, Student, and any additional specialized System Roles defined in `ROLE-PERMISSION-MATRIX.md`). The role set remains configurable, not hard-coded to one institution's structure.
3. **Permission** — the granular, module/action-based capability a System Role holds (View/Create/Edit/Delete/Approve/Publish/etc. — full glossary in `ROLE-PERMISSION-MATRIX.md`).
4. **Scope** — where a permission applies (Self, Assigned, Section, Program, Department, School, Institute, College, Institution, Parent University/Affiliation, Platform).
5. **Organizational Structure** — the institution's actual hierarchy, which Syncora must not assume is uniform across institutions. Supported structural models: **Centralized, Decentralized, Affiliated College, Autonomous, and Hybrid/Custom** — full diagrams and dependency logic for each are defined in `ROLE-PERMISSION-MATRIX.md`; this document only confirms that all five are in scope as supported configurations, not that any one of them is the default or mandatory structure.
6. **Delegated Authority** — authority explicitly granted to a person/role, which may be centralized, delegated, restricted, read-only, approval-only, operational, portfolio-specific, or institution-wide. **Authority is never inferred solely from a person's designation or their position in the organizational hierarchy** — it must be explicitly assigned.

**Explicit non-mapping rule (must not be violated by implementation):** holding a particular Designation does **not** automatically grant a particular System Role, Permission, or Scope. In particular:
- Chancellor ≠ Institution Admin (automatically)
- Vice Chancellor ≠ Institution Admin (automatically)
- Pro Vice Chancellor ≠ Institution Admin (automatically)
- Registrar ≠ Institution Admin (automatically)
- Principal ≠ Institution Admin (automatically)
- Dean ≠ Institution Admin (automatically)
- Director ≠ Institution Admin (automatically)
- HOD ≠ Institution Admin (automatically)
- Professor (or any academic designation) ≠ any elevated System Role (automatically)

Each of the above may be *configured* to hold Institution Admin or another System Role, with explicit permissions and scope, on a per-institution basis — but this must be an explicit configuration decision, never a default inference from the title. **Institution Admin remains the highest normal operational administrative System Role within an institution by default** (see Role Boundaries above), and no other title automatically becomes Institution Admin without that institution's explicit authorization configuration.

**Authorization evaluation rule:** access must be evaluated as the combination of:

```
User
+ System Role
+ Permission
+ Scope
+ Organizational Relationship
+ Resource Ownership
+ Delegated Authority
= Allow / Deny
```

This must **not** be implemented as `Designation → unrestricted access` in any form — not `HOD → unrestricted access`, not `Professor → unrestricted access`, not `Dean → unrestricted access`, not `Director → unrestricted access`, and not any other title-based shortcut. The full evaluation model, including the base four-role matrix this generalizes from, is defined in `ROLE-PERMISSION-MATRIX.md` Sections 3, 6, 10, and 11.

**Multi-institution / multi-campus flexibility:** Syncora must not be overfit to any single university's hierarchy. The product must be capable of representing multiple campuses, schools, institutes, departments, colleges, affiliated colleges, autonomous institutions, and parent-university/affiliation relationships, with organizational relationships and authorization scope configured per institution rather than assumed uniform. This is a product-scope commitment; the structural models themselves are detailed in `ROLE-PERMISSION-MATRIX.md` Section 5.

**Relationship to this document's existing scope:** this section does not change which System Roles are currently confirmed/active (still **Student, Faculty, Institution Admin, Super Admin** — see Role Boundaries above) — it confirms the *architectural principle* that designations, organizational structure, and delegated authority must remain separable from System Role/Permission/Scope, so that governance titles (Chancellor, Vice Chancellor, Pro Vice Chancellor, Registrar, Principal) and academic leadership titles (Dean, Director, HOD) can be represented as organizational data **now**, without prematurely turning any of them into new confirmed System Roles.

---

## Data Boundaries

- **Student Scope:** personal and explicitly authorized academic data — own profile, attendance, submissions, results (post-publish), fee status, hostel/transport/library records, mentor relationship, messages. **Leave Management data is explicitly not part of Student scope in any form — see the Leave Management module's Student Exclusion Boundary.**
- **Faculty Scope:** assigned academic responsibilities — assigned classes' rosters, attendance, assignments, exams, results; assigned mentees. **Plus, for Leave Management specifically: Faculty may access only their own leave balance, own leave requests, and own leave history, unless they hold explicitly assigned approval or administrative authority.**
- **Institution Scope:** all data belonging to Institution Admin's own `organization_id` — users, academic structure, timetable, operational modules (Library/Fees/Transport/Hostel), reports. **Leave Management data (leave records, policies, balances) is likewise strictly scoped to Institution Admin's own `organization_id`** — Institution Admin and any authorized Management/Staff users can access leave data only within their own institution.
- **Platform Scope:** Super Admin's authority over institution accounts and platform configuration — explicitly **not** automatic access to the academic/personal content inside any institution (see the sensitive-permissions handling in `ROLE-PERMISSION-MATRIX.md`). **This applies identically to Leave Management: Super Admin must not automatically gain unrestricted access to individual employee leave records across institutions** — platform-level aggregate reporting only, with any deeper access following the existing controlled, audited support-access model.

**No module may introduce cross-institution data access unless explicitly confirmed** — this is the single most important data boundary in the entire system, and it applies uniformly across every Category A module above, including the newly confirmed Leave Management module, not just the ones that feel "sensitive."

---

## Architectural Boundaries

**Required Architecture Characteristics:** modular architecture (one backend module per domain, one repository/service pattern reused across all of them), structured relational data, clear domain boundaries, role-based access enforced server-side, institution-level tenant isolation enforced at the repository layer, clear API/service contracts between frontend and backend, an extensible-but-not-over-engineered design (confirmed: Next.js App Router (React + TypeScript) → REST → NestJS + Prisma + PostgreSQL, modular monolith).

**Explicitly Avoid:** premature microservices decomposition, AI infrastructure of any kind (Section 11), vector databases, agent frameworks, unused "future-proofing" infrastructure, over-engineering for hypothetical scale or hypothetical features that aren't in this document.

This document does not prescribe a technology stack beyond what's already confirmed elsewhere (`SYSTEM-ARCHITECTURE.md`) — it only draws the line on what architectural patterns are and aren't acceptable at this stage.

**Billing & Commercial Model — confirmed architectural principle:** Syncora's business-model *direction* is confirmed (annual SaaS subscription — Standard/Professional/Enterprise, open to both Colleges and Universities regardless of type, plus optional one-time implementation fees; Enterprise remains SaaS with custom pricing rather than one-time-purchase). This is a **business decision, not an MVP implementation instruction** — the two are deliberately kept separate:
- **Core entities (Organization, User, Role, and every module's data) must carry zero pricing/plan/subscription/payment fields.** An institution exists in the current version simply as a tenant/customer using Syncora — nothing about *how* they will eventually be billed is represented in the schema.
- **No business logic anywhere may branch on plan/tier** (e.g., "if plan = Enterprise, unlock module X"). Feature and module access is governed entirely by the confirmed RBAC model (`ROLE-PERMISSION-MATRIX.md`), never by a commercial tier — this remains true even after billing is eventually introduced, since plan tier should gate *commercial* access at the account level, not be woven into feature-level authorization logic.
- **If/when billing is introduced in a future version, it must attach externally** — a separate `Subscription`/`Contract`-type entity referencing `organization_id` — rather than requiring core-entity or core-module redesign. This is the concrete test for "billing-agnostic": would introducing billing later require changing Organization, User, or any of the 34 confirmed modules? If yes, the current design isn't billing-agnostic and should be revisited before implementation, not after.
- **Do not build "just one small plan field now to save time later."** This is explicitly identified as the most common way billing-agnosticism quietly breaks — a single `plan` column added "for convenience" is exactly the kind of premature coupling this principle exists to prevent.
- **Do not assume College = SaaS / University = Enterprise, or any other institution-type-to-tier mapping**, anywhere in logic, UI copy, or documentation — tier is a function of size/requirements, not institution category, and since no tier concept exists in the MVP at all, this mapping should never appear regardless.

---

## Implementation Rules for Developers and AI Agents

Before implementing anything, every developer or implementation agent must run this checklist:

**Scope Check:**
- Is this module listed as **Confirmed In Scope (Category A)** above?
- Is this specific feature explicitly supported by existing context (this document, `ROLE-PERMISSION-MATRIX.md`, the engineering plan)?
- Is this actually **Future Scope (Category C)** — i.e., am I about to build something too early?
- Does this introduce **any** AI functionality, directly or as "preparatory" infrastructure?
- Does this change another module's responsibility, schema, or boundary without approval?

**If the answer to any of these is unclear: STOP. Mark it as Requires Product Decision (Section 14). Do not implement based on assumptions, and do not treat silence as approval.**

---

## Change Control

No new module, major feature, role, workflow, AI capability, or infrastructure layer gets implemented before this document is updated to reflect the decision. The required order is:

```
Product Decision
        ↓
Scope Document Update  (this file, SCOPE-AND-BOUNDARIES.md)
        ↓
Architecture Alignment  (update MULTI-TENANCY.md / API-CONVENTIONS.md /
                          DATA-MODEL.md as needed)
        ↓
Implementation
```

"Implement first, document later" is not permitted for anything that changes scope — only for internal implementation details that don't change what's confirmed in scope.

---

## Scope Validation Checklist

**Module Validation**
- [x] All confirmed modules are included (34 items across Categories A/B/C/D/E — see the Confirmed Module List).
- [x] No confirmed module was silently dropped — Library, Fees, Transport, Hostel, and Mentor Connect are explicitly preserved as reinstated, in-scope modules (Section 9); Messages is preserved as a confirmed capability (now resolved to be delivered via the Notification Engine).
- [x] Modules are classified correctly (A/B/C/D/E) with reconciliation of overlapping names (Institution Management vs. Organization Management).
- [x] **Leave Management is included as a Category A module.**
- [x] **Leave Management is defined as a standalone module**, not a sub-item of Approvals.
- [x] **Leave Management uses the generic Approvals Engine for approval routing without being reduced to an Approvals workflow** — ownership of leave-specific data/logic stays with Leave Management.
- [x] **Students are explicitly excluded from Leave Management** — no leave balance, leave types, leave policies, or leave approval workflow access.
- [x] **Student holidays and academic breaks remain within Calendar / Academic Calendar**, not Leave Management.
- [x] **Leave Management does not expand into HRMS or Payroll functionality** — payroll, salary processing, leave encashment, HR recruitment, and performance management remain explicitly excluded.
- [x] **Faculty-leave-triggered lecture impact is correctly split** across Leave Management (leave data), Timetable (substitution/scheduling), and Notification Engine (student delivery) — no module absorbs another's responsibility.
- [x] **Student notifications for leave/substitution impact carry only operational schedule information**, never medical/personal/leave-balance/approval details.
- [x] **Notification delivery timing is specified as near-real-time / event-driven**, not batched or dependent on manual triggers.
- [x] **Messaging in the current version remains within the Notification Engine** — no standalone Chat/Inbox subsystem is built now.
- [x] **Standalone Chat/Inbox is explicitly documented as Future Scope**, with the Notification Engine required to stay decoupled enough to support future extraction.
- [x] **Faculty designation is confirmed as dynamic and editable** by Institution Admin, without deleting/recreating the account.
- [x] **HOD is confirmed as an independent, assignable/removable additional responsibility** — not a new platform role, and not permanently tied to designation.
- [x] **Removing HOD status is confirmed to leave the Faculty designation and other responsibilities unaffected.**
- [x] **Positions/designations and additional responsibilities are confirmed to be managed independently** in the data model and Institution Admin workflows.
- [x] **Institution-defined (custom) positions and responsibilities are confirmed to be supported**, not hardcoded to the example list.
- [x] **Business-model direction is confirmed** (annual SaaS subscription, tiered, plus optional one-time implementation fees) **while MVP billing implementation remains explicitly out of scope** — no plan/subscription/payment fields exist on any core entity, and no business logic branches on commercial tier.
- [x] **No institution-type-to-tier assumption** (e.g., College = SaaS / University = Enterprise) appears anywhere in this document or the confirmed module scope.
- [x] **Faculty attendance marking/correction window is confirmed as the fixed T+2 Rule** (T through end of T+2, inclusive of the Attendance Date as the starting point) — no longer an open item, not configurable, and both marking a never-created record and correcting an existing one follow the identical window.
- [x] **Student-to-student direct messaging is confirmed out of scope for the current version** (resolved, not pending) — current-version messaging remains entirely within the Notification Engine, with no Student Chat/Inbox/peer-to-peer feature; a future Chat/Inbox module's inclusion of student-to-student messaging remains a separate future decision.
- [x] **Designation, System Role, Permission, Scope, Organizational Structure, and Delegated Authority are explicitly separated** as a confirmed architectural principle (see Organizational Structure & RBAC Architecture) — governance and academic-leadership titles (Chancellor, Vice Chancellor, Pro Vice Chancellor, Registrar, Principal, Dean, Director, HOD) are represented as organizational data without being treated as automatic System Roles or automatically mapped to Institution Admin.

**Feature Validation**
- [x] In-scope functionality is documented per module (Section 6).
- [x] Future features are separated into their own section (Section 13).
- [x] Unknown/unresolved features are marked for product decision (Section 14), not guessed at — including the newly added Staff/Management role-representation question.

**AI Validation**
- [x] No AI feature is included in the current version.
- [x] No AI infrastructure is included, including "just in case" scaffolding.
- [x] No vector database is included.
- [x] No LLM integration is included.
- [x] No RAG system is included.
- [x] No AI-specific tables are included.
- [x] No AI-specific endpoints are included.
- [x] **AI-based substitute-Faculty recommendation, AI timetable optimization, and AI-based absence prediction remain explicitly excluded** — substitution/scheduling stays rule-based and/or manual.

**Parallel Development Validation**
- [x] Module boundaries are clear (Section 6/8), including Leave Management's boundary against Approvals and against Timetable.
- [x] Dependencies are documented (Section 7), including the new Leave → Timetable → Notification flow.
- [x] Shared entities are identified (Organization, User, Role, Permission, Department, AcademicSession).
- [x] Developers/agents can work independently on separate Category A modules without losing scope, provided they follow the shared foundation contracts.

---

## Final Scope Authority

This document is the authoritative scope reference for the current Syncora version.

**If a feature is confirmed here, it must not be silently dropped.**
**If a feature is not confirmed here, it must not be silently added.**
**If a requirement is unclear, it must be marked as requiring a product decision — not guessed at, not assumed, not quietly built "to be safe."**

> **AI is out of scope for this version — do not implement AI Assistant, AI Timetable Optimizer, LLM/RAG/agents/vector DB/AI-specific tables or endpoints. Design for structured data; do not build AI.**

All implementation — by human developers or by implementation agents (Claude, Antigravity, Cursor, or any other tool) — must remain aligned with this document. If this document and the code ever disagree, that is a discrepancy to raise, not a decision to make silently.
