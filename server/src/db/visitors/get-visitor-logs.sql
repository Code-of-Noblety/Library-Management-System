-- SELECT
--     v.visitID AS visitId,
--     s.studentNumber AS studentId,
--     CONCAT_WS(' ', s.FirstName, s.MiddleName, s.LastName) AS fullName,
--     p.ProgramName AS programName,
--     s.year_and_section AS yearSection,
--     v.VisitDate AS visitDate,
--     v.Timein AS timeIn,
--     COALESCE(v.Timeout, v.ExpectedTimeout) AS timeOut,
--     (v.VisitDate = CURDATE() AND v.Timeout IS NULL AND v.ExpectedTimeout > CURTIME()) AS isInside
-- FROM LIBRARY_VISITS v
-- JOIN STUDENT s ON s.studentID = v.studentID
-- JOIN PROGRAM p ON p.programID = s.programID
-- WHERE v.VisitDate = COALESCE(NULLIF(?, ''), CURDATE())
--     AND (? = 0 OR s.programID = ?)
--     AND (? = '' OR s.studentNumber LIKE ?
--         OR CONCAT_WS(' ', s.FirstName, s.MiddleName, s.LastName) LIKE ?)
--     AND (? = '' OR (? = 'Inside') =
--         (v.VisitDate = CURDATE() AND v.Timeout IS NULL AND v.ExpectedTimeout > CURTIME()))
-- ORDER BY __ORDER__;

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
WHERE v.VisitDate = COALESCE(NULLIF(?, ''), CURDATE())
    AND (? = 0 OR s.programID = ?)
    AND (? = '' OR s.studentNumber LIKE ?
        OR CONCAT_WS(' ', s.FirstName, s.MiddleName, s.LastName) LIKE ?)
ORDER BY __ORDER__;