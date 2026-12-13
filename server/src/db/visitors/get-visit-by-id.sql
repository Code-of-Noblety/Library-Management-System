

SELECT
    v.visitID AS visitId,
    s.studentNumber AS studentId,
    CONCAT_WS(' ', s.FirstName, s.MiddleName, s.LastName) AS fullName,
    p.ProgramName AS programName,
    s.year_and_section AS yearSection,
    v.VisitDate AS visitDate,
    v.Timein AS timeIn
FROM LIBRARY_VISITS v
JOIN STUDENT s ON s.studentID = v.studentID
JOIN PROGRAM p ON p.programID = s.programID
WHERE v.visitID = ?;