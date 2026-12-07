// guard.js - put this on every page that needs a login (after security.js, and after config.js if the page has it).
// It hides the page, checks the login, and sends logged-out visitors to index.html.
// If security.js did not load, the visitor is sent away too, so a page is never left open by mistake.
// If the page is still hidden after 12 seconds, it shows a message (and the error, if there was one)
// instead of leaving a blank page.
(function () {
    // do not let other websites show this page inside a frame
    if (window.top !== window.self) {
        document.documentElement.style.display = "none";
    }

    document.documentElement.style.visibility = "hidden";

    var lastError = "";

    window.addEventListener("error", function (e) {
        lastError = (e.message || "Script error") +
            (e.filename ? " (" + e.filename.split("/").pop() + ", line " + e.lineno + ")" : "");
    });

    window.addEventListener("unhandledrejection", function (e) {
        lastError = String((e.reason && e.reason.message) || e.reason || "Unknown problem");
    });

    setTimeout(function () {
        if (document.documentElement.style.visibility !== "hidden") return;

        document.documentElement.style.visibility = "visible";
        document.body.textContent = "";
        document.body.style.background = "#161616";

        var box = document.createElement("div");
        box.style.cssText = "max-width:560px;margin:15vh auto;padding:0 20px;font-family:sans-serif;line-height:1.6;color:#ffffff;";

        var title = document.createElement("h2");
        title.textContent = "This page could not load";

        var text = document.createElement("p");
        text.textContent = lastError
            ? "Technical details: " + lastError
            : "It took too long to check your login.";

        var link = document.createElement("a");
        link.href = "index.html";
        link.textContent = "Go to the start page";
        link.style.color = "#ff8177";

        box.appendChild(title);
        box.appendChild(text);
        box.appendChild(link);
        document.body.appendChild(box);
    }, 12000);

    if (typeof Security === "undefined") {
        location.replace("index.html");
        return;
    }

    Security.requireLogin();
})();
