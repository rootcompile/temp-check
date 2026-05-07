import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { api } from '../services/api'

interface Eligibility {
  riskScore: number
  decision: string
  reasonCodes: { code: string; description: string }[]
  recommendedLimit?: number
  attestation?: {
    txHash: string
    attestationId: string
    contractAddress: string
    chainId: number
    mode: string
  } | null
}

interface LoanRecord {
  id: string
  amount: number
  status: string
  termMonths: number
  monthlyPayment: number
  interestRatePct: number
  appliedAt: string
  chainId?: number | null
  contractAddress?: string | null
  onChainLoanId?: string | null
  createTxHash?: string | null
  statusTxHash?: string | null
}

function shortHash(hash?: string | null) {
  if (!hash) return null
  return `${hash.slice(0, 10)}…${hash.slice(-6)}`
}

export default function Loans() {
  const [eligibility, setEligibility] = useState<Eligibility | null>(null)
  const [loans, setLoans] = useState<LoanRecord[]>([])
  const [applyForm, setApplyForm] = useState({ amount: '', termMonths: '12' })
  const [appliedMsg, setAppliedMsg] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [eligibilityLoading, setEligibilityLoading] = useState(true)
