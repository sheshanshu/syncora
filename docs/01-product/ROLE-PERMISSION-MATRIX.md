# Syncora Role & Permission Matrix

> **Restructuring note:** this document supersedes the previous flat four-role version. All valid prior content (the base Student/Faculty/Institution Admin/Super Admin permission tables, module-specific rules, approval workflow matrix, data boundaries, sensitive permissions, audit logging, and future-roles notes) is **preserved**, not deleted — it now lives inside Section 12.1 as the **Base Configuration**, which remains the correct model for a straightforward Centralized or Autonomous institution. What's new is the generalization layer around it: Designation, System Role, Scope, Organizational Structure, and Delegated Authority are now explicitly separated, so Syncora can also represent Decentralized institutions, Universities with Affiliated Colleges, and Hybrid governance structures without hard-coding any single university's hierarchy.

---

## 1. Purpose

This document is the **single source of truth for Role-Based Access Control (RBAC) and institutional structure** in Syncora. It defines:

- What a person can do (**Permission**)
- Under what title they hold that authority (**Designation** — separate from the above)
- Through what functional capacity the system evaluates their access (**System Role** — also separate)
- Where that authority applies (**Scope**)
- How the institution is structured (**Organizational Structure**)
- Whether and how that authority can be handed to someone else (**Delegated Authority**)

It is the authoritative reference for backend developers (guards, controllers, repository-level scope filtering), frontend developers (conditional rendering), QA engineers (permission test cases), product managers (validating role boundaries), and security reviewers (privilege-escalation/data-leakage risks). Any authorization logic implemented in code must trace back to a rule in this document. If code and this document disagree, this document wins unless formally updated first.

## 2. RBAC Design Principles

**Carried forward from the base model (still true, now joined by new principles below):**
1. **Least Privilege** — every role/designation receives only the permissions its responsibilities require.
2. **Scope-Based Access** — access is filtered by role *and* scope (self, assigned, section, program, department, school, institute, college, institution, parent university/affiliation, platform — see Section 6).
3. **Tenant Isolation** — Syncora is multi-tenant (`organization_id` on every tenant-scoped record), enforced server-side.
4. **Ownership Rules** — a user may generally edit only records they own unless an elevated role/delegation grants broader authority.
5. **Administrative Boundaries** — platform authority (Super Admin) and institution authority (Institution Admin) remain clearly separated.
6. **Approval Separation** — a user must not approve their own request.

**New principles, required by this generalization:**
7. **Designation ≠ Permission** — a person's title (Dean, Director, Professor, Registrar) does not by itself grant any system permission.
8. **Designation ≠ System Role** — the system evaluates access via functional System Roles, not job titles. Different institutions may use different titles for the same functional role (e.g., "Dean" at one institution and "Director" at another may both map to the System Role **Academic Unit Head**).
9. **Organizational Hierarchy ≠ Authority** — being higher in an org chart does not automatically confer broader system access. A Chancellor does not automatically outrank an Institution Admin's operational authority; a Dean does not automatically outrank a Department Head's departmental authority. Authority comes from assigned System Role + Permission + Scope + (where applicable) explicit Delegation — never from hierarchical position alone.
10. **Delegation Is Explicit, Not Inherited** — a person does not gain another person's permissions merely by being organizationally "above" them. Delegation must be an explicit, recorded grant (see Section 10).

---

## 3. Designation vs. System Role

The four confirmed active system roles are Student, Faculty, Institution Admin, and Super Admin. Specialized roles elsewhere in this document describe conditional capabilities and require explicit approval before activation.

**Designation** is a human-facing job title or position, configurable per institution, with no inherent system meaning. **System Role** is the functional category the authorization engine actually evaluates.

