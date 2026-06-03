import type { HexAddress } from "@/types";

export type ApprovalType = "Limited Approval" | "Unlimited Approval";
export type RiskLevel = "Low" | "Medium" | "High";
export type RevokeRecommendation = "Safe but monitor" | "Review before revoke" | "Recommended to revoke";

export type TokenApproval = {
  id: string;
  tokenName: string;
  tokenSymbol: string;
  tokenContractAddress: HexAddress;
  spenderContractAddress: HexAddress;
  allowanceAmount: string;
  rawAllowance: string;
  approvalType: ApprovalType;
  riskLevel: RiskLevel;
  revokeRecommendation: RevokeRecommendation;
  estimated: boolean;
  chainId: number;
  chainName: string;
};

export type ApprovalSummary = {
  totalApprovedContracts: number;
  unlimitedApprovals: number;
  highRiskApprovals: number;
  mediumRiskApprovals: number;
  lowRiskApprovals: number;
};

export type WalletRisk = {
  riskScore: number;
  riskLevel: RiskLevel;
  totalTransactions: number;
  failedTransactions: number;
  successTransactions: number;
  uniqueContractsInteracted: number;
  walletAgeDays: number;
  activeDays: number;
  transactionFrequency: number;
  totalGasUsed: string;
  recentActivity: number;
};

export type SecurityRiskResponse = {
  walletAddress: HexAddress;
  approvalSummary: ApprovalSummary;
  approvals: TokenApproval[];
  walletRisk: WalletRisk;
  riskExplanation: string;
};

export type SecurityRiskRequest = {
  walletAddress: HexAddress;
  chainId?: number;
  chainIds?: number[];
};