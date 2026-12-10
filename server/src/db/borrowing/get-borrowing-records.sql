SELECT * FROM (
    SELECT
        t.transactionID AS transactionId,
        s.studentNumber AS studentId,
        CONCAT_WS(' ', s.FirstName, s.MiddleName, s.LastName) AS studentName,
        b.Title AS bookTitle,
        t.copyID AS copyId,
        t.BorrowDate AS borrowDate,
        t.DueDate AS dueDate,
        t.ReturnDate AS returnDate,
        CASE WHEN t.Status = 'Borrowed' AND t.DueDate < CURDATE()
                THEN 'Overdue' ELSE t.Status END AS status,
        EXISTS (SELECT 1 FROM FINES f WHERE f.transactionID = t.transactionID) AS hasFine
    FROM BORROW_TRANSACTIONS t
    JOIN STUDENT s ON s.studentID = t.studentID
    JOIN BOOK_COPIES c ON c.copyID = t.copyID
    JOIN BOOKS b ON b.bookID = c.bookID
) x
WHERE (? = '' OR x.status = ?)
    AND (? = '' OR x.studentId LIKE ? OR x.studentName LIKE ? OR x.bookTitle LIKE ?)
ORDER BY __ORDER__;