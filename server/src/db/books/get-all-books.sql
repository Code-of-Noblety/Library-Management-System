SELECT
    b.bookID AS bookId,
    b.Title AS title,
    b.ISBN AS isbn,
    b.PublicationYear AS publicationYear,
    b.Edition AS edition,
    b.CoverimageUrl AS coverImageUrl,
    p.PublisherName AS publisher,
    g.GenreName AS genre,
    (SELECT GROUP_CONCAT(CONCAT_WS(' ', a.FirstName, a.MiddleName, a.LastName)
                            ORDER BY a.LastName SEPARATOR '||')
        FROM BOOK_AUTHORS ba
        JOIN AUTHORS a ON a.authorID = ba.authorID
        WHERE ba.bookID = b.bookID) AS authors,
        COALESCE(c.total, 0) AS totalCopies,
        COALESCE(c.available, 0) AS availableCopies
    FROM BOOKS b
    JOIN PUBLISHER p ON p.publisherID = b.publisherID
    JOIN GENRE g ON g.genreID = b.genreID
    LEFT JOIN (
        SELECT bookID,
            COUNT(*) AS total,
            CAST(SUM(Status = 'Available') AS UNSIGNED) AS available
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
    AND (? = 0 OR COALESCE(c.available, 0) > 0)
ORDER BY __ORDER__;