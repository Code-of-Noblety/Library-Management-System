UPDATE FINES
SET PaymentStatus = 'Paid'
WHERE fineID = ? AND PaymentStatus = 'Unpaid';