SELECT
    b.bookID,
    b.Title,
    b.ISBN,
    b.PublicationYear,
    b.Edition,
    b.CoverimageUrl,
    p.PublisherName,
    g.GenreName,
    (SELECT GROUP_CONCAT(CONCAT_WS(' ', a.FirstName, a.MiddleName, a.LastName)
                            ORDER BY a.LastName SEPARATOR ', ')
        FROM BOOK_AUTHORS ba
        JOIN AUTHORS a ON a.authorID = ba.authorID
        WHERE ba.bookID = b.bookID) AS Authors,
    COALESCE(c.TotalCopies, 0) AS TotalCopies,
    COALESCE(c.AvailableCopies, 0) AS AvailableCopies
FROM BOOKS b
JOIN PUBLISHER p ON p.publisherID = b.publisherID
JOIN GENRE g ON g.genreID = b.genreID
LEFT JOIN (
    SELECT bookID,
            COUNT(*) AS TotalCopies,
            CAST(SUM(Status = 'Available') AS UNSIGNED) AS AvailableCopies
    FROM BOOK_COPIES
    GROUP BY bookID
) c ON c.bookID = b.bookID
WHERE (? = '' OR b.Title LIKE ?
        OR EXISTS (SELECT 1
                        FROM BOOK_AUTHORS ba
                        JOIN AUTHORS a ON a.authorID = ba.authorID
                    WHERE ba.bookID = b.bookID
                        AND CONCAT_WS(' ', a.FirstName, a.MiddleName, a.LastName) LIKE ?))
    AND (? = 0 OR b.genreID = ?)
    AND (? = 0 OR COALESCE(c.AvailableCopies, 0) > 0)
ORDER BY __ORDER__;