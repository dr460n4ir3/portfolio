export const DATA_TYPES = ['sql', 'csv', 'json', 'xml', 'doc', 'xls', 'xlsx', 'html', 'txt'] as const;
export const PII_TYPES = [
  'name', 'email', 'phone', 'address', 'ssn', 'dob',
  'gender', 'race', 'ethnicity', 'religion', 'nationality'
] as const;

export type DataType = typeof DATA_TYPES[number];
export type PiiType = typeof PII_TYPES[number];

export type Import = {
  title: string;
  dataType: DataType;
  description: string;
  source: string;
  piiChecked: boolean;
  piiType: PiiType[];
  piiDescription: string;
  promptInjectionChecked: boolean;
  approved: boolean;
  approvedBy?: string;
  approvedDate?: Date;
};

export type ImportResult =
  | { ok: true; import: Import }
  | { ok: false; reasons: string[] };

// Rules an import must pass. Each returns an error message, or null if it passes.
const rules: ((i: Import) => string | null)[] = [
  (i) => (DATA_TYPES.includes(i.dataType) ? null : `dataType must be one of: ${DATA_TYPES.join(', ')}`),
  (i) => (i.piiChecked ? null : 'PII check has not been done'),
  (i) => (i.promptInjectionChecked ? null : 'Prompt injection check has not been done'),
  (i) => (i.piiType.every((t) => PII_TYPES.includes(t)) ? null : 'Unknown piiType value'),
  (i) => (i.piiType.length === 0 || i.piiDescription.trim() ? null : 'PII found but piiDescription is empty'),
  (i) => (i.approved ? null : 'Import has not been approved'),
  (i) => (i.approved && !i.approvedBy ? 'approvedBy is missing' : null),
  (i) => (i.approved && !i.approvedDate ? 'approvedDate is missing' : null)
];

// Rejects the import if any rule fails, and says why.
export const checkImport = (i: Import): ImportResult => {
  const reasons = rules.map((rule) => rule(i)).filter((r): r is string => r !== null);
  return reasons.length === 0 ? { ok: true, import: i } : { ok: false, reasons };
};
