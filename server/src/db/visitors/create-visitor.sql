INSERT INTO LIBRARY_VISITS (studentID, VisitDate, Timein, ExpectedTimeout)
VALUES (?, CURDATE(), CURTIME(), ?);