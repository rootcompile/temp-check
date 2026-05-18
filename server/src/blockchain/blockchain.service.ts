  );

  if (env.blockchain.mode === 'simulation') {
    return {
      mode: 'simulation',
      chainId: env.blockchain.chainId,
      txHash: simulateTxHash(`attest:${input.subjectAddress}:${input.riskScore}`),
      contractAddress,
      onChainId: String(Math.floor(Math.random() * 1_000_000) + 1),
    };
  }

  const { publicClient: pc, walletClient: wc, account: acc } = getLiveClients();
  if (!env.blockchain.attestationContractAddress) {
    throw new Error('ATTESTATION_CONTRACT_ADDRESS is required for live mode');
  }

  const hash = await wc.writeContract({
    address: env.blockchain.attestationContractAddress as Hex,
    abi: trustAttestationAbi,
    functionName: 'attest',
    args: [
      input.subjectAddress as Hex,
      BigInt(input.riskScore),
      decisionHash,
      factorsHash,
      input.modelVersion,
    ],
    account: acc,
    chain: wc.chain,
  });

  await pc.waitForTransactionReceipt({ hash });

  const onChainId = String(
    await pc.readContract({
      address: env.blockchain.attestationContractAddress as Hex,
      abi: trustAttestationAbi,
      functionName: 'latestAttestationId',
      args: [input.subjectAddress as Hex],
