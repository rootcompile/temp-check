import { useEffect, useState } from 'react'
import { Card } from '../components/ui/Card'
import { api } from '../services/api'

interface ChainData {
  mode: string
  enabled: boolean
  chainId: number
  loanContract: string | null
  attestationContract: string | null
  walletAddress: string | null
  onChainLoans: {
    id: string
    amount: number
    status: string
    chainId: number | null
    contractAddress: string | null
    onChainLoanId: string | null
    createTxHash: string | null
    statusTxHash: string | null
    appliedAt: string
  }[]
  trustAttestations: {
    id: string
    riskScore: number
    decision: string
    modelVersion: string
    chainId: number | null
    attestationContract: string | null
    attestationId: string | null
    attestationTxHash: string | null
    createdAt: string
  }[]
}

function shortHash(hash?: string | null) {
