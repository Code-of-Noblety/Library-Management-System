SELECT
    s.studentNumber,
    CONCAT_WS(' ', s.FirstName, s.MiddleName, s.LastName) AS FullName,
    CONCAT(p.ProgramName, ' ', s.year_and_section) AS ProgramSection
FROM STUDENT s
JOIN PROGRAM p ON p.programID = s.programID
WHERE s.studentNumber LIKE ?
    OR CONCAT_WS(' ', s.FirstName, s.MiddleName, s.LastName) LIKE ?
ORDER BY s.LastName, s.FirstName
LIMIT 8;