A **responsibility** is an assigned institutional duty. Examination Coordinator, Timetable Coordinator and Attendance Coordinator are examples. A label such as HOD can be recorded as a local title or an independently managed duty according to institutional policy. Neither confers roles, permissions, unit access, tenant access or administrative authority. System roles remain the approved authorization categories; permissions specify actions, scope bounds resources, and delegated authority is an explicit assignment with auditable validity and revocation. See the [assignment lifecycle](../03-architecture/DATA-MODEL.md#designation-and-responsibility-assignment-lifecycle).

| Designation category | Illustrative institution-defined titles |
| --- | --- |
| Academic | Professor, Associate Professor, Assistant Professor, Lecturer, Senior Lecturer, Assistant Lecturer, Teaching Assistant, Research Professor, Visiting Professor |
| Academic and institutional leadership | Head of Department (HOD), Dean, Director, Principal, Vice Principal, Academic Coordinator, Program Coordinator, Department Coordinator |
| University administration | Chancellor, Pro-Chancellor, Vice Chancellor, Pro Vice Chancellor, Registrar, Deputy Registrar, Controller of Examinations, Finance Officer |
| Non-academic and administrative | Accountant, Librarian, HR Manager, Administrative Officer, Office Superintendent, Lab Assistant, Technical Assistant, System Administrator |

**The rule:** Institution Admin manages configurable titles and independently assigned responsibilities within their own institution. Keep those records separate from system-role assignments, scoped permissions, and delegation. Changing or ending a title or responsibility is audit-relevant and has no automatic access effect. A Professor may also hold HOD responsibility, and an Associate Professor may coordinate a program. Model concurrent designation assignments where institution policy permits, subject to approval of assignment rules. See [ADR-013](../05-decisions/ADR-013-DESIGNATION-AND-STRUCTURE.md).

---

## 4. Organization Structure

Syncora's organizational hierarchy is **configurable, not fixed-depth**. The platform must support institutions that use any subset of the following levels, in any combination:

```
Platform
  └── Institution (tenant, organization_id)
        └── Parent University / Affiliation   (only for Model C — Affiliated College)
              └── College / School / Institute   (optional intermediate layer)
                    └── Department
                          └── Program / Course
                                └── Section / Class
                                      └── User (Student / Faculty)
```

An institution may skip layers it doesn't use (e.g., a small Autonomous college may go straight from Institution → Department → Section, with no School/Institute layer). The data model must not assume every institution populates every level — see Section 5 for how each supported model uses this structure differently.

---

## 5. Supported Institutional Models

Syncora's RBAC engine (Sections 6–11) is the same for all five models below — what changes is how Scope is assigned and how Delegation flows, not the underlying System Role/Permission/Scope machinery.

### 5.1 Centralized

```
Institution → Central Administration (HR, Finance, Examination, Admissions, Academic Administration)
                    └── School → Dean/Director → Department → HOD → Faculty
```
Centralized administration remains under explicitly assigned Institution Admin authority. If specialized roles are approved, their unit scope and delegations must be configured separately from Dean, Director, HOD and other titles.

### 5.2 Decentralized

```
Institution → School A → Dean/Director → Department → HOD → Faculty
            → School B → Dean/Director → Department → HOD → Faculty
```
Authority is delegated to Schools/Institutes/Departments/Deans/Directors/HODs via the same Delegation mechanism (Section 10) — the underlying role model does not change; only which permissions Institution Admin chooses to delegate to each Academic Unit Head/Department Head, and at what Scope (School vs. Department), changes.

### 5.3 Affiliated College

```
University → University Administration
           → Affiliated College A → College Administration (Principal, Departments, Faculty)
           → Affiliated College B → College Administration
           → Affiliated College C → College Administration
```
Uses the **Parent University / Affiliation** scope level (Section 6). Each college is a distinct scoped unit with its own approved college-level operating authority. A Principal can exercise Institution Admin authority only when separately assigned that role with the proper scope. Parent-university access requires explicit resource- and action-specific authorization. Whether a college is an independent tenant or an internal unit remains pending under [D-01](../05-decisions/README.md#open-decision-register).

### 5.4 Autonomous

```
Institution → Central Administration (Academic Administration, Examination, HR, Finance, Admissions)
                    └── Departments → HOD → Faculty
```
Institution Admin retains broad internal control for this model. Any specialized role requires approval and explicit assignment. No intermediate School/Institute layer is required.

### 5.5 Hybrid / Custom

```
Central Administration → HR (Centralized), Finance (Centralized), Examination (Centralized)
                        → School A → Dean (Delegated) → HOD
                        → School B → Dean (Delegated) → HOD
```
Some functions stay central and others can be delegated to approved scoped roles. Hybrid institutions may vary approved delegation by function. Scope and delegation are configured independently from titles.

---

## 6. Scope Model

Every permission grant is evaluated at one of the following scope levels. Use explicitly assigned scope and reviewed delegation rules. Unit membership, a designation, parent-unit relationship or affiliation grants no automatic child-unit or external authority. See the [hierarchy lifecycle](../03-architecture/DATA-MODEL.md#organizational-hierarchy-lifecycle) and the [cross-organization grant contract](../03-architecture/MULTI-TENANCY.md#15-cross-tenant-access-and-affiliation).

| Scope | Definition | Example |
|---|---|---|
| **Self** | The user's own record only | Student — View Attendance — Scope: Self |
| **Assigned** | Records explicitly assigned to the user | Faculty — Mark Attendance — Scope: Assigned Classes |
| **Section** | A specific class section | (narrower than Assigned when a Faculty member teaches multiple sections of the same subject) |
| **Program** | A specific academic program/course | Program Head — View Program Performance — Scope: Program |
| **Department** | A specific department | HOD — Review Attendance — Scope: Department |
| **School** | A specific School (Model B/C/E) | Dean — Review Academic Performance — Scope: School |
| **Institute** | A specific Institute (equivalent to School, different naming) | Director — Review Academic Performance — Scope: Institute |
| **College** | A specific Affiliated College (Model C) | Principal — Manage College Operations — Scope: College |
| **Institution** | The entire tenant (`organization_id`) | Institution Admin — View Academic Performance — Scope: Institution |
| **Parent University / Affiliation** | Authorized relationship scope for the university and specified colleges. An explicit grant is required for cross-organization operations. | An examination verifier with an approved grant for specified records |
| **Platform** | Platform administration and approved aggregate visibility | Super Admin — Manage institution accounts |

---

## 7. Permission Model

### 7.1 Permission Action Glossary
*(Unchanged from the base model — carried forward in full.)*

| Action | Meaning |
|---|---|
| **View** | Can view information |
| **Create** | Can create new records/content |
| **Edit** | Can modify existing permitted records |
| **Delete** | Can delete (or soft-delete/archive, per Section 17) permitted records |
| **Approve** | Can approve requests/workflows |
| **Reject** | Can reject requests/workflows |
| **Submit** | Can submit information for review |
| **Publish** | Can make content visible to its intended audience |
| **Assign** | Can assign resources/tasks/people to records |
| **Manage** | Full operational management within scope (bundles Create/Edit/Delete/Configure for day-to-day operation) |
| **Configure** | Can change module-level configuration/policy (distinct from Manage) |
| **Export** | Can export permitted data |
| **Import** | Can import external data |
| **Verify** | Can verify user/system/process information |
| **Cancel** | Can cancel a submitted, not-yet-finalized request |
| **Archive** | Can move a record out of active view without deleting it |
| **Restore** | Can bring an archived/soft-deleted record back to active status |
| **Download** | Can retrieve a file/document artifact |
| **Upload** | Can attach a file/document artifact to a record |
| **Mark as Complete** | Can close out a task/workflow item |
| **Override** | Can bypass a normal policy constraint in an exceptional, audited case |

### 7.2 New Permission Dimensions

Beyond the action glossary, every permission grant in Section 12–15 is additionally qualified by two dimensions the flat model didn't need:

- **Approval Authority** — whether this System Role, at this Scope, is a valid *final approver* for a given workflow (see Section 14). Being able to Approve something at all is itself a permission that must be explicitly granted per workflow — it is never assumed from Designation or hierarchy.
- **Delegation Authority** — whether this System Role can hand its own permission (fully, or narrowed) to another System Role at a narrower Scope (see Section 10). Most System Roles have no Delegation Authority by default; Institution Admin and, where configured, Academic Unit Head are the primary sources of delegation in the models above.

### 7.3 Permission Legend (Scope Codes)
*(Unchanged — carried forward.)*

| Code | Meaning |
|---|---|
| **F** | Full Access — unrestricted within the module |
| **S** | Scoped Access — full actions, limited to the role's assigned scope level |
| **A** | Assigned Records Only |
| **O** | Own Records Only |
| **R** | Read Only |
| **N** | No Access |
| **Cfg** | *(New)* Configurable / Institution-defined — this cell's value is not fixed by Syncora and must be set per institution during setup |

---

## 8. Role Definitions (System Roles)

Functional System Roles are independent of Designation (Section 3). Only Sections 8.1, 8.2, 8.11, and 8.12 describe the four confirmed active roles. Sections 8.3–8.10 describe conditional role designs and confer no authority unless product approval and explicit assignment or delegation apply.

### 8.1 Super Admin
- **Purpose:** Operate the Syncora platform. Onboard, configure, suspend and offboard institution accounts, manage Institution Admin accounts, manage platform settings and view authorized platform aggregates. Institutional operational records have no standing access grant.
- **Scope:** Platform.
- **Delegation:** Cannot delegate platform-level authority to any institution-scoped role.

### 8.2 Institution Admin
- **Purpose:** Highest normal operational authority within a single institution (or, in Model C, within a single Affiliated College). Retained as the default holder of nearly everything listed under "typical capabilities" (manage students/faculty/staff, schools/institutes/departments/programs, academic years/semesters/batches/sections/subjects/classrooms, academic/leave/attendance policy configuration, calendars, admissions data, fees, library, hostel, transport, institution-wide announcements, institution-wide reports, HOD/Dean/Director assignment, faculty assignments, institutional permissions, audit logs) **unless explicitly delegated elsewhere**.
- **Important clarification:** Institution Admin has authority to *manage/configure* these areas — it does not mean Institution Admin personally performs every operational activity. Example: Institution Admin configures attendance policy and has oversight, but does not manually mark every class's attendance (that's Faculty's job, per Section 12.1).
- **Scope:** Institution (or College, in Model C).
- **Delegation:** Primary source of delegation to Academic Unit Head, Department Head, and specialized admin roles (Section 10).

### 8.3 Institution Executive / Governance
- **Purpose:** Represents governance-level positions (Chancellor, Vice Chancellor, Pro Vice Chancellor, President, Provost, Registrar) whose actual permissions vary by institution and by portfolio — see Section 9 for how each Designation under this System Role is configured. This System Role exists specifically so governance titles do **not** need to be shoehorned into Institution Admin's operational permission set.
- **Scope:** Institution or Parent University/Affiliation, per configuration — never assumed to be broader than explicitly granted.
- **Delegation:** Configurable — a Governance-designated user may hold Delegation Authority if the institution grants it (e.g., a Vice Chancellor delegating academic oversight to a Provost), but this is not automatic.

### 8.4 Academic Admin
- **Purpose:** Institution- or School-scoped administrative authority specifically over academic operations (academic calendar, academic policy administration) where an institution wants this separated from general Institution Admin duties.
- **Scope:** Institution or School/Institute, per configuration.
- **Delegation:** May receive delegated academic-configuration authority from Institution Admin.

### 8.5 Academic Unit Head
- **Purpose:** Functional role for Dean, Director, Head of School, Head of Institute — leads a School/Institute-level academic unit.
- **Scope:** School/Institute (own unit only).
- **Can (default, before any delegation):** View unit-wide academic performance, faculty, and student data within the unit; review reports at the unit level.
- **Cannot (by default):** Institution-wide management, HR, Finance, institution settings, user administration, platform administration — none of this is granted merely by holding this System Role, regardless of Designation (Dean/Director carries no automatic administrative weight — see Section 15).
- **Delegation:** Can hold delegated authority from Institution Admin (e.g., approve School-level events, manage School-level timetable) if the institution configures it this way (Model B/C/E). Can, in turn, delegate a narrower subset to Department Heads within their unit, if the institution allows second-order delegation.

### 8.6 Department Head
- **Purpose:** Conditional role design for departmental academic oversight. A designation or HOD responsibility does not activate this role or expand an existing Faculty assignment. Departmental access requires separately approved, explicitly scoped authority.
- **Scope:** Department (own department only).
- **Can (default, before any delegation):** View department faculty and students, review attendance, review academic performance, review faculty workload, view departmental reports, manage departmental academic activities (e.g., subject-to-faculty mapping within the department).
- **Cannot (by default):** Approve faculty leave, assign faculty, or manage timetable **unless explicitly delegated** — none of these are automatic just from holding the Department Head role. Cannot access institution-wide management, HR, Finance, institution settings, user administration, or platform administration under any circumstance via this role.
- **Delegation:** May receive Approve/Assign/Manage authority for specific workflows from Institution Admin or (in a delegated model) from an Academic Unit Head above them. Does not receive Delegation Authority of its own by default (no sub-delegation below Department Head in the current model).

### 8.7 HR Admin
- **Purpose:** Manages employees and HR processes (Faculty/staff records at the employment level, HR-specific workflows), **not academic records by default**.
- **Scope:** Institution.
- **Cannot (by default):** Modify academic records (attendance, results, assignments) — HR authority and academic authority remain separated even when both eventually touch the same Faculty user record.
- **Delegation:** Receives delegated HR authority from Institution Admin where an institution separates HR from general Institution Admin duties (Model A/D commonly centralize this; Model E may vary).

### 8.8 Finance Admin
- **Purpose:** Manages the Fees module's administrative side (fee structure, payment verification, exception/refund approval, financial reporting) where an institution wants this separated from general Institution Admin duties.
- **Scope:** Institution.
- **Delegation:** Receives delegated Fees authority from Institution Admin.

### 8.9 Examination Admin
- **Purpose:** Manages the Exams module's administration (scheduling, room/seating, invigilator assignment) where separated from general Institution Admin duties.
- **Scope:** Institution (or Parent University/Affiliation, in Model C, for university-set examinations at affiliated colleges).
- **Delegation:** Receives delegated Exams authority from Institution Admin.

### 8.10 Admissions Admin
- **Purpose:** Manages admissions-related data and workflows where separated from general Institution Admin duties.
- **Scope:** Institution.
- **Delegation:** Receives delegated admissions authority from Institution Admin.

**On Library Admin / Hostel Admin / Transport Admin / IT Admin:** these are **not** confirmed default System Roles in the current Syncora build — per `SCOPE-AND-BOUNDARIES.md`'s Future Roles section, Institution Admin retains this authority today (Librarian, Hostel Warden, Transport Manager remain flagged there as potential future roles). This document does not introduce them as active System Roles; if/when they're confirmed, they follow the same pattern as HR/Finance/Examination/Admissions Admin above — a specialized administrative System Role receiving delegated, module-scoped authority from Institution Admin.

### 8.11 Faculty
- **Purpose:** Manages assigned teaching responsibilities and assigned students/classes. Independent HOD or similar responsibilities may be recorded. Any additional departmental authority requires an explicit, approved access assignment.
- **Scope:** Assigned (classes/subjects/sections/mentees).

### 8.12 Student
- **Purpose:** Primarily self-scope — consumes their own academic life. *(Unchanged from base model.)*
- **Scope:** Self.

---

## 9. University Governance Designations

These configurable designations illustrate governance responsibilities. The capabilities below describe possible explicit assignments under approved scope, not grants conferred by holding a title.

### Chancellor
**May be configured to have:** institution overview, governance dashboard, strategic reports, high-level academic reports, institutional performance visibility, major approvals, executive announcements.
**Must NOT automatically have:** student attendance modification, faculty attendance modification, payroll processing, individual marks modification, HR record editing, day-to-day operational administration — none of this is granted unless explicitly configured.

### Vice Chancellor
**May be configured to have:** institution-wide academic oversight, institutional reports, student/faculty overview, academic performance visibility, examination oversight, institutional approvals, governance participation, strategic administration — a broader default *possibility space* than Chancellor, but still **never inferred solely from the title**; every capability must be explicitly assigned.

### Pro Vice Chancellor
Must support **multiple, distinct portfolios** — e.g., `Pro Vice Chancellor / Academic Affairs`, `Pro Vice Chancellor / Research`, `Pro Vice Chancellor / Administration` — each with independently configured permissions and Scope. Two Pro Vice Chancellors at the same institution may have entirely different permission sets based on portfolio; the Designation "Pro Vice Chancellor" alone determines nothing.

### Registrar
Typically configured with authority over academic records verification, examination administration oversight, and official institutional documentation — scope and exact permissions remain **Configurable / Institution-defined** (Section 7.3's `Cfg` code applies), not fixed by this document.

### Dean / Director
Academic Unit Head capabilities require a separately approved role assignment and applicable delegation. Administrative powers depend on that explicit authority and its unit scope.

### Principal
In Model C, a Principal may hold separately assigned Institution Admin authority scoped to the college. In other models, the same title may coexist with a different access assignment. The title itself confers no access.

### HOD
HOD can be assigned or removed independently as a responsibility. Department-level visibility, review, and any administrative action require separately approved permissions and applicable scope.

---

## 10. Permission Delegation

Delegation is how Syncora supports Decentralized, Affiliated-College, and Hybrid institutions without changing the underlying role model.

```
Institution Admin
       │  delegates a specific permission, at a specific scope
       ▼
Academic Unit Head (Dean/Director)
       │  may sub-delegate a narrower permission, if institution allows it
       ▼
Department Head (HOD)
       │  uses the delegated permission within their Department scope
       ▼
Faculty
```

**Delegation types an institution can configure, per permission, per System Role pairing:**
- **Centralized** — no delegation; Institution Admin (or the relevant specialized Admin) retains sole authority.
- **Delegated** — full operational authority handed to a narrower-scoped System Role.
- **Restricted** — a narrowed subset of the full permission is delegated (e.g., "review" but not "approve").
- **Read-only** — visibility delegated without any write/approval authority.
- **Approval-only** — the delegate can approve/reject within an existing workflow but cannot independently create or configure the underlying records.
- **Operational** — day-to-day management delegated, while configuration/policy-setting authority stays with the delegator.

**Rules:**
- Delegation must be an **explicit, recorded grant** tied to a specific permission and scope — never assumed from organizational position (Principle 9/10, Section 2).
- A delegated permission can be revoked without affecting the delegate's underlying Designation or System Role — consistent with the same separation principle already established for Faculty designation vs. HOD responsibility in `SCOPE-AND-BOUNDARIES.md`.
- Delegation chains should not be assumed to be unlimited-depth — whether second-order delegation (Academic Unit Head → Department Head) is permitted at all is itself an institution-level configuration choice, not a given.

---

## 11. Resource-Level Authorization

Authorization must never be implemented as a role check alone. The evaluation model is:

```
WHO?  →  User
WHAT ROLE?  →  System Role  (not Designation)
WHAT CAN THEY DO?  →  Permission
WHERE?  →  Scope
WHICH ORGANIZATIONAL UNIT?  →  Resource ownership / relationship
  →  ALLOW / DENY
```

**Incorrect (role check alone):**
```
if role == FACULTY:
    allow student access
```

**Correct (full evaluation):**
```
User
+ Faculty System Role
+ student.view permission
+ student belongs to a class assigned to this Faculty user
= ALLOW
```
Otherwise: **DENY**.

**Ownership and Editing Rules** *(carried forward from the base model, still fully applicable):*
- A Student or Faculty member may edit their own permitted profile fields, not institution-controlled fields (those belong to Institution Admin).
- A Student may edit their own assignment submission only pre-deadline; a Faculty member may edit an assignment they created within their assigned class, subject to submission-state rules (**Requires Product Decision** on the exact lock point).
- Only Institution Admin may edit institutional configuration (academic structure, policies, fee structure, timetable) unless explicitly delegated per Section 10.
- Only Super Admin may edit platform-wide configuration.
- **Assigned-but-not-owned records** (e.g., Faculty grading a student's submission): governed by Assigned scope, not ownership — authorization checks need both an ownership check (for the owning role) and a scope/assignment check (for the acting role); these are not the same check.

---

## 12. Role-Permission Matrix

### 12.1 Base Configuration Matrix (Default — Centralized / Autonomous Models)

*(This entire subsection is carried forward unchanged from the prior version of this document. It remains the correct default configuration for Models A/D, and is the starting point that Models B/C/E customize via Delegation, Section 10. All prior "Requires Product Decision" flags remain open and unaffected by this restructuring.)*

#### Role Definitions (Base Four)

**Student** — Purpose: consume their own academic life. Primary responsibilities: view schedule/attendance/results, submit assignments, raise requests (leave, mentor, hostel, transport, library), manage own profile, permitted messaging. Primary scope: **Own records only**. Restrictions: no Create/Edit/Delete/Approve on institutional data; no visibility into other students' data or administrative screens.

**Faculty** — Purpose: manage academic delivery/evaluation for assigned classes, subjects, and sections, and mentor assigned students. May enter results and review employee leave only where explicitly authorized. Institution Admin retains final result publication pending a product decision. Faculty cannot manage institution-wide configuration, fees, or user accounts.

**Institution Admin** — Purpose: operate their institution end-to-end. Primary responsibilities: manage users, configure academic structure, manage/approve institution-level workflows, configure settings, generate reports, administer Library/Fees/Transport/Hostel, assign mentors. Primary scope: **Institution scope**. Restrictions: must not access another institution's data or receive platform-level permissions.

**Super Admin** — Purpose: operate the Syncora platform. Primary responsibilities: onboard/suspend institutions, platform configuration, monitor platform health, cross-institution aggregate reporting, manage Institution Admin accounts. Primary scope: **Platform scope**. Restrictions: does not automatically access individual academic/personal records inside an institution — that requires an explicit, audited support-access action (**Requires Product Decision** to formalize).

#### Master Role-Permission Matrix

| Module | Student | Faculty | Institution Admin | Super Admin |
|---|---|---|---|---|
| Dashboard | O (own view) | A (own view) | S (own view + institution overview) | S (platform overview) |
| Profile | O | O (+ A for assigned students' basic academic profile) | S | S (platform-admin profile only) |
| Authentication | O | O | O | O |
| Registration / Institutional Registration | N | N | S (register users into own institution) | F (onboard institutions) |
| User Management | N | N | S (own institution) | S (Institution Admin accounts only) |
| Institution Management | N | N | S (own institution config) | F (create/suspend/configure any institution) |
| Organization Management | N | N | S (own institution's operational configuration) | N (platform institution-account configuration is covered by Institution Management) |
| Academic Structure | R (own) | R (assigned) | S | R (platform oversight only — **Requires Product Decision**) |
| Calendar | R (own/institution events) | A + R (institution events) | S | R (platform-level events only, if any) |
| Timetable / Smart Timetable | R (own) | A (assigned classes) | S | N |
| Events | R | A (create for assigned scope, per approval) | S | N |
| Tasks | N (Student inclusion pending) | A | S | N |
| Attendance | R (own) | A (mark/edit for assigned classes, T+2 Rule — see `SCOPE-AND-BOUNDARIES.md`) | S (institution oversight, override per policy) | N |
| Assignments | O (submit) + R (own) | A (create/grade for assigned classes) | S (oversight, not day-to-day grading) | N |
| Exams | R (own schedule/results) | A (create/manage for assigned classes) | S | N |
| Results | R (own published results) | A (enter marks for assigned classes; direct publication pending) | S (final publication and audited post-publication corrections) | N |
| Notices | R | A (create/publish for own scope) | S | S (platform-wide notices only) |
| Notifications | O (manage own preferences) | O | S (institution-wide triggers) | S (platform-wide triggers) |
| People (directory) | R (limited, own class/section) | A | S | S (institution list, not personal detail) |
| Approvals | O (submit requests) | A (first-level review, where applicable) | S (approve/reject within institution) | N |
| Reports | N | R (assigned scope only) | S | S (platform/cross-institution reports) |
| Settings | O (personal preferences) | O | S (institution settings) | F (platform settings) |
| Library | R (catalog) + O (own borrow records) | R (catalog) + O (own borrow records) | S (manage catalog, issue/return, configure) | N |
| Fees | R (own) | N | S (configure, verify payments, approve exceptions) | R (aggregate/platform reporting only — **Requires Product Decision**) |
| Transport | R (own route) | N | S (manage routes, assign students, configure) | N |
| Hostel | O (apply) + R (own allocation) | N | S (manage allocation, approve requests, configure) | N |
| Messages | O (within permitted boundaries) | O (within permitted boundaries) | S (oversight/moderation, per policy) | N (unless platform-level abuse investigation — **Requires Product Decision**) |
| Mentor Connect | O (interact with assigned mentor) | A (interact with assigned mentees) | S (assign mentors, oversight) | N |
| Leave Management | N | O (own requests, status, balance and history); review or approval only if explicitly authorized | S (own institution; administration and authorized workflow actions) | N (individual records); platform aggregates subject to reporting policy |

Detailed action-level contracts for individual modules must be verified against this matrix and [scope](SCOPE-AND-BOUNDARIES.md) before implementation. A module row or reference to historical material is insufficient authority for an unspecified action. Escalate gaps as product decisions.

> **Leave Management:** Students have no access. Faculty can submit and view their own leave requests, balances and history where applicable. Institution Admin manages policies, types, records and reports in their institution and approves only where authorized by the workflow. Super Admin has no standing access to individual leave records. Staff/Management representation and the employee approval chain remain pending product approval.

### 12.2 Extended Matrix — Governance & Specialized System Roles (Representative Examples)

These examples describe conditional designs. Use an example only after the specialized role, the action, and its assignment are explicitly approved. Cross-organization actions additionally need an explicit grant.

| Domain | System Role | Scope | Permission | Approval Authority | Delegation Authority | Notes |
|---|---|---|---|---|---|---|
| **Student Management** | Academic Unit Head | School/Institute | View (unit-wide student list) | N | N (by default) | Cfg — can be widened to Manage if delegated |
| **Faculty Management** | Department Head | Department | View, Review (workload) | N (by default) | N | Assign/Manage requires explicit delegation from Institution Admin or Academic Unit Head |
| **Employee/HR Management** | HR Admin | Institution | Manage (employment records) | N | N | Explicitly excludes academic-record modification |
| **Attendance** | Department Head | Department | View, Review | N | N (by default) | Cannot mark/edit attendance directly — that remains Faculty's assigned-scope action per 12.1; Department Head's role here is oversight/review only |
| **Leave** | Institution Executive / Governance (conditional) | Explicitly approved aggregate scope only | View (approved aggregates only) | N | N | Employee leave approval is a separate workflow pending D-13. Affiliation gives no leave access. |
| **Academic Structure** | Academic Unit Head | School/Institute | View, Edit (unit-scoped structure, if delegated) | N | N (by default) | Institution Admin retains Create/Delete authority per 12.1 unless explicitly delegated |
| **Departments/Schools/Institutes** | Academic Unit Head | School/Institute (own unit) | View, Manage (departments within own unit, if delegated) | N | Cfg (may sub-delegate to Department Head) | |
| **Programs/Courses** | Academic Admin | Institution or School | Manage | N | N | |
| **Subjects** | Department Head | Department | View, propose Edit (subject-to-faculty mapping) | N | N | Final Edit authority stays with Institution Admin/Academic Admin unless delegated |
| **Timetable** | Academic Unit Head | School/Institute | Approve (unit-level timetable sign-off, if delegated) | Cfg | N | Institution Admin retains default authority per 12.1 |
| **Examination** | Examination Admin (conditional) | Institution scope, or explicit grant when Parent University/Affiliation crosses organizations | Manage approved scheduling and invigilation actions | Cfg | N | University-set examinations require reviewed resource and action boundaries. |
| **Admissions** | Admissions Admin | Institution | Manage | Cfg | N | |
| **Fees** | Finance Admin | Institution | Manage (configure, verify, approve exceptions) | Cfg | N | Mirrors 12.1's Institution Admin row when this role is not separately activated |
| **Library** | *(No dedicated System Role confirmed — see Section 8's closing note)* | — | — | — | — | Institution Admin retains this per 12.1 |
| **Hostel** | *(No dedicated System Role confirmed)* | — | — | — | — | Institution Admin retains this per 12.1 |
| **Transport** | *(No dedicated System Role confirmed)* | — | — | — | — | Institution Admin retains this per 12.1 |
| **Announcements** | Institution Executive / Governance | Institution or Parent University/Affiliation | Publish (executive announcements only) | N | N | Distinct from Faculty/Institution Admin's Notices authority per 12.1 — this is a narrower, executive-communication channel, Cfg whether it exists at all |
| **Reports/Analytics** | Institution Executive / Governance | Institution or Parent University/Affiliation | View (strategic/aggregate reports) | N | N | Not row-level student/faculty data — aggregate only, same principle as Super Admin's cross-institution reporting boundary in 12.1 |
| **Audit Logs** | Institution Admin only (governance roles do not get default audit-log access) | Institution | View | N | N | Cfg if an institution wants to extend this to a Governance designation |
| **Institution Settings** | Institution Admin | Institution | Configure | N | Cfg (may delegate specific settings, e.g., academic calendar, to Academic Admin) | |
| **User & Permission Management** | Institution Admin | Institution | Manage | N | N | System Role and Designation assignment (Section 3) is exclusively an Institution Admin action — no other role may assign System Roles to users, including governance roles |

---

## 13. Scope Matrix

Cross-reference of which System Roles typically operate at which Scope level (Cfg = institution must configure; blank = not applicable to this System Role):

| System Role | Self | Assigned | Department | School/Institute | College | Institution | Parent Univ./Affiliation | Platform |
|---|---|---|---|---|---|---|---|---|
| Student | ✓ | | | | | | | |
| Faculty | ✓ | ✓ | | | | | | |
| Department Head | ✓ | ✓ | ✓ | | | | | |
| Academic Unit Head | ✓ | | Cfg | ✓ | | | | |
| Academic Admin | ✓ | | | Cfg | | Cfg | | |
| HR Admin / Finance Admin / Examination Admin / Admissions Admin | ✓ | | | | | ✓ | Cfg (Exam Admin, Model C) | |
| Institution Admin | ✓ | | | | ✓ (Model C) | ✓ | | |
| Institution Executive / Governance | ✓ | | | | | Cfg | Cfg | |
| Super Admin | ✓ | | | | | | | ✓ |

---

## 14. Approval Matrix

*(The base Approval Workflow Matrix carries forward unchanged, now with an added Delegation Authority column reflecting Section 10.)*

| Workflow | Submitted By | Reviewed By | Approved By | Rejected By | Final Authority | Delegation Authority |
|---|---|---|---|---|---|---|
| Employee Leave Request | Faculty; eligible Staff/Management once representation is approved | Explicitly authorized workflow participant | Explicitly authorized approver | Explicitly authorized approver | Approval routing and final authority pending product decision | Explicit, scoped delegation only where approved. Students are excluded. |
| Hostel Application | Student | Institution Admin | Institution Admin | Institution Admin | Institution Admin | N (not typically delegated) |
| Transport Route Request | Student | Institution Admin | Institution Admin | Institution Admin | Institution Admin | N |
| Fee Exception / Waiver | Student (or Institution Admin) | Institution Admin | Institution Admin | Institution Admin | Institution Admin | Cfg — may delegate to Finance Admin |
| Institutional Event Proposal | Faculty | Institution Admin | Institution Admin | Institution Admin | Institution Admin | Cfg — may delegate to Academic Unit Head for School-level events |
| Timetable Change Proposal (conditional) | Faculty proposal capability pending; Faculty has view-only access in the current boundary | Institution Admin if approved | Institution Admin if approved | Institution Admin if approved | Institution Admin | Any delegation requires explicit approval |
| Institution Onboarding | Institution (external) | Super Admin | Super Admin | Super Admin | Super Admin | N (platform-level, never delegated) |
| Result Post-Publish Correction | Faculty (flags issue) | Institution Admin | Institution Admin | Institution Admin | Institution Admin | N (integrity-sensitive, not delegated) |

**Approval Separation applies throughout, unaffected by delegation:** a delegate cannot approve their own submission any more than the original authority could — delegating approval authority to a Department Head does not create an exception where that Department Head can approve their own request.

---

## 15. Role Boundaries

For every major role: **Can** / **Cannot** / **Scope** / **Delegation**.

**Super Admin** — *Can:* onboard/configure/suspend institutions, platform configuration, cross-institution aggregate reporting. *Cannot:* automatically access individual academic/personal records inside an institution; manage day-to-day institution operations. *Scope:* Platform. *Delegation:* cannot delegate platform authority to institution-scoped roles.

**Institution Admin** — *Can:* everything listed in Section 8.2, within their own institution. *Cannot:* access another institution's data; receive platform-level permissions. *Scope:* Institution (or College, Model C). *Delegation:* primary delegator to Academic Unit Head, Department Head, and specialized admins.

**Chancellor** — *Can:* whatever is explicitly configured (typically governance/strategic visibility — Section 9). *Cannot:* student/faculty attendance modification, payroll, marks modification, HR editing, day-to-day operations — none of this by default. *Scope:* Cfg. *Delegation:* Cfg, not automatic.

**Vice Chancellor** — *Can:* whatever is explicitly configured (typically broader institution-wide oversight than Chancellor — Section 9). *Cannot:* anything not explicitly assigned, regardless of title. *Scope:* Cfg. *Delegation:* Cfg.

**Pro Vice Chancellor** — *Can/Cannot:* entirely portfolio-dependent (Section 9) — no default Can/Cannot list applies uniformly. *Scope:* Cfg, per portfolio. *Delegation:* Cfg.

**Dean / Director** — configurable titles. Unit-level review requires a separate, approved Academic Unit Head assignment or scoped grant. Any sub-delegation follows the approved policy.

**HOD** — an independently assigned responsibility. Department-level visibility or actions require separately approved access. Any Department Head authority is limited to the explicitly assigned department and actions.

**HR Admin** — *Can:* manage employees/HR processes. *Cannot:* modify academic records by default. *Scope:* Institution. *Delegation:* receives from Institution Admin.

**Faculty** — *Can:* manage assigned teaching responsibilities and assigned students/classes. *Cannot:* access unassigned scope or institution-wide configuration. *Scope:* Assigned or Self, depending on the action. *Delegation:* no default authority to delegate. HOD responsibility changes neither the Faculty role nor its permissions.

**Student** — *Can:* act on own data (view, submit, request). *Scope:* Self. *Delegation:* none.

---

## 16. Example Institutional Configurations

Concrete illustrations of how the same RBAC engine produces different real-world configurations — none of these are hard-coded; they are outcomes of Section 5's model choice plus Section 10's delegation configuration.

**A small Autonomous college (Model D):** Institution Admin retains the approved institution authority. HOD can be recorded as a responsibility. Departmental access outside base permissions still requires a separately approved assignment.

**A large Centralized university (Model A):** Institution Admin retains institution authority. If specialized roles are approved, the university may assign narrow School/Department review scopes separately from Dean or HOD titles.

**A Decentralized university (Model B):** Institution Admin delegates substantially more — timetable sign-off, event approval, faculty workload review — to each School's Academic Unit Head, who may further sub-delegate a narrower slice to that School's Department Heads. Two Schools within the same institution can have different delegation configurations.

**A University with Affiliated Colleges (Model C):** the university’s authority over college resources must be explicitly scoped and granted when it crosses organizations. A college’s Institution Admin role and scope are assigned independently of its Principal designation.

**A Hybrid institution (Model E):** HR/Finance/Examination remain centralized at Institution Admin, while academic administration is delegated per-School to Academic Unit Heads — demonstrating that centralization and delegation are chosen per-function, not institution-wide as a single switch.

---

## 17. Security / Authorization Rules

*(This section consolidates content that previously stood as separate top-level sections in the base document — Data Access Boundaries, Cross-Institution Security Rules, Delete & Data Retention Rules, Special/Sensitive Permissions, Audit Logging Recommendations, and AI Feature Consideration. All content is preserved unchanged; only the location moved, to fit the new 18-section structure.)*

### 17.1 Data Access Boundaries
**Student → Self Scope:** own profile, attendance, submissions, results (post-publish), fee status, hostel/transport/library records, mentor relationship, messages. No access to any other student's data.
**Faculty → Assigned Scope:** assigned classes' rosters, attendance, assignments, exams, results; assigned mentees. No access to unassigned classes/departments, Fees/Transport/Hostel administration, or institution-wide user management.
**Department Head → Department Scope** *(new, per Section 8.6)*: department faculty/student visibility and review, within the department only.
**Academic Unit Head → School/Institute Scope** *(new, per Section 8.5)*: unit-wide academic visibility and review, within the unit only.
**Institution Admin → Institution Scope:** all academic/operational/administrative data within their own `organization_id`. Zero access to any other institution's data.
**Super Admin → Platform Scope:** institution accounts, platform configuration, cross-institution aggregate reporting. **Not** automatic access to individual academic/personal/financial records inside any institution — requires an explicit, audited support-access action (**Requires Product Decision**).

### 17.2 Cross-Institution Security Rules
**Institution Admin must NOT:** access/list/search users of another institution; view/modify/export another institution's data; discover another institution's existence via any UI/API response.
**Faculty must NOT:** access students/classes/departments outside explicit assignment, even within their own institution.
**Department Head / Academic Unit Head must NOT** *(new)*: access data outside their Department/School scope respectively, even within their own institution, absent explicit delegation widening that scope.
**Student must NOT:** access another student's private data under any circumstance.
**Super Admin:** cross-institution access limited to platform administration and aggregate/statistical reporting; deeper access requires a defined, audited support-access process (**Requires Product Decision**).

### 17.3 Ownership and Editing Rules
See Section 11 — carried forward there as part of Resource-Level Authorization.

### 17.4 Delete and Data Retention Rules

| Module / Record Type | Deletion Behavior | Authority |
|---|---|---|
| User accounts (Student/Faculty) | Soft delete/deactivate only | Institution Admin (within institution) |
| Institution accounts | Soft suspend, defined offboarding process before hard delete (**Requires Product Decision** on retention period) | Super Admin |
| Attendance records | No deletion — corrections only, audit-logged | Faculty (within T+2 window, per `SCOPE-AND-BOUNDARIES.md`), Institution Admin (override) |
| Assignments/Submissions | Soft delete (archive) for assignments; submissions generally non-deletable once submitted (**Requires Product Decision** on exceptions) | Faculty (own, pre-grading), Institution Admin (exceptional) |
| Results | No deletion — corrections only, audit-logged | Institution Admin only |
| Notices | Soft delete/archive | Author (own, within window), Institution Admin (any) |
| Library records | Soft delete/archive | Institution Admin |
| Fee records | No deletion — documented adjustment only | Institution Admin, audit-logged |
| Hostel/Transport allocation records | Soft delete/archive | Institution Admin |
| Messages | **Requires Product Decision** — true delete vs. "hide from my view" | Pending decision |

**General rule:** where deletion behavior isn't explicitly defined, default to soft delete/archive with audit log; flag edge cases as **Requires Product Decision** rather than asserting an unconfirmed hard-delete capability.

### 17.5 Special / Sensitive Permissions

| Permission | Who Can Perform | Scope | Restrictions | Approval Needed? | Audit Logging |
|---|---|---|---|---|---|
| Delete/deactivate a user account | Institution Admin (own institution), Super Admin (Institution Admin accounts) | Institution / Platform | Soft delete only | No, but should be logged | **Required** |
| Suspend/offboard an institution | Super Admin | Platform | — | Recommended internal sign-off (**Requires Product Decision**) | **Required** |
| Financial modification (fee adjustment, refund) | Institution Admin (or Finance Admin, if delegated) | Institution | — | Recommended dual sign-off above a threshold (**Requires Product Decision**) | **Required** |
| Post-publish result modification | Institution Admin | Institution | Must reference correction reason | Recommended | **Required** |
| Attendance override (post-T+2 correction) | Institution Admin | Institution | Must reference correction reason | Recommended | **Required** |
| System/platform configuration change | Super Admin | Platform | — | Recommended for high-impact settings | **Required** |
| Cross-institution data access (support scenario) | Super Admin | Platform → specific institution | Time-boxed, purpose-logged | **Required** (formal support-access request) | **Required** |
| Role/Designation/System Role assignment for a user | Institution Admin (within institution), Super Admin (Institution Admin role) | Institution / Platform | Institution Admin is the exclusive assigner within their institution — see Section 12.2's User & Permission Management row | Recommended | **Required** |
| Delegation grant/revocation *(new)* | Institution Admin (primary), Academic Unit Head (sub-delegation, if institution allows) | Institution / School / Department | Must be an explicit, recorded grant per Section 10 — never inferred | Recommended | **Required** |

### 17.6 Audit Logging Recommendations

| Action Category | Logging Status |
|---|---|
| Role / Designation / System Role changes | **Required for Security** |
| Delegation grants and revocations *(new)* | **Required for Security** |
| User account creation/deactivation | **Required for Security** |
| Attendance modifications (post-T+2) | **Required for Security** |
| Result modifications (any post-publish) | **Required for Security** |
| Fee changes (adjustments, refunds, waivers) | **Required for Security** |
| Approval decisions (Section 14) | **Recommended** |
| Institution configuration changes | **Recommended** |
| Cross-institution/support access by Super Admin | **Required for Security** |
| Login/authentication events | **Recommended** |
| Message moderation/deletion actions | **Requires Product Decision** |

**Note:** this documents what *should* be logged once the audit-log service is built — it does not assert current implementation status.

### 17.7 AI Feature Consideration

**Future Scope — Not Included in Current RBAC Implementation.** No permissions in this document relate to AI features, consistent with Syncora's confirmed AI exclusion (`SCOPE-AND-BOUNDARIES.md`'s AI Boundary). This restructuring does not introduce any AI-related roles, permissions, or scaffolding — the added generalization (Designation/System Role/Scope/Delegation) is purely organizational-structure modeling, not AI-adjacent in any way.

---

## 18. Future Extensibility

### 18.1 Roles/Designations Not Yet Confirmed as Active

*(Carried forward from the base model's Future Roles section, now reframed in Designation/System Role terms.)*

- **Librarian, Transport Manager, Hostel Warden** — would become specialized admin System Roles (following the Section 8.7–8.10 pattern) receiving delegated, module-scoped authority from Institution Admin, if/when confirmed. Not implemented today — see Section 8's closing note.
- **Parent** — still unresolved whether it's in scope at all (see `SCOPE-AND-BOUNDARIES.md`). If confirmed, it would be a new System Role with Self-adjacent Scope (a Parent's "self" scope would resolve to their linked child's data — a genuinely new scope-resolution pattern not covered by Section 6 as written, flagged here for future design work).
- **Staff / Management** (per the Leave Management decision in `SCOPE-AND-BOUNDARIES.md`) — remains **Requires Product Decision** on exact System Role representation; this document's specialized-admin pattern (Section 8.7–8.10) is the most likely fit once resolved, but this restructuring does not resolve it.

### 18.2 Extensibility Principles

- New institutional models beyond the five named in Section 5 do not require new architecture — they require new Scope/Delegation configurations using the existing System Role set, or (rarely) a new specialized-admin System Role following the Section 8.7–8.10 pattern.
- New Designations can always be added by an institution without touching this document, as long as they map to an existing System Role (Section 3). Only a genuinely new *functional* capability requires a new System Role and a document update.
- Any new System Role, Scope level, or Delegation type must be added here **before** implementation — consistent with the base model's change-control principle (see `SCOPE-AND-BOUNDARIES.md`'s Change Control section).

### 18.3 Final Quality Check

- [x] All four named institutional models (Sections 5.1–5.4) are supported, plus Hybrid/Custom (5.5).
- [x] Designation and System Role are separated throughout (Section 3).
- [x] Dean and Director designations are independent of Academic Unit Head access.
- [x] Governance, leadership and HOD titles can be recorded without activating roles.
- [x] HR Admin is a conditional role design. HRMS and payroll remain outside current scope.
- [x] Institution Admin, Faculty, and Student are preserved unchanged from the base model.
- [x] Scope is independent from Designation (Section 6 vs. Section 3).
- [x] Permissions are independent from Designation (Section 7 vs. Section 3).
- [x] HOD does not automatically receive institution-wide authority (Section 8.6, 15).
- [x] Dean/Director does not automatically receive institution-wide authority (Section 8.5, 15).
- [x] Chancellor and Vice Chancellor do not automatically receive unrestricted operational permissions (Section 9, 15).
- [x] Centralized and Decentralized institutions use the same RBAC architecture (Section 5.1 vs. 5.2, same underlying Sections 6–11).
- [x] Affiliated Colleges are represented without being treated as departments (Section 5.3, Section 6's Parent University/Affiliation scope).
- [x] Autonomous institutions are represented (Section 5.4).
- [x] The same approved functional role can be assigned independently of local title wording.
- [x] Permission delegation is explicitly supported (Section 10).
- [x] Resource-level authorization is defined (Section 11).
- [x] The matrix does not hard-code any one university's hierarchy — Section 4's structure is explicitly configurable-depth, and Section 5.5 confirms institutions are not limited to the five named patterns.

---

Product approval is required before changing access boundaries. Employee leave authorization details, specialized role activation and the other pending workflows are tracked in the [decision register](../05-decisions/README.md).
