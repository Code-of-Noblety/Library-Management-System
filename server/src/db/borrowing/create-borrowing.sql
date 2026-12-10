INSERT INTO BORROW_TRANSACTIONS (copyID, studentID, BorrowDate, DueDate, Status)
VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'Borrowed');