# ADR-013 · Designation and organizational structure model

**Status** Pending Approval  
**Date** 2026-12-26

## Context

Institutions need configurable titles independent of role grants.

## Decision

- [D-11](README.md#d-11) proposes independent designation and responsibility assignments, scoped to memberships and optionally units. Permit concurrency conceptually; approve assignment multiplicity, effective history, transitions and launch UI separately.
- [D-12](README.md#d-12) proposes a configurable typed hierarchy with affiliations represented separately. Approve unit types, parent policy, depth, reorganization and authorization effects independently.

## Alternatives considered

For D-11, compare one active title plus separate duties with concurrent titles. For D-12, compare a configurable typed tree, a directed acyclic graph for justified multiple parents, and fixed levels. Preserve optional institutional units, reject cycles, and retain effective history through reorganization.

## Consequences

Supports varied title systems and audit history. Approve multiplicity, assignment lifecycle and history. Preserve no automatic title-based grants.

## Security implications

Assignment lifecycle and presentation could become ambiguous.

## Dependencies

D-11 depends on D-03 and coordinates with the unit and specialized-role decisions in D-12 and D-13. D-12 depends on D-01 and membership scoping from D-03. Neither title nor duty grants access.

## Related documents

[Decision register](README.md) · [Architecture reference](../03-architecture/DATA-MODEL.md)

## Confirmed boundary and proposed representation

Institution-defined academic, leadership, administrative and non-academic titles are supported. The institution manages title and responsibility history independently of authority. Examples include Lecturer, Dean, Registrar and Librarian. A Professor may hold HOD responsibility or a Faculty member may coordinate examinations. Titles never activate system roles or permissions. Proposed designation assignments attach to memberships with independent history and support concurrent assignments where policy approves. D-11 and D-12 govern multiplicity, assignment lifecycle, unit types and allowed hierarchy operations. Affiliations remain separate from internal unit structure.

[Permission matrix](../01-product/ROLE-PERMISSION-MATRIX.md) · [Assignment lifecycle](../03-architecture/DATA-MODEL.md#designation-and-responsibility-assignment-lifecycle) · [Hierarchy lifecycle](../03-architecture/DATA-MODEL.md#organizational-hierarchy-lifecycle)
