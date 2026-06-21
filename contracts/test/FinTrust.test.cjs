    const stored = await loan.getLoan(1);
    expect(stored.status).to.equal(2); // Disbursed
  });

  it('non-platform cant create', async function () {
    const offChainId = ethers.id('loan-uuid-3');
    await expect(
      loan.connect(borrower).createLoan(offChainId, borrower.address, 1000, 100, 1, 100)
    ).to.be.revertedWithCustomError(loan, 'Unauthorized');
  });
});

describe('TrustAttestation', function () {
  let attestation, attester, subject;

  beforeEach(async function () {
    [, attester, subject] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory('TrustAttestation');
    attestation = await Factory.deploy(attester.address);
    await attestation.waitForDeployment();
  });

  it('writes a score', async function () {
    const decisionHash = ethers.id('approve');
    const factorsHash = ethers.id('factors');
    await expect(
      attestation.connect(attester).attest(subject.address, 42, decisionHash, factorsHash, '1.0.0')
    )
      .to.emit(attestation, 'TrustAttested')
