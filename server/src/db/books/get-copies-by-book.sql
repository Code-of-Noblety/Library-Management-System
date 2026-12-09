SELECT copyID AS copyId, bookID AS bookId, Status AS status
FROM BOOK_COPIES
WHERE bookID = ?
ORDER BY copyID;