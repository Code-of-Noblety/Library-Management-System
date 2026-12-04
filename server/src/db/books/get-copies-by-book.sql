SELECT
    copyID,
    CONCAT('C', bookID, '-', ROW_NUMBER() OVER (PARTITION BY bookID ORDER BY copyID)) AS CopyCode,
    Status
FROM BOOK_COPIES
WHERE bookID = ?
ORDER BY copyID;