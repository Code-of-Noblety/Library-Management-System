UPDATE BORROW_TRANSACTIONS
SET ReturnDate = CURDATE(), Status = 'Returned'
WHERE transactionID = ?;