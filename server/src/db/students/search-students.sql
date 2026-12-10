SELECT
    s.studentNumber AS studentId,
    CONCAT_WS(' ', s.FirstName, s.MiddleName, s.LastName) AS fullName,
    s.FirstName AS firstName,
    s.MiddleName AS middleName,
    s.LastName AS lastName,
    s.programID AS programId,
    p.ProgramName AS programName,
    s.year_and_section AS yearSection
FROM STUDENT s
JOIN PROGRAM p ON p.programID = s.programID
WHERE s.studentNumber LIKE ?
    OR CONCAT_WS(' ', s.FirstName, s.MiddleName, s.LastName) LIKE ?
ORDER BY s.LastName, s.FirstName
LIMIT 20;