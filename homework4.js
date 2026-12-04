/* =====================================================
   L.W. Medical Hospital - Homework 4
   External JavaScript: validation, Fetch API, cookies,
   localStorage, iframe page integration, and live clock.
   File: homework3.js
   ===================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("patientForm");
    const validateButton = document.getElementById("validateButton");
    const submitButton = document.getElementById("submitButton");
    const formMessage = document.getElementById("formMessage");
    const slider = document.getElementById("severity");
    const sliderValue = document.getElementById("severityValue");

    const rememberMe = document.getElementById("rememberMe");
    const welcomeMessage = document.getElementById("welcomeMessage");
    const returningUserPanel = document.getElementById("returningUserPanel");
    const confirmReturningButton = document.getElementById("confirmReturningButton");
    const newUserCheck = document.getElementById("newUserCheck");
    const newUserLabel = document.getElementById("newUserLabel");
    const fname = document.getElementById("fname");

    const COOKIE_NAME = "lwHospitalFirstName";
    const STORAGE_KEY = "lwHospitalSafePreferences";

    // Only non-sensitive preferences are stored. Medical, identity,
    // contact, address, and account/password fields are deliberately excluded.
    const SAFE_FIELDS = ["preferredContact"];

    // -------------------- TIME-BASED EVENT --------------------
    // Update the date and time every second.
    function updateClock() {
        const now = new Date();
        document.getElementById("liveDateTime").textContent =
            now.toLocaleString(undefined, {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
                second: "2-digit"
            });
    }
    updateClock();
    window.setInterval(updateClock, 1000);

    // -------------------- FETCH API --------------------
    // Load state options from a separate JSON file.
    async function loadStates() {
        const stateSelect = document.getElementById("state");
        const status = document.getElementById("stateLoadMessage");

        try {
            const response = await fetch("states.json");

            if (!response.ok) {
                throw new Error("The state list file could not be loaded.");
            }

            const states = await response.json();
            stateSelect.replaceChildren(new Option("-- Select a state --", ""));

            states.forEach(function (state) {
                stateSelect.add(new Option(state.name, state.code));
            });

            status.textContent = "State options successfully loaded from states.json.";
        } catch (error) {
            console.error("Fetch error:", error);
            status.textContent =
                "Unable to load the state list. Please run this project using a local web server.";
            stateSelect.replaceChildren(new Option("State list unavailable", ""));
        }
    }
    loadStates();

    // -------------------- COOKIE FUNCTIONS --------------------
    function getCookie(name) {
        const prefix = name + "=";
        const parts = document.cookie.split(";");

        for (let part of parts) {
            part = part.trim();
            if (part.startsWith(prefix)) {
                return decodeURIComponent(part.substring(prefix.length));
            }
        }
        return "";
    }

    function setNameCookie(name) {
        // Cookie expiration is 48 hours (2 days).
        const expiry = new Date(Date.now() + 48 * 60 * 60 * 1000);
        document.cookie =
            COOKIE_NAME + "=" + encodeURIComponent(name) +
            "; expires=" + expiry.toUTCString() +
            "; path=/; SameSite=Lax";
    }

    function expireNameCookie() {
        document.cookie =
            COOKIE_NAME + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax";
    }

    // -------------------- LOCAL STORAGE FUNCTIONS --------------------
    function saveSafePreferences() {
        if (!rememberMe.checked) return;

        const preferences = {};
        SAFE_FIELDS.forEach(function (id) {
            const field = document.getElementById(id);
            if (field) preferences[id] = field.value;
        });

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
        } catch (error) {
            console.warn("Local storage is unavailable:", error);
        }
    }

    function restoreSafePreferences() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (!saved) return;

            const preferences = JSON.parse(saved);
            SAFE_FIELDS.forEach(function (id) {
                const field = document.getElementById(id);
                if (field && Object.prototype.hasOwnProperty.call(preferences, id)) {
                    field.value = preferences[id];
                }
            });
            formMessage.textContent = "Your saved non-sensitive preferences were restored.";
        } catch (error) {
            console.warn("Saved preferences could not be restored:", error);
        }
    }

    function clearRememberedData() {
        expireNameCookie();
        localStorage.removeItem(STORAGE_KEY);
    }

    // -------------------- RETURNING / NEW USER EXPERIENCE --------------------
    const returningName = getCookie(COOKIE_NAME);

    if (returningName) {
        welcomeMessage.textContent = "Welcome back, " + returningName + "!";
        fname.value = returningName;
        returningUserPanel.hidden = false;
        newUserLabel.textContent =
            "Not " + returningName + "? Click here to start as a NEW USER.";
    } else {
        welcomeMessage.textContent = "Welcome New User!";
        returningUserPanel.hidden = true;
    }

    // Returning users explicitly confirm before saved preferences are restored.
    confirmReturningButton.addEventListener("click", function () {
        if (!getCookie(COOKIE_NAME)) return;
        fname.value = getCookie(COOKIE_NAME);
        restoreSafePreferences();
        formMessage.textContent = "Welcome back! Your saved preferences are ready.";
    });

    // If this is a different person, clear the old user's cookie and local data.
    newUserCheck.addEventListener("change", function () {
        if (newUserCheck.checked) {
            clearRememberedData();
            form.reset();
            fname.value = "";
            welcomeMessage.textContent = "Welcome New User!";
            returningUserPanel.hidden = true;
            submitButton.hidden = true;
            document.getElementById("outputContent").hidden = true;
            formMessage.textContent = "Previous visitor information has been cleared. You can start a new registration.";
        }
    });

    // Remember Me is checked by default in the HTML.
    rememberMe.addEventListener("change", function () {
        if (!rememberMe.checked) {
            clearRememberedData();
            formMessage.textContent = "Remember Me is off. The name cookie and saved preferences were deleted.";
        } else {
            const firstName = fname.value.trim();
            if (firstName) setNameCookie(firstName);
            saveSafePreferences();
            formMessage.textContent = "Remember Me is on. Your name and safe preferences can be remembered.";
        }
    });

    // Save the name cookie after the first name is entered/updated.
    fname.addEventListener("blur", function () {
        const firstName = fname.value.trim();
        if (rememberMe.checked && firstName) {
            setNameCookie(firstName);
            welcomeMessage.textContent = "Hello, " + firstName + "!";
        }
    });

    // Save allowed non-sensitive fields when the user changes/leaves them.
    SAFE_FIELDS.forEach(function (id) {
        const field = document.getElementById(id);
        field.addEventListener("change", saveSafePreferences);
        field.addEventListener("blur", saveSafePreferences);
    });

    // -------------------- EXISTING FORM BEHAVIOR --------------------
    slider.addEventListener("input", function () {
        sliderValue.value = slider.value;
        sliderValue.textContent = slider.value;
    });

    const email = document.getElementById("email");
    email.addEventListener("input", function () {
        email.value = email.value.toLowerCase();
    });

    const fieldIds = [
        "fname", "mname", "lname", "dob", "patientId",
        "email", "phone", "address1", "address2",
        "city", "state", "zip", "message",
        "userId", "password", "confirmPassword"
    ];

    fieldIds.forEach(function (id) {
        const field = document.getElementById(id);

        field.addEventListener("blur", function () {
            validateField(id);
        });

        field.addEventListener("input", function () {
            const error = document.getElementById(id + "Error");
            if (error && error.textContent !== "") validateField(id);
            submitButton.hidden = true;
        });
    });

    function showError(id, message) {
        const error = document.getElementById(id + "Error");
        if (error) error.textContent = message;
    }

    function validateField(id) {
        const field = document.getElementById(id);
        const value = field.value.trim();
        let message = "";

        switch (id) {
            case "fname":
            case "lname":
                if (!value) message = "This field is required.";
                else if (value.length > 30) message = "Maximum 30 characters allowed.";
                else if (!/^[A-Za-z'-]+$/.test(value)) message = "Use letters, apostrophes, or dashes only.";
                break;

            case "mname":
                if (value && !/^[A-Za-z]$/.test(value)) message = "Enter one letter or leave blank.";
                break;

            case "dob":
                if (!value) {
                    message = "Date of birth is required.";
                } else {
                    const entered = new Date(value + "T00:00:00");
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const oldest = new Date();
                    oldest.setHours(0, 0, 0, 0);
                    oldest.setFullYear(oldest.getFullYear() - 120);

                    if (entered > today) message = "Date cannot be in the future.";
                    else if (entered < oldest) message = "Date cannot be more than 120 years ago.";
                }
                break;

            case "patientId":
                if (!/^[0-9]{9}$/.test(value)) message = "Enter exactly nine digits.";
                break;

            case "email":
                field.value = value.toLowerCase();
                if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value)) {
                    message = "Enter a valid email address.";
                }
                break;

            case "phone":
                if (!/^[0-9]{3}-[0-9]{3}-[0-9]{4}$/.test(value)) message = "Use format 713-555-1234.";
                break;

            case "address1":
                if (!value) message = "Address is required.";
                else if (value.length < 2 || value.length > 30) message = "Enter 2–30 characters.";
                else if (!/^[A-Za-z0-9\s#.,'-]+$/.test(value)) message = "Enter a valid street address.";
                break;

            case "address2":
                if (value && (value.length < 2 || value.length > 30)) message = "Enter 2–30 characters.";
                break;

            case "city":
                if (!value) message = "City is required.";
                else if (value.length < 2 || value.length > 30) message = "Enter 2–30 characters.";
                else if (!/^[A-Za-z\s.'-]+$/.test(value)) message = "Enter a valid city name.";
                break;

            case "state":
                if (!value) message = "Please select a state.";
                break;

            case "zip":
                if (!/^[0-9]{5}$/.test(value)) message = "Enter exactly five digits.";
                break;

            case "message":
                if (value.length > 500) message = "Maximum 500 characters allowed.";
                break;

            case "userId":
                if (value.length < 5 || value.length > 20) message = "User ID must be 5–20 characters.";
                else if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(value)) {
                    message = "Start with a letter. No spaces or special characters.";
                }
                break;

            case "password":
                if (value.length < 8) message = "Password must contain at least 8 characters.";
                else if (!/[A-Z]/.test(value)) message = "Include at least one uppercase letter.";
                else if (!/[a-z]/.test(value)) message = "Include at least one lowercase letter.";
                else if (!/[0-9]/.test(value)) message = "Include at least one number.";
                else if (value === document.getElementById("userId").value) {
                    message = "Password cannot equal your User ID.";
                }
                break;

            case "confirmPassword":
                if (value !== document.getElementById("password").value) message = "Passwords do not match.";
                break;
        }

        showError(id, message);
        return message === "";
    }

    function validateRadioGroup(groupName) {
        const selected = form.querySelector('input[name="' + groupName + '"]:checked');
        const message = selected ? "" : "Please select an option.";
        showError(groupName, message);
        return message === "";
    }

    function validateEverything() {
        let errorCount = 0;

        fieldIds.forEach(function (id) {
            if (!validateField(id)) errorCount++;
        });

        if (!validateRadioGroup("vaccinated")) errorCount++;
        if (!validateRadioGroup("insurance")) errorCount++;
        return errorCount;
    }

    function displayPreview() {
        const selectedGender = document.querySelector('input[name="gender"]:checked');
        const selectedVaccinated = document.querySelector('input[name="vaccinated"]:checked');
        const selectedInsurance = document.querySelector('input[name="insurance"]:checked');

        const rows = [
            ["First Name", document.getElementById("fname").value],
            ["Middle Initial", document.getElementById("mname").value || "Not provided"],
            ["Last Name", document.getElementById("lname").value],
            ["Date of Birth", document.getElementById("dob").value],
            ["Email", document.getElementById("email").value],
            ["Phone", document.getElementById("phone").value],
            ["Address", document.getElementById("address1").value],
            ["Address Line 2", document.getElementById("address2").value || "Not provided"],
            ["City", document.getElementById("city").value],
            ["State", document.getElementById("state").selectedOptions[0].text],
            ["ZIP Code", document.getElementById("zip").value],
            ["Patient Conditions", Array.from(document.querySelectorAll('input[name="conditions"]:checked'))
                .map(item => item.value).join(", ") || "None selected"],
            ["Gender", selectedGender ? selectedGender.value : "Not provided"],
            ["Vaccinated", selectedVaccinated ? selectedVaccinated.value : "Not provided"],
            ["Insurance", selectedInsurance ? selectedInsurance.value : "Not provided"],
            ["Preferred Contact", document.getElementById("preferredContact").value || "Not provided"],
            ["Wellbeing Rating", slider.value],
            ["Reason for Visit", document.getElementById("message").value || "Not provided"],
            ["User ID", document.getElementById("userId").value]
        ];

        const tbody = document.getElementById("outputTableBody");
        tbody.replaceChildren();

        rows.forEach(function (row) {
            const tr = document.createElement("tr");
            const heading = document.createElement("th");
            const data = document.createElement("td");
            heading.textContent = row[0];
            data.textContent = row[1];
            tr.append(heading, data);
            tbody.appendChild(tr);
        });

        document.getElementById("outputContent").hidden = false;
        document.getElementById("outputIntro").textContent =
            "All fields passed validation. Review your information before submitting.";
    }

    validateButton.addEventListener("click", function () {
        formMessage.textContent = "";
        const errorCount = validateEverything();

        if (errorCount > 0) {
            submitButton.hidden = true;
            formMessage.textContent = "Please correct " + errorCount + " error(s) before submitting.";
            document.getElementById("outputContent").hidden = true;
        } else {
            formMessage.textContent = "Validation successful! You may now submit.";
            displayPreview();
            submitButton.hidden = false;
        }
    });

    submitButton.addEventListener("click", function () {
        const errorCount = validateEverything();

        if (errorCount === 0) {
            // Save only permitted preference data, never sensitive form data.
            if (rememberMe.checked) {
                const firstName = fname.value.trim();
                if (firstName) setNameCookie(firstName);
                saveSafePreferences();
            }
            window.location.href = "thankyou.html";
        } else {
            submitButton.hidden = true;
            formMessage.textContent = "Please correct the errors before submitting.";
        }
    });

    form.addEventListener("reset", function () {
        window.setTimeout(function () {
            fieldIds.forEach(function (id) { showError(id, ""); });
            showError("vaccinated", "");
            showError("insurance", "");
            submitButton.hidden = true;
            formMessage.textContent = "";
            document.getElementById("outputContent").hidden = true;
            sliderValue.textContent = slider.value;
        }, 0);
    });
});
