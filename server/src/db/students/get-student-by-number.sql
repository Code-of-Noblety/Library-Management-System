SELECT studentID, studentNumber,
        CONCAT_WS(' ', FirstName, MiddleName, LastName) AS FullName
FROM STUDENT
WHERE studentNumber = ?;