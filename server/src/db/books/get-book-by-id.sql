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
        (SELECT COUNT(*) FROM BOOK_COPIES WHERE bookID = b.bookID) AS TotalCopies,
        (SELECT COUNT(*) FROM BOOK_COPIES
        WHERE bookID = b.bookID AND Status = 'Available') AS AvailableCopies
FROM BOOKS b
JOIN PUBLISHER p ON p.publisherID = b.publisherID
JOIN GENRE g ON g.genreID = b.genreID
WHERE b.bookID = ?;