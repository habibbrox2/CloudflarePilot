export type Result<T, E extends string = string> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export type CloudflareAccountId = string & {
  readonly __brand: "CloudflareAccountId";
};

export type CloudflareZoneId = string & {
  readonly __brand: "CloudflareZoneId";
};

export type OperationRisk = "read" | "write" | "destructive";

export interface OperationProposal<TInput = unknown> {
  readonly id: string;
  readonly resource: string;
  readonly action: string;
  readonly risk: OperationRisk;
  readonly input: TInput;
  readonly createdAt: string;
}

export interface ApprovalDecision {
  readonly proposalId: string;
  readonly approved: boolean;
  readonly decidedAt: string;
}
