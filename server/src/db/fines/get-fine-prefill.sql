SELECT
    t.transactionID AS transactionId,
    s.studentNumber AS studentId,
    CONCAT_WS(' ', s.FirstName, s.MiddleName, s.LastName) AS studentName,
    b.Title AS bookTitle,
    t.copyID AS copyId,
    t.BorrowDate AS borrowDate,
    t.DueDate AS dueDate,
    t.ReturnDate AS returnDate,
    GREATEST(DATEDIFF(COALESCE(t.ReturnDate, CURDATE()), t.DueDate), 0) AS daysLate,
    EXISTS (SELECT 1 FROM FINES f WHERE f.transactionID = t.transactionID) AS hasFine
FROM BORROW_TRANSACTIONS t
JOIN STUDENT s ON s.studentID = t.studentID
JOIN BOOK_COPIES c ON c.copyID = t.copyID
JOIN BOOKS b ON b.bookID = c.bookID
WHERE t.transactionID = ?;