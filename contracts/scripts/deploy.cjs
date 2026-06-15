  console.log(`BLOCKCHAIN_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`);
  console.log(`LOAN_CONTRACT_ADDRESS=${loanAddress}`);
  console.log(`ATTESTATION_CONTRACT_ADDRESS=${attestationAddress}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
