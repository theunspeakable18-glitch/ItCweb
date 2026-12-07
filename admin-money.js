// admin-money.js - admin page: transactions, moving and adding bookings, and the activity log
// Load it after admin.js and booking.js. The database checks that you are an admin every time
// (see admin-setup-3.sql), so this page only has to be tidy.

(function () {

    var allTransactions = [];

    var txList = document.getElementById("txList");
    var txFilter = document.getElementById("txFilter");
    var txSearch = document.getElementById("txSearch");
    var txSummary = document.getElementById("txSummary");
    var txMessage = document.getElementById("txMessage");

    // ---------- helpers ----------
    function sessionStart(t) {
        var parts = t.session_date.split("-").map(Number);
        return new Date(parts[0], parts[1] - 1, parts[2], t.session_hour);
    }

    function statusWord(t, now) {
        if (t.status === "cancelled") return "Cancelled";
        if (t.status === "refunded") return "Refunded";
        return sessionStart(t) > now ? "Confirmed" : "Completed";
    }

    function shortDate(text) {
        return new Date(text).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    }

    function hourSelect(selected) {
        var select = el("select", "admin__select");
        for (var h = 0; h < 24; h++) {
            var option = el("option", "", formatTime(h));
            option.value = h;
            select.appendChild(option);
        }
        select.value = selected;
        return select;
    }

    // a small label above a box, so you can see what it is for
    function field(labelText, control) {
        var wrap = el("label", "admin__field");
        wrap.appendChild(el("span", "", labelText));
        wrap.appendChild(control);
        return wrap;
    }

    // ---------- transactions ----------
    function visibleTransactions() {
        var which = txFilter.value;
        var search = txSearch.value.trim().toLowerCase();

        return allTransactions.filter(function (t) {
            if (which !== "all" && t.status !== which) return false;
            if (search === "") return true;

            var text = ((t.username || "") + " " + trainerName(t.trainer_id) + " " + t.skill + " " + t.game).toLowerCase();
            return text.indexOf(search) !== -1;
        });
    }

    function openTransactionEditor(t, row) {
        var existing = row.querySelector(".admin__editor");
        if (existing) {
            existing.remove();
            return;
        }

        var editor = el("div", "admin__editor");

        var amount = el("input", "admin__input");
        amount.type = "number";
        amount.min = "0";
        amount.max = "1000000";
        amount.step = "10";
        amount.value = t.amount;
        amount.setAttribute("aria-label", "Amount in pesos");

        var status = el("select", "admin__select");
        [["confirmed", "Confirmed"], ["refunded", "Refunded"]].forEach(function (pair) {
            var option = el("option", "", pair[1]);
            option.value = pair[0];
            status.appendChild(option);
        });
        status.value = t.status;

        var save = el("button", "booking__btn", "Save");
        save.type = "button";
        var message = el("span", "admin__message");

        save.addEventListener("click", function () {
            var value = Number(amount.value);
            if (!Number.isInteger(value) || value < 0 || value > 1000000) {
                message.textContent = "The amount must be a whole number from 0 to 1000000.";
                return;
            }

            message.textContent = "Saving...";
            Security.client.rpc("admin_set_transaction", {
                tx_id: t.id,
                new_amount: value,
                new_status: status.value
            }).then(function (result) {
                if (result.error) {
                    message.textContent = "Could not save: " + result.error.message;
                    return;
                }
                txMessage.textContent = "Transaction updated.";
                loadMoney();
            });
        });

        editor.appendChild(field("Amount (pesos)", amount));
        editor.appendChild(field("Status", status));
        editor.appendChild(save);
        editor.appendChild(message);
        row.appendChild(editor);
    }

    function makeTransactionRow(t, now) {
        var row = el("div", "admin__item");

        var info = el("div");
        info.appendChild(el("b", "", t.skill + " with " + trainerName(t.trainer_id)));
        info.appendChild(el("small", "", (GAME_NAMES[t.game] || t.game) + ", " + formatDate(t.session_date) + " at " + formatTime(t.session_hour)));
        info.appendChild(el("small", "", "Booked by " + (t.username || "deleted user") + " on " + shortDate(t.created_at)));
        row.appendChild(info);

        var right = el("div", "admin__buttons");

        var money = el("div", "admin__money");
        money.appendChild(el("b", t.status === "confirmed" ? "" : "admin__muted", formatPrice(t.amount)));
        money.appendChild(el("small", t.status === "cancelled" ? "admin__bad" : "", statusWord(t, now)));
        right.appendChild(money);

        // a cancelled transaction is a closed record, so it has no Edit button
        if (t.status !== "cancelled") {
            var edit = el("button", "admin__action", "Edit");
            edit.type = "button";
            edit.addEventListener("click", function () {
                openTransactionEditor(t, row);
            });
            right.appendChild(edit);
        }

        row.appendChild(right);
        return row;
    }

    function showTransactionList() {
        var shown = visibleTransactions();
        var now = new Date();

        var confirmed = 0;
        var refunded = 0;
        shown.forEach(function (t) {
            if (t.status === "confirmed") confirmed += t.amount;
            if (t.status === "refunded") refunded += t.amount;
        });

        txSummary.textContent = shown.length + (shown.length === 1 ? " transaction" : " transactions") +
            ". Confirmed: " + formatPrice(confirmed) + ". Refunded: " + formatPrice(refunded) + ".";

        txList.innerHTML = "";
        if (shown.length === 0) {
            txList.appendChild(el("p", "admin__note", "No transactions here."));
            return;
        }
        shown.forEach(function (t) {
            txList.appendChild(makeTransactionRow(t, now));
        });
    }

    txFilter.addEventListener("change", showTransactionList);
    txSearch.addEventListener("input", showTransactionList);

    // ---------- download as a spreadsheet (CSV) ----------
    function csvCell(value) {
        var text = String(value === null || value === undefined ? "" : value);
        // a cell that starts with = + - or @ could run as a formula in a spreadsheet, so defuse it
        if (/^[=+\-@]/.test(text)) text = "'" + text;
        return '"' + text.replace(/"/g, '""') + '"';
    }

    document.getElementById("txCsv").addEventListener("click", function () {
        var now = new Date();
        var lines = [["Transaction", "Booked on", "User", "Game", "Skill", "Coach", "Session date", "Session time", "Amount", "Status"]];

        visibleTransactions().forEach(function (t) {
            lines.push([
                t.id, t.created_at, t.username || "", GAME_NAMES[t.game] || t.game, t.skill,
                trainerName(t.trainer_id), t.session_date, formatTime(t.session_hour), t.amount, statusWord(t, now)
            ]);
        });

        var csv = lines.map(function (line) { return line.map(csvCell).join(","); }).join("\r\n");
        var url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));

        var link = document.createElement("a");
        link.href = url;
        link.download = "gitgud-transactions.csv";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });

    // ---------- move a booking to another day, time or coach ----------
    window.openReschedule = function (b, row) {
        var existing = row.querySelector(".admin__editor");
        if (existing) {
            existing.remove();
            return;
        }

        var editor = el("div", "admin__editor");

        var date = el("input", "admin__input admin__wide");
        date.type = "date";
        date.value = b.date;
        date.setAttribute("aria-label", "Date");

        var hour = hourSelect(b.hour);
        hour.setAttribute("aria-label", "Time");

        // only coaches for the same game and skill
        var coach = el("select", "admin__select");
        var coaches = (TRAINERS[b.game] && TRAINERS[b.game][b.skill]) || [];
        coaches.forEach(function (t) {
            var option = el("option", "", t.name + (t.active === false ? " (switched off)" : ""));
            option.value = t.id;
            coach.appendChild(option);
        });
        coach.value = b.trainer_id;
        coach.setAttribute("aria-label", "Coach");

        var save = el("button", "booking__btn", "Move session");
        save.type = "button";
        var message = el("span", "admin__message");

        save.addEventListener("click", function () {
            if (!date.value) {
                message.textContent = "Pick a date.";
                return;
            }

            message.textContent = "Saving...";
            Security.client.rpc("admin_update_booking", {
                target_booking: b.id,
                new_date: date.value,
                new_hour: Number(hour.value),
                new_trainer: coach.value
            }).then(function (result) {
                if (result.error) {
                    message.textContent = result.error.code === "23505"
                        ? "That coach already has a session at that time."
                        : "Could not move it: " + result.error.message;
                    return;
                }
                bookingMessage.textContent = "Session moved.";
                loadLists();
            });
        });

        editor.appendChild(field("New date", date));
        editor.appendChild(field("New start time", hour));
        editor.appendChild(field("Coach", coach));
        editor.appendChild(save);
        editor.appendChild(message);
        row.appendChild(editor);
    };

    // ---------- add a booking for someone ----------
    var addUser = document.getElementById("addUser");
    var addGame = document.getElementById("addGame");
    var addSkill = document.getElementById("addSkill");
    var addCoach = document.getElementById("addCoach");
    var addDate = document.getElementById("addDate");
    var addHour = document.getElementById("addHour");
    var addMessage = document.getElementById("addMessage");

    function fillCoaches() {
        addCoach.innerHTML = "";
        var coaches = (TRAINERS[addGame.value] && TRAINERS[addGame.value][addSkill.value]) || [];
        coaches.forEach(function (t) {
            var option = el("option", "", t.name + " (" + formatPrice(t.price) + ")" + (t.active === false ? " - switched off" : ""));
            option.value = t.id;
            addCoach.appendChild(option);
        });
    }

    function fillSkills() {
        addSkill.innerHTML = "";
        Object.keys(TRAINERS[addGame.value] || {}).forEach(function (skill) {
            var option = el("option", "", skill);
            option.value = skill;
            addSkill.appendChild(option);
        });
        fillCoaches();
    }

    function fillAddForm() {
        // the people
        var chosen = addUser.value;
        addUser.innerHTML = "";
        allUsers.forEach(function (u) {
            var option = el("option", "", u.username + " (" + u.email + ")");
            option.value = u.user_id;
            addUser.appendChild(option);
        });
        if (allUsers.length === 0) {
            var none = el("option", "", "No users loaded yet");
            none.value = "";
            addUser.appendChild(none);
        }
        if (chosen) addUser.value = chosen;

        // the games, skills and coaches (built once)
        if (addGame.options.length === 0) {
            Object.keys(TRAINERS).forEach(function (game) {
                var option = el("option", "", GAME_NAMES[game] || game);
                option.value = game;
                addGame.appendChild(option);
            });
            fillSkills();
        }

        if (addHour.options.length === 0) {
            for (var h = 0; h < 24; h++) {
                var option = el("option", "", formatTime(h));
                option.value = h;
                addHour.appendChild(option);
            }
            addHour.value = 18;
        }

        if (!addDate.value) addDate.value = toDateString(new Date());
    }

    addGame.addEventListener("change", fillSkills);
    addSkill.addEventListener("change", fillCoaches);

    document.getElementById("addBooking").addEventListener("click", function () {
        if (!addUser.value || !addCoach.value) {
            addMessage.textContent = "Choose a user and a coach.";
            return;
        }
        if (!addDate.value) {
            addMessage.textContent = "Pick a date.";
            return;
        }

        addMessage.textContent = "Saving...";
        Security.client.rpc("admin_create_booking", {
            target_user: addUser.value,
            new_game: addGame.value,
            new_skill: addSkill.value,
            new_trainer: addCoach.value,
            new_date: addDate.value,
            new_hour: Number(addHour.value)
        }).then(function (result) {
            if (result.error) {
                addMessage.textContent = result.error.code === "23505"
                    ? "That coach already has a session at that time."
                    : "Could not add it: " + result.error.message;
                return;
            }
            addMessage.textContent = "Booking added.";
            loadLists();
        });
    });

    // ---------- recent admin activity ----------
    function showLog(rows) {
        var box = document.getElementById("logList");
        box.innerHTML = "";

        if (rows.length === 0) {
            box.appendChild(el("p", "admin__note", "Nothing yet."));
            return;
        }

        rows.forEach(function (r) {
            var row = el("div", "admin__item");
            var info = el("div");
            info.appendChild(el("b", "", (r.admin_name || "Unknown") + ": " + r.action));
            info.appendChild(el("small", "", r.detail || ""));
            info.appendChild(el("small", "", new Date(r.created_at).toLocaleString("en-US")));
            row.appendChild(info);
            box.appendChild(row);
        });
    }

    // ---------- load everything this file needs ----------
    function loadMoney() {
        fillAddForm();

        return Promise.all([
            Security.client.rpc("admin_list_transactions"),
            Security.client.rpc("admin_list_log")
        ]).then(function (results) {
            if (results[0].error) {
                txMessage.textContent = "Could not load transactions: " + results[0].error.message +
                    " (did you run admin-setup-3.sql?)";
                return;
            }

            allTransactions = results[0].data || [];
            showTransactionList();

            // the overview total counts confirmed transactions at the price they were booked for
            var total = 0;
            allTransactions.forEach(function (t) {
                if (t.status === "confirmed") total += t.amount;
            });
            document.getElementById("statValue").textContent = formatPrice(total);

            if (!results[1].error) showLog(results[1].data || []);
        });
    }

    window.loadMoney = loadMoney;

    // fill the add-booking boxes right away (the users arrive a moment later)
    fillAddForm();

})();
