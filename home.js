Security.getSession().then(session => {
    const nameEl = document.getElementById('userName');
    if (session && nameEl) {
        nameEl.textContent = session.u;
    }
});
