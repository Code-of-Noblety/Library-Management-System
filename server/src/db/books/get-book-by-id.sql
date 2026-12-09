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
        (SELECT COUNT(*) FROM BOOK_COPIES WHERE bookID = b.bookID) AS totalCopies,
        (SELECT COUNT(*) FROM BOOK_COPIES
        WHERE bookID = b.bookID AND Status = 'Available') AS availableCopies
    FROM BOOKS b
JOIN PUBLISHER p ON p.publisherID = b.publisherID
JOIN GENRE g ON g.genreID = b.genreID
WHERE b.bookID = ?;