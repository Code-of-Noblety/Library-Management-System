SELECT authorID
FROM AUTHORS
WHERE FirstName = ? AND LastName = ? AND MiddleName <=> ?
LIMIT 1;