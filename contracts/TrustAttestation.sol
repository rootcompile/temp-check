    );

    error Unauthorized();
    error InvalidAddress();
    error InvalidScore();
    error AttestationNotFound();

    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }

    modifier onlyAttester() {
        if (msg.sender != attesterRole && msg.sender != owner) revert Unauthorized();
        _;
    }

    constructor(address initialAttester) {
        if (initialAttester == address(0)) revert InvalidAddress();
        owner = msg.sender;
        attesterRole = initialAttester;
        emit OwnershipTransferred(address(0), msg.sender);
        emit AttesterUpdated(address(0), initialAttester);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert InvalidAddress();
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    function setAttester(address newAttester) external onlyOwner {
        if (newAttester == address(0)) revert InvalidAddress();
        emit AttesterUpdated(attesterRole, newAttester);
        attesterRole = newAttester;
    }

    // riskScore is 0-100 (lower = better for us)
    function attest(
        address subject,
        uint256 riskScore,
        bytes32 decisionHash,
        bytes32 factorsHash,
        string calldata modelVersion
    ) external onlyAttester returns (uint256 attestationId) {
        if (subject == address(0)) revert InvalidAddress();
        if (riskScore > 100) revert InvalidScore();

