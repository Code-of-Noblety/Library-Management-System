-- INSERT INTO LIBRARY_VISITS (studentID, VisitDate, Timein, ExpectedTimeout)
-- VALUES (?, CURDATE(), CURTIME(), ?);


INSERT INTO LIBRARY_VISITS (studentID, VisitDate, Timein)
VALUES (?, CURDATE(), CURTIME());