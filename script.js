const bubble = document.querySelector("#message");
const form = bubble.querySelector("form");
const status = form.querySelector(".status");
const send = form.querySelector(".send");
const zoom = document.querySelector("#zoom");
const zoomImage = zoom.querySelector("img");

function openBubble(trigger) {
    const gap = 18;
    const edge = 16;
    const anchor = trigger.getBoundingClientRect();

    status.textContent = "";
    bubble.classList.remove("is-sent");
    bubble.style.top = `${window.scrollY}px`;
    bubble.showModal();

    const width = bubble.offsetWidth;
    const height = bubble.offsetHeight;
    const center = anchor.left + anchor.width / 2;
    const maxLeft = document.documentElement.clientWidth - width - edge;
    const left = Math.max(edge, Math.min(center - width / 2, maxLeft));
    const above = anchor.bottom + gap + height > window.innerHeight && anchor.top > height + gap;
    const top = above ? anchor.top - height - gap : anchor.bottom + gap;

    bubble.classList.toggle("above", above);
    bubble.style.left = `${left + window.scrollX}px`;
    bubble.style.top = `${top + window.scrollY}px`;
    bubble.style.setProperty("--tail", `${Math.max(32, Math.min(center - left, width - 32))}px`);

    const hidden = top + height + edge - window.innerHeight;
    if (hidden > 0) window.scrollBy({ top: hidden });
}

async function sendMessage(event) {
    event.preventDefault();
    send.disabled = true;
    status.textContent = "Sending...";

    try {
        const response = await fetch(form.action, {
            method: "POST",
            headers: { Accept: "application/json" },
            body: new FormData(form),
        });
        const result = await response.json();
        if (!response.ok || String(result.success) !== "true") {
            throw new Error("Message was not accepted");
        }
        bubble.querySelector(".sent-text").textContent = form.elements.message.value;
        form.reset();
        status.textContent = "";
        bubble.classList.add("is-sent");
        bubble.querySelector(".sent h2").focus({ preventScroll: true });
    } catch {
        status.textContent = "Message not sent. Try again, or write to saldadzegoga@gmail.com.";
    } finally {
        send.disabled = false;
    }
}

document.querySelectorAll("[data-message]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
        event.preventDefault();
        openBubble(trigger);
    });
});

form.addEventListener("submit", sendMessage);
bubble.querySelectorAll(".close, .done").forEach((button) => {
    button.addEventListener("click", () => bubble.close());
});
bubble.addEventListener("click", (event) => {
    if (event.target === bubble) bubble.close();
});

document.querySelectorAll("[data-zoom]").forEach((link) => {
    link.addEventListener("click", (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        const chart = link.querySelector("img");
        zoomImage.src = chart.src;
        zoomImage.width = chart.naturalWidth;
        zoomImage.height = chart.naturalHeight;
        zoomImage.alt = chart.alt;
        zoom.showModal();
    });
});

zoom.addEventListener("click", () => zoom.close());
