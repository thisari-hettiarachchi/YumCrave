/**
 * newsletter: sends the address to data-endpoint. Until that is set it says so
 * instead of pretending the sign-up worked.
 */

(function () {

  const form = document.querySelector("[data-newsletter]");
  if (!form) return;

  const note = form.querySelector("[data-newsletter-note]");
  const input = form.elements.email;
  const button = form.querySelector("button");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const valid = input.checkValidity();
    input.setAttribute("aria-invalid", String(!valid));
    if (!valid) {
      note.textContent = "Enter an email address like you@example.com.";
      input.focus();
      return;
    }

    const { endpoint } = form.dataset;
    if (!endpoint) {
      note.textContent = "Sign-up opens soon. Your address was not saved.";
      return;
    }

    button.disabled = true;
    note.textContent = "Signing you up…";
    try {
      const response = await fetch(endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(response.status);
      form.reset();
      note.textContent = "You are on the list.";
    } catch (error) {
      note.textContent = "That did not go through. Please try again.";
    }
    button.disabled = false;
  });

})();
