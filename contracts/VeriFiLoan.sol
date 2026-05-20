            borrower: borrower,
            amountCents: amountCents,
            interestRateBps: interestRateBps,
            termMonths: termMonths,
            monthlyPaymentCents: monthlyPaymentCents,
            status: LoanStatus.Pending,
            createdAt: uint64(block.timestamp),
            approvedAt: 0,
            disbursedAt: 0
        });

        offChainIdToLoanId[offChainId] = loanId;
        _borrowerLoans[borrower].push(loanId);

        emit LoanCreated(loanId, offChainId, borrower, amountCents, interestRateBps, termMonths);
    }

    function approveLoan(uint256 loanId) external onlyPlatform {
        _transition(loanId, LoanStatus.Pending, LoanStatus.Approved);
        loans[loanId].approvedAt = uint64(block.timestamp);
    }

    function rejectLoan(uint256 loanId) external onlyPlatform {
        _transition(loanId, LoanStatus.Pending, LoanStatus.Rejected);
    }

    function disburseLoan(uint256 loanId) external onlyPlatform {
        _transition(loanId, LoanStatus.Approved, LoanStatus.Disbursed);
        loans[loanId].disbursedAt = uint64(block.timestamp);
    }

    function markRepaid(uint256 loanId) external onlyPlatform {
        _transition(loanId, LoanStatus.Disbursed, LoanStatus.Repaid);
    }

    function markDefaulted(uint256 loanId) external onlyPlatform {
        Loan storage loan = loans[loanId];
        if (loan.borrower == address(0)) revert LoanNotFound();
        if (loan.status != LoanStatus.Disbursed && loan.status != LoanStatus.Approved) {
            revert InvalidStatusTransition(loan.status, LoanStatus.Defaulted);
        }
        LoanStatus prev = loan.status;
        loan.status = LoanStatus.Defaulted;
        emit LoanStatusUpdated(loanId, prev, LoanStatus.Defaulted);
    }

    function getBorrowerLoans(address borrower) external view returns (uint256[] memory) {
        return _borrowerLoans[borrower];
    }

    function getLoan(uint256 loanId) external view returns (Loan memory) {
        if (loans[loanId].borrower == address(0)) revert LoanNotFound();
        return loans[loanId];
    }

    function _transition(uint256 loanId, LoanStatus expected, LoanStatus next) internal {
        Loan storage loan = loans[loanId];
        if (loan.borrower == address(0)) revert LoanNotFound();
        if (loan.status != expected) revert InvalidStatusTransition(loan.status, next);
        loan.status = next;
        emit LoanStatusUpdated(loanId, expected, next);
    }
}
