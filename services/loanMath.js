function calcEMI(P, R, N) {
    R = R / (12 * 100);
    const emi = (P * R * Math.pow(1 + R, N)) /
        (Math.pow(1 + R, N) - 1);
    return Math.round(emi);
}

function roundCurrency(value) {
    return parseFloat((Number(value) || 0).toFixed(2));
}

function normalizeDate(value) {
    const date = new Date(value);
    date.setHours(0, 0, 0, 0);
    return date;
}

function addMonths(dateValue, months) {
    const date = new Date(dateValue);
    date.setMonth(date.getMonth() + months);
    return date;
}

module.exports = {
    calcEMI,
    roundCurrency,
    normalizeDate,
    addMonths
};
