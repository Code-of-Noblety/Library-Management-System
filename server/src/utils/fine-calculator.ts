export const suggestFines = (daysLate: number) => ({
    overdue: Math.max(5, daysLate * 5),
    lost: 500,
    damaged: 150,
});