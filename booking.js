// Coaches by game and skill, and the game names. Both are built from games.js.
const TRAINERS = {};
const GAME_NAMES = {};

GAMES.forEach(game => {
    GAME_NAMES[game.key] = game.name;
    TRAINERS[game.key] = {};
    game.skills.forEach(skill => {
        TRAINERS[game.key][skill.name] = skill.coaches;
    });
});

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

let bookings = [];     // every booked slot from the server

// ---------- talking to the database (Supabase) ----------
async function refreshBookings() {
    try {
        const session = await Security.getSession();
        if (!session) throw new Error('not logged in');

        // My own bookings (the database now only returns rows that belong to me)
        const { data, error } = await Security.client
            .from('bookings')
            .select('id, user_id, game, skill, trainer_id, date, hour');
        if (error) throw error;

        const rows = data.map(r => ({
            id: r.id,
            game: r.game,
            skill: r.skill,
            trainer: r.trainer_id,
            date: r.date,
            hour: r.hour,
            mine: r.user_id === session.id
        }));

        // Slots other people took: only the coach, date and hour (no names, no user ids)
        const { data: taken, error: takenError } = await Security.client.rpc('taken_slots');
        if (takenError) console.error('Could not load taken slots:', takenError);

        (taken || []).forEach(t => {
            const known = rows.some(r => r.trainer === t.trainer_id && r.date === t.date && r.hour === t.hour);
            if (!known) {
                rows.push({ id: null, game: null, skill: null, trainer: t.trainer_id, date: t.date, hour: t.hour, mine: false });
            }
        });

        bookings = rows;
    } catch (e) {
        if (e.message !== 'not logged in') console.error('Could not load bookings:', e);
        bookings = [];
    }
}

// Only MY bookings (the account page uses this)
async function loadBookings() {
    await refreshBookings();
    return bookings.filter(b => b.mine);
}

async function cancelBooking(id) {
    // The database only lets you delete your own bookings
    await Security.client.from('bookings').delete().eq('id', id);
}

// Explains why a booking failed. The full technical error is also printed in the console (F12).
function bookingErrorMessage(error) {
    if (error.code === '23505') return 'Sorry, that slot was just taken. Pick another time.';
    if (error.code === 'P0001') return error.message;   // rules from supabase-setup.sql
    if (error.code === '42P01' || error.code === 'PGRST205') {
        return 'The bookings table does not exist yet. Run supabase-setup.sql in your Supabase SQL Editor.';
    }
    if (error.code === '42501' || error.code === 'PGRST301' || /jwt/i.test(error.message || '')) {
        return 'Your login expired or is missing permission. Log out, log in again, then retry.';
    }
    return 'Could not save the booking (error ' + (error.code || 'unknown') + '). Press F12 and open the Console for details.';
}

// Prices the admin saved in the database replace the default prices written above
async function loadPrices() {
    try {
        const { data, error } = await Security.client.from('trainer_prices').select('trainer_id, price, active');
        if (error) throw error;

        const prices = {};
        const switches = {};
        data.forEach(r => { prices[r.trainer_id] = r.price; switches[r.trainer_id] = r.active; });

        Object.values(TRAINERS).forEach(game => {
            Object.values(game).forEach(list => {
                list.forEach(t => {
                    if (prices[t.id] !== undefined) t.price = prices[t.id];
                    if (switches[t.id] === false) t.active = false;
                });
            });
        });
    } catch (e) {
        console.error('Could not load prices (the default prices are used):', e);
    }
}

// Runs once: load the booked slots and the prices from the database
const ready = refreshBookings().then(loadPrices);

// ---------- helpers ----------
function toDateString(d) {
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + month + '-' + day;
}

function formatTime(hour) {
    const h12 = ((hour + 11) % 12) + 1;
    return h12 + ':00 ' + (hour < 12 ? 'AM' : 'PM');
}

function formatPrice(amount) {
    return '\u20B1' + amount.toLocaleString('en-US');
}

function formatDate(dateString) {
    const parts = dateString.split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
}

function isTaken(trainer, date, hour) {
    return bookings.some(b => b.trainer === trainer.id && b.date === date && b.hour === hour);
}

