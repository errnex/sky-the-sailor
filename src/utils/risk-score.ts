import type {
  ApprovalSummary,
  ApprovalType,
  RevokeRecommendation,
  RiskLevel,
  TokenApproval,
  WalletRisk
} from "@/types/security-risk";

const MAX_UINT_256 = (1n << 256n) - 1n;
const UNLIMITED_THRESHOLD = MAX_UINT_256 / 2n;

export function detectUnlimitedApproval(rawAllowance: string) {
  try {
    return BigInt(rawAllowance || "0") >= UNLIMITED_THRESHOLD;
  } catch {
    return false;
  }
}

export function calculateApprovalRisk(params: {
  rawAllowance: string;
  spenderUsageCount: number;
  failedTransactionsWithSpender: number;
}): {
  approvalType: ApprovalType;
  riskLevel: RiskLevel;
  revokeRecommendation: RevokeRecommendation;
} {
  const unlimited = detectUnlimitedApproval(params.rawAllowance);

  if (unlimited && (params.spenderUsageCount <= 1 || params.failedTransactionsWithSpender > 0)) {
    return {
      approvalType: "Unlimited Approval",
      riskLevel: "High",
      revokeRecommendation: "Recommended to revoke"
    };
  }

  if (unlimited || params.spenderUsageCount <= 1 || params.failedTransactionsWithSpender > 0) {
    return {
      approvalType: unlimited ? "Unlimited Approval" : "Limited Approval",
      riskLevel: "Medium",
      revokeRecommendation: "Review before revoke"
    };
  }

  return {
    approvalType: "Limited Approval",
    riskLevel: "Low",
    revokeRecommendation: "Safe but monitor"
  };
}

export function buildApprovalSummary(approvals: TokenApproval[]): ApprovalSummary {
  return {
    totalApprovedContracts: new Set(approvals.map((approval) => approval.spenderContractAddress)).size,
    unlimitedApprovals: approvals.filter((approval) => approval.approvalType === "Unlimited Approval").length,
    highRiskApprovals: approvals.filter((approval) => approval.riskLevel === "High").length,
    mediumRiskApprovals: approvals.filter((approval) => approval.riskLevel === "Medium").length,
    lowRiskApprovals: approvals.filter((approval) => approval.riskLevel === "Low").length
  };
}

export function calculateWalletRiskScore(params: {
  totalTransactions: number;
  failedTransactions: number;
  uniqueContractsInteracted: number;
  walletAgeDays: number;
  activeDays: number;
  unlimitedApprovalCount: number;
  recentActivity: number;
  totalGasUsed: string;
}): WalletRisk {
  const totalTransactions = params.totalTransactions;
  const failedRatio = totalTransactions > 0 ? params.failedTransactions / totalTransactions : 0;
  const transactionFrequency = params.walletAgeDays > 0 ? totalTransactions / params.walletAgeDays : totalTransactions;

  const failedScore = Math.min(failedRatio * 100, 100) * 0.25;
  const ageScore = params.walletAgeDays < 14 ? 20 : params.walletAgeDays < 60 ? 12 : 4;
  const uniqueScore = Math.min(params.uniqueContractsInteracted / 40, 1) * 20;
  const approvalScore = Math.min(params.unlimitedApprovalCount / 10, 1) * 25;
  const frequencyScore = Math.min(transactionFrequency / 20, 1) * 10;
  const riskScore = Math.round(Math.min(100, failedScore + ageScore + uniqueScore + approvalScore + frequencyScore));

  return {
    riskScore,
    riskLevel: scoreToRiskLevel(riskScore),
    totalTransactions,
    failedTransactions: params.failedTransactions,
    successTransactions: Math.max(totalTransactions - params.failedTransactions, 0),
    uniqueContractsInteracted: params.uniqueContractsInteracted,
    walletAgeDays: params.walletAgeDays,
    activeDays: params.activeDays,
    transactionFrequency,
    totalGasUsed: params.totalGasUsed,
    recentActivity: params.recentActivity
  };
}

export function generateRiskExplanation(walletRisk: WalletRisk, approvalSummary: ApprovalSummary) {
  const reasons: string[] = [];

  if (walletRisk.failedTransactions > 0) {
    reasons.push(`${walletRisk.failedTransactions} failed transaction(s)`);
  }

  if (walletRisk.walletAgeDays < 30) {
    reasons.push(`wallet age is still new at ${walletRisk.walletAgeDays} day(s)`);
  }

  if (walletRisk.uniqueContractsInteracted > 25) {
    reasons.push(`${walletRisk.uniqueContractsInteracted} unique contract interactions`);
  }

  if (approvalSummary.unlimitedApprovals > 0) {
    reasons.push(`${approvalSummary.unlimitedApprovals} unlimited token approval(s)`);
  }

  if (walletRisk.transactionFrequency > 10) {
    reasons.push(`high activity frequency of ${walletRisk.transactionFrequency.toFixed(2)} transaction(s) per day`);
  }

  if (reasons.length === 0) {
    reasons.push("failed transaction ratio is low, activity is stable, and no high-risk approval was detected");
  }

  return `Wallet ini dikategorikan ${walletRisk.riskLevel} Risk karena ${reasons.join(", ")}.`;
}

function scoreToRiskLevel(score: number): RiskLevel {
  if (score >= 70) return "High";
  if (score >= 35) return "Medium";
  return "Low";
}