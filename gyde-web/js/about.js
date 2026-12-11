(function () {
    const birth = new Date(2004, 8, 9); // 9 Sep 2004 (months are 0-indexed)

    function getAge(from, to) {
        let years = to.getFullYear() - from.getFullYear();
        let months = to.getMonth() - from.getMonth();
        let days = to.getDate() - from.getDate();

        if (days < 0) {
            months--;
            days += new Date(to.getFullYear(), to.getMonth(), 0).getDate();
        }
        if (months < 0) {
            years--;
            months += 12;
        }
        return { years, months, days };
    }

    function plural(n, word) {
        return `${n} ${word}${n === 1 ? "" : "s"}`;
    }

    function render() {
        const { years, months, days } = getAge(birth, new Date());
        const el = document.getElementById("current-age");

        // format for y, m, and d OR y and m, OR y.
        const parts = [];
        if (years) parts.push(plural(years, "year"));
        if (months) parts.push(plural(months, "month"));
        if (days) parts.push(plural(days, "day"));

        let text;
        if (parts.length === 2) text = `${parts[0]} and ${parts[1]}`;
        else text = `${parts[0]}, ${parts[1]}, and ${parts[2]}`;

        if (el) el.textContent = text;
    }

    render();
})();
