-- SELECT visitID
-- FROM LIBRARY_VISITS
-- WHERE studentID = ?
--     AND VisitDate = CURDATE()
--     AND Timeout IS NULL
--     AND ExpectedTimeout > CURTIME()
-- LIMIT 1;

SELECT visitID
FROM LIBRARY_VISITS
WHERE studentID = ?
    AND VisitDate = CURDATE()
LIMIT 1;