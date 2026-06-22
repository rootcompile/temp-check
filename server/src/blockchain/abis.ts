  {
    type: 'function',
    name: 'getLatestAttestation',
    stateMutability: 'view',
    inputs: [{ name: 'subject', type: 'address' }],
    outputs: [
      {
        name: '',
        type: 'tuple',
        components: [
          { name: 'subject', type: 'address' },
          { name: 'riskScore', type: 'uint256' },
          { name: 'decisionHash', type: 'bytes32' },
          { name: 'factorsHash', type: 'bytes32' },
          { name: 'modelVersion', type: 'string' },
          { name: 'attestedAt', type: 'uint64' },
          { name: 'attester', type: 'address' },
        ],
      },
    ],
  },
] as const;
