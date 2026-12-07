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
        if (el) {
            if (months == 0) {
                el.textContent = `${plural(years, "year")} and ${plural(days, "day")}`;
            } else {
                el.textContent = `${plural(years, "year")}, ${plural(months, "month")}, and ${plural(days, "day")}`;
            }
        }
    }

    render();
})();
