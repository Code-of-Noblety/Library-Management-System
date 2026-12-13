SELECT
    -- (SELECT COUNT(DISTINCT studentID)
    --     FROM LIBRARY_VISITS
    --     WHERE VisitDate = CURDATE()
    --     AND Timeout IS NULL
    --     AND ExpectedTimeout > CURTIME()) AS insideNow,
    (SELECT COUNT(DISTINCT studentID)
        FROM LIBRARY_VISITS
        WHERE VisitDate = CURDATE()) AS uniqueVisitorsToday,
    (SELECT COUNT(*)
        FROM BORROW_TRANSACTIONS
        WHERE Status = 'Borrowed') AS activeBorrows,
    (SELECT COUNT(*)
        FROM BORROW_TRANSACTIONS
        WHERE Status = 'Borrowed' AND DueDate < CURDATE()) AS overdueBooks,
    (SELECT COALESCE(SUM(Amount), 0)
        FROM FINES
        WHERE PaymentStatus = 'Unpaid') AS unpaidFinesTotal;