function getOpenSlots(trainer, dateString) {
    const parts = dateString.split('-').map(Number);
    const day = new Date(parts[0], parts[1] - 1, parts[2]);
    const now = new Date();
    const slots = [];

    if (!trainer.days.includes(day.getDay())) return slots;

    for (let h = trainer.from; h < trainer.to; h++) {
        const isToday = toDateString(day) === toDateString(now);
        if (isToday && h <= now.getHours()) continue;
        if (!isTaken(trainer, dateString, h)) slots.push(h);
    }
    return slots;
}

// ---------- the confirmation window ----------

function confirmRow(label, value, extraClass) {
    return '<li' + (extraClass ? ' class="' + extraClass + '"' : '') + '><span>' + label + '</span><b>' + value + '</b></li>';
}

// the list of booking details (used before and after booking)
function confirmRows(d) {
    return '<ul class="confirm__rows">' +
        confirmRow('Game', GAME_NAMES[d.game] || d.game) +
        confirmRow('Skill', d.skill) +
        confirmRow('Coach', d.trainer.name + ' (' + d.trainer.role + ')') +
        confirmRow('Date', formatDate(d.date)) +
        confirmRow('Time', formatTime(d.hour) + ', 1 hour') +
        confirmRow('Total', formatPrice(d.trainer.price), 'confirm__total') +
    '</ul>';
}

// Shows the details and asks the player to confirm.
// onConfirm saves the booking and returns an error (or nothing if it worked).
function showConfirm(details, onConfirm) {
    const overlay = document.createElement('div');
    overlay.className = 'confirm';
    overlay.innerHTML =
        '<div class="confirm__box" role="dialog" aria-modal="true">' +
            '<h2>Confirm your booking</h2>' +
            '<p class="confirm__note">Check the details below before you book.</p>' +
            confirmRows(details) +
            '<p class="confirm__note">You can cancel a session from your account or schedule page.</p>' +
            '<div class="confirm__actions">' +
                '<button class="booking__btn confirm__yes">Confirm booking</button>' +
                '<button class="confirm__no">Go back</button>' +
            '</div>' +
        '</div>';
    document.body.appendChild(overlay);

    const box = overlay.querySelector('.confirm__box');
    const yesBtn = overlay.querySelector('.confirm__yes');
    const noBtn = overlay.querySelector('.confirm__no');
    yesBtn.focus();

    function close() {
        overlay.remove();
        document.removeEventListener('keydown', onKey);
    }
    function onKey(e) {
        if (e.key === 'Escape') close();
    }
    document.addEventListener('keydown', onKey);

    noBtn.addEventListener('click', close);
    overlay.addEventListener('click', e => {
        if (e.target === overlay) close();
    });

    yesBtn.addEventListener('click', async () => {
        yesBtn.disabled = true;
        yesBtn.textContent = 'Booking...';

        const error = await onConfirm();
        if (error) {
            close();
            alert(bookingErrorMessage(error));
            return;
        }

        // it worked: show the confirmation
        box.innerHTML =
            '<h2>Booking confirmed</h2>' +
            '<p class="confirm__note">Your session is booked.</p>' +
            confirmRows(details) +
            '<div class="confirm__actions">' +
                '<button class="booking__btn confirm__schedule">View my schedule</button>' +
                '<button class="confirm__no">Close</button>' +
            '</div>';
        box.querySelector('.confirm__schedule').addEventListener('click', () => {
            location.href = 'schedule.html';
        });
        box.querySelector('.confirm__no').addEventListener('click', close);
    });
}

