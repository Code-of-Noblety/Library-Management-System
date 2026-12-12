SELECT
    f.fineID AS fineId,
    f.transactionID AS transactionId,
    s.studentNumber AS studentId,
    CONCAT_WS(' ', s.FirstName, s.MiddleName, s.LastName) AS studentName,
    b.Title AS bookTitle,
    f.Reason AS reason,
    f.Amount AS amount,
    f.PaymentStatus AS paymentStatus
FROM FINES f
JOIN BORROW_TRANSACTIONS t ON t.transactionID = f.transactionID
JOIN STUDENT s ON s.studentID = t.studentID
JOIN BOOK_COPIES c ON c.copyID = t.copyID
JOIN BOOKS b ON b.bookID = c.bookID
WHERE (? = '' OR f.PaymentStatus = ?)
ORDER BY f.fineID DESC;