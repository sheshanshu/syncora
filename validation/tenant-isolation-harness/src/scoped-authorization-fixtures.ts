const now = Date.parse('2030-04-10T12:00:00Z');

type Window = { starts: number; ends: number; revoked?: number };
export type Delegation = Window & {
  id: string; organizationId: string; issuer: string; recipient: string; unit: string;
};
export type Appointment = {
  id: string; membershipId: string; kind: 'title' | 'duty'; label: string;
  unit: string; starts: number; ends?: number;
};
export type ComplianceGrant = Window & {
  id: string; owner: string; recipientOrganization: string; recipient: string;
  resourceId: string; purpose: string; affiliationDependent: boolean; issuer: string;
};
type Unit = { id: string; owner: string; type: 'campus' | 'faculty' | 'department' };
export type ParentAssignment = { owner: string; unit: string; parent: string; starts: number; ends?: number };
type Leave = {
  id: string; owner: string; applicant: string; unit: string; escalated: boolean; approved: boolean;
};

export function scopedFixtures() {
  const roles = new Map<string, 'FACULTY' | 'INSTITUTION_ADMIN' | 'STUDENT'>([
    ['x-a', 'FACULTY'], ['x-b', 'FACULTY'], ['y-a', 'FACULTY'],
    ['admin-a', 'INSTITUTION_ADMIN'], ['admin-b', 'FACULTY'], ['student-a', 'STUDENT'],
  ]);
  const leaves: Leave[] = [
    { id: 'own', owner: 'org-a', applicant: 'x', unit: 'dept-a', escalated: false, approved: false },
    { id: 'sibling', owner: 'org-a', applicant: 'x', unit: 'dept-b', escalated: false, approved: false },
    { id: 'delegate-own', owner: 'org-a', applicant: 'y', unit: 'dept-a', escalated: false, approved: false },
    { id: 'escalated', owner: 'org-a', applicant: 'x', unit: 'dept-b', escalated: true, approved: false },
    { id: 'foreign', owner: 'org-b', applicant: 'x', unit: 'dept-b', escalated: true, approved: false },
  ];
  const appointments: Appointment[] = [
    { id: 'professor', membershipId: 'y-a', kind: 'title', label: 'Professor', unit: 'dept-b', starts: now - 100 },
    { id: 'hod', membershipId: 'y-a', kind: 'duty', label: 'Department Head', unit: 'dept-a', starts: now - 100 },
  ];
  const delegations: Delegation[] = [];
  const grant: ComplianceGrant = {
    id: 'compliance-a-to-b', owner: 'org-a', recipientOrganization: 'org-b',
    recipient: 'x-b', resourceId: 'alpha', purpose: 'fixture-compliance',
    affiliationDependent: true, starts: now - 100, ends: now + 100, issuer: 'admin-a',
  };
  const issuedGrants: ComplianceGrant[] = [];
  const units: Unit[] = [
    { id: 'campus-a', owner: 'org-a', type: 'campus' },
    { id: 'faculty-a', owner: 'org-a', type: 'faculty' },
    { id: 'faculty-b', owner: 'org-a', type: 'faculty' },
    { id: 'faculty-nested', owner: 'org-a', type: 'faculty' },
    { id: 'dept-a', owner: 'org-a', type: 'department' },
    { id: 'dept-b', owner: 'org-a', type: 'department' },
    { id: 'campus-b', owner: 'org-b', type: 'campus' },
    { id: 'faculty-b', owner: 'org-b', type: 'faculty' },
    { id: 'foreign-faculty', owner: 'org-b', type: 'faculty' },
  ];
  const parents: ParentAssignment[] = [
    { owner: 'org-a', unit: 'faculty-a', parent: 'campus-a', starts: now - 100 },
    { owner: 'org-a', unit: 'faculty-b', parent: 'campus-a', starts: now - 100 },
    { owner: 'org-a', unit: 'faculty-nested', parent: 'faculty-a', starts: now - 100 },
    { owner: 'org-a', unit: 'dept-a', parent: 'faculty-a', starts: now - 100 },
    { owner: 'org-a', unit: 'dept-b', parent: 'faculty-b', starts: now - 100 },
    { owner: 'org-b', unit: 'faculty-b', parent: 'campus-b', starts: now - 100 },
    { owner: 'org-b', unit: 'foreign-faculty', parent: 'campus-b', starts: now - 100 },
  ];
  return {
    now, roles, leaves, appointments, delegations, grant, issuedGrants, affiliationActive: true,
    grantMandate: {
      id: 'fixture-college-compliance-mandate', issuer: 'admin-a', owner: 'org-a',
      recipientOrganization: 'org-b', recipient: 'x-b', resourceId: 'shared',
      purpose: 'fixture-compliance', ends: now + 200,
    },
    units, parents,
    hierarchyMandate: { actor: 'admin-a', owner: 'org-a', units: new Set(['faculty-a', 'dept-a']) },
    platformActors: new Set(['operator', 'admin']),
    administrator: { membershipId: 'admin-a', organizationId: 'org-a', delegableUnit: 'dept-a', ends: now + 1000 },
  };
}