// ---------- the booking box ----------
function setupBooking(box) {
    const game = box.dataset.game || 'Valorant';
    const skill = box.dataset.skill;
    const trainers = TRAINERS[game][skill];
    const state = { trainer: null, date: null, time: null };

    box.innerHTML =
        '<h2>Book a session</h2>' +
        '<div class="booking__trainers"></div>' +
        '<div class="booking__schedule" hidden>' +
            '<h3>Pick a day</h3><div class="booking__days"></div>' +
            '<h3>Pick a time</h3><div class="booking__times"></div>' +
        '</div>' +
        '<div class="booking__confirm">' +
            '<button class="booking__btn" disabled>Book session</button>' +
            '<span class="booking__summary">Choose a trainer, day and time.</span>' +
        '</div>' +
        '<h3>Your ' + skill + ' sessions</h3>' +
        '<ul class="booking__list"></ul>';

    const trainerBox = box.querySelector('.booking__trainers');
    const schedule = box.querySelector('.booking__schedule');
    const daysBox = box.querySelector('.booking__days');
    const timesBox = box.querySelector('.booking__times');
    const bookBtn = box.querySelector('.booking__btn');
    const summary = box.querySelector('.booking__summary');
    const list = box.querySelector('.booking__list');

    function renderTrainers() {
        trainerBox.innerHTML = '';
        trainers.filter(t => t.active !== false).forEach(t => {
            const btn = document.createElement('button');
            btn.className = 'booking__trainer' + (state.trainer === t ? ' selected' : '');
            btn.innerHTML = '<b>' + t.name + '</b><small>' + t.role + '</small><small>' + formatPrice(t.price) + ' per session</small><span>' + t.bio + '</span>';
            btn.addEventListener('click', () => {
                state.trainer = t;
                state.date = null;
                state.time = null;
                renderAll();
            });
            trainerBox.appendChild(btn);
        });
    }

    function renderSchedule() {
        schedule.hidden = !state.trainer;
        if (!state.trainer) return;

        daysBox.innerHTML = '';
        for (let i = 0; i < 8; i++) {
            const d = new Date();
            d.setDate(d.getDate() + i);
            const dateString = toDateString(d);
            const hasSlots = getOpenSlots(state.trainer, dateString).length > 0;

            const btn = document.createElement('button');
            btn.className = 'booking__day' + (state.date === dateString ? ' selected' : '');
            btn.innerHTML = '<small>' + DAY_NAMES[d.getDay()] + '</small>' + d.getDate();
            btn.disabled = !hasSlots;
            btn.addEventListener('click', () => {
                state.date = dateString;
                state.time = null;
                renderAll();
            });
            daysBox.appendChild(btn);
        }

        timesBox.innerHTML = '';
        if (!state.date) {
            timesBox.innerHTML = '<p class="booking__empty">Select a day to see open times.</p>';
            return;
        }
        getOpenSlots(state.trainer, state.date).forEach(h => {
            const btn = document.createElement('button');
            btn.className = 'booking__time' + (state.time === h ? ' selected' : '');
            btn.textContent = formatTime(h);
            btn.addEventListener('click', () => {
                state.time = h;
                renderAll();
            });
            timesBox.appendChild(btn);
        });
    }

    function renderConfirm() {
        const ready = state.trainer && state.date && state.time !== null;
        bookBtn.disabled = !ready;
        summary.textContent = ready
            ? skill + ' with ' + state.trainer.name + ', ' + formatDate(state.date) + ' at ' + formatTime(state.time) + ' (' + formatPrice(state.trainer.price) + ')'
            : 'Choose a trainer, day and time.';
    }

    function renderList() {
        const mine = bookings
            .filter(b => b.mine && b.game === game && b.skill === skill)
            .sort((a, b) => (a.date + String(a.hour).padStart(2, '0')).localeCompare(b.date + String(b.hour).padStart(2, '0')));

        list.innerHTML = mine.length ? '' : '<li class="booking__empty">No sessions booked yet.</li>';

        mine.forEach(b => {
            const trainer = trainers.find(t => t.id === b.trainer);
            const li = document.createElement('li');
            li.innerHTML = '<div><b>' + trainer.name + '</b><small>' + formatDate(b.date) + ' at ' + formatTime(b.hour) + '</small></div>';

            const cancel = document.createElement('button');
            cancel.className = 'booking__cancel';
            cancel.textContent = 'Cancel';
            cancel.addEventListener('click', async () => {
                await cancelBooking(b.id);
                await refreshBookings();
                renderAll();
            });

            li.appendChild(cancel);
            list.appendChild(li);
        });
    }

    function renderAll() {
        renderTrainers();
        renderSchedule();
        renderConfirm();
        renderList();
    }

    bookBtn.addEventListener('click', () => {
        const details = { game: game, skill: skill, trainer: state.trainer, date: state.date, hour: state.time };

        // the confirmation window runs this when the player presses Confirm
        showConfirm(details, async () => {
            const { error } = await Security.client.from('bookings').insert({
                game: game,
                skill: skill,
                trainer_id: details.trainer.id,
                date: details.date,
                hour: details.hour
            });

            if (error) console.error('Booking failed:', error);

            state.date = null;
            state.time = null;
            await refreshBookings();
            renderAll();
            return error;
        });
    });

    renderAll();
}

// Wait for the server data, then build the boxes
ready.then(() => document.querySelectorAll('.booking').forEach(setupBooking));