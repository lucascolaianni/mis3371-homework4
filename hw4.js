// Program name: hw4.js
// Author: Lucas Colaianni
// Updated with: Fetch API, Cookies, Local Storage

// ==================== COOKIE HELPERS (Requirement #4) ====================
function setCookie(name, cvalue, expiryDays) {
    const d = new Date();
    d.setTime(d.getTime() + (expiryDays * 24 * 60 * 60 * 1000));
    const expires = "expires=" + d.toUTCString();
    document.cookie = name + "=" + encodeURIComponent(cvalue) + ";" + expires + ";path=/";
}

function getCookie(name) {
    const cookieName = name + "=";
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
        let cookie = cookies[i].trim();
        if (cookie.indexOf(cookieName) === 0) {
            return decodeURIComponent(cookie.substring(cookieName.length, cookie.length));
        }
    }
    return "";
}

function deleteAllCookies() {
    document.cookie.split(";").forEach(function(cookie) {
        const eqPos = cookie.indexOf("=");
        const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
        document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;";
    });
}

// ==================== LOCAL STORAGE HELPERS (Requirement #5) ====================
const LS_KEY = "medicalFormData";
const nonSecureFields = [
    "firstName", "middleInitial", "lastName",
    "dobMonth", "dobDay", "dobYear",
    "address1", "address2", "city", "state", "zipCode",
    "email", "phone", "userId", "symptomSlider"
];

function saveFieldToLocalStorage(fieldId) {
    const el = document.getElementById(fieldId);
    if (!el) return;
    
    let value;
    const type = el.type;
    
    if (type === "checkbox") {
        value = el.checked;
    } else if (type === "radio") {
        if (!el.checked) return;
        value = el.value;
    } else {
        value = el.value;
    }
    
    let data = {};
    try {
        data = JSON.parse(localStorage.getItem(LS_KEY)) || {};
    } catch (e) {
        data = {};
    }
    
    data[fieldId] = { value: value, type: type };
    localStorage.setItem(LS_KEY, JSON.stringify(data));
}

function loadLocalStorageToForm() {
    let data;
    try {
        data = JSON.parse(localStorage.getItem(LS_KEY)) || {};
    } catch (e) {
        data = {};
    }
    
    Object.keys(data).forEach(function(fieldId) {
        const el = document.getElementById(fieldId);
        if (!el) return;
        
        const stored = data[fieldId];
        if (el.type === "checkbox") {
            el.checked = !!stored.value;
        } else if (el.type === "radio") {
            if (el.value === stored.value) {
                el.checked = true;
            }
        } else {
            el.value = stored.value;
            
            if (el.id === "symptomSlider") {
                const out = document.getElementById("symptomDisplay");
                if (out) out.innerHTML = stored.value;
            }
        }
    });
}

function clearFormLocalStorage() {
    localStorage.removeItem(LS_KEY);
}

// ==================== FETCH API: LOAD STATES (Requirement #1) ====================
async function loadStateOptions() {
    const stateSelect = document.getElementById("state");
    if (!stateSelect) return;
    
    try {
        const response = await fetch("states.txt");
        if (!response.ok) {
            throw new Error("Network response was not ok: " + response.status);
        }
        
        const text = await response.text();
        const lines = text.split(/\r?\n/).filter(line => line.trim() !== "");
        
        lines.forEach(line => {
            const parts = line.split("|");
            const abbr = (parts[0] || "").trim();
            const name = (parts[1] || parts[0] || "").trim();
            
            if (!abbr && !name) return;
            
            const opt = document.createElement("option");
            opt.value = abbr;
            opt.textContent = name;
            stateSelect.appendChild(opt);
        });
    } catch (error) {
        console.error("Error loading state list with Fetch API:", error);
        const opt = document.createElement("option");
        opt.value = "";
        opt.textContent = "Error loading states";
        stateSelect.appendChild(opt);
    }
}

// ==================== VALIDATION FUNCTIONS ====================
function validateFirstName() {
    const firstName = document.getElementById("firstName").value.trim();
    const namePattern = /^[a-zA-Z'\-]+$/;
    const error = document.getElementById("firstNameError");
    
    if (firstName == "") {
        error.innerHTML = "First name field cannot be empty";
        return false;
    }
    if (!firstName.match(namePattern)) {
        error.innerHTML = "Letters, apostrophes, and dashes only";
        return false;
    }
    if (firstName.length < 1) {
        error.innerHTML = "First name must be at least 1 character";
        return false;
    }
    if (firstName.length > 30) {
        error.innerHTML = "First name cannot exceed 30 characters";
        return false;
    }
    error.innerHTML = "";
    return true;
}

function validateMiddleInitial() {
    let middleInitial = document.getElementById("middleInitial").value;
    const error = document.getElementById("middleInitialError");
    
    if (middleInitial === "") {
        error.innerHTML = "";
        return true;
    }
    
    middleInitial = middleInitial.toUpperCase();
    document.getElementById("middleInitial").value = middleInitial;
    
    if (!/^[A-Z]$/.test(middleInitial)) {
        error.innerHTML = "Must be a single letter, no numbers";
        return false;
    }
    error.innerHTML = "";
    return true;
}

function validateLastName() {
    const lastName = document.getElementById("lastName").value.trim();
    const namePattern = /^[a-zA-Z'\-]+$/;
    const error = document.getElementById("lastNameError");
    
    if (lastName == "") {
        error.innerHTML = "Last name field cannot be empty";
        return false;
    }
    if (!lastName.match(namePattern)) {
        error.innerHTML = "Letters, apostrophes, and dashes only";
        return false;
    }
    if (lastName.length < 1) {
        error.innerHTML = "Last name must be at least 1 character";
        return false;
    }
    if (lastName.length > 30) {
        error.innerHTML = "Last name cannot exceed 30 characters";
        return false;
    }
    error.innerHTML = "";
    return true;
}

function validateDate() {
    const month = document.getElementById("dobMonth").value.trim();
    const day = document.getElementById("dobDay").value.trim();
    const year = document.getElementById("dobYear").value.trim();
    const error = document.getElementById("dobError");
    
    if (month === '' || day === '' || year === '') {
        error.innerHTML = "Complete date is required";
        return false;
    }
    if (!/^(0[1-9]|1[0-2])$/.test(month)) {
        error.innerHTML = "Month must be 01-12";
        return false;
    }
    if (!/^(0[1-9]|[12][0-9]|3[01])$/.test(day)) {
        error.innerHTML = "Day must be 01-31";
        return false;
    }
    if (!/^\d{4}$/.test(year)) {
        error.innerHTML = "Year must be 4 digits";
        return false;
    }
    
    const inputDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const today = new Date();
    const minDate = new Date();
    minDate.setFullYear(today.getFullYear() - 120);
    
    if (inputDate > today) {
        error.innerHTML = "Date cannot be in the future";
        return false;
    }
    if (inputDate < minDate) {
        error.innerHTML = "Date cannot be more than 120 years ago";
        return false;
    }
    error.innerHTML = "";
    return true;
}

function validateSSN() {
    const ssn = document.getElementById("ssn").value;
    const error = document.getElementById("ssnError");
    
    if (ssn === "") {
        error.innerHTML = "SSN is required";
        return false;
    }
    if (!/^[0-9]{3}-[0-9]{2}-[0-9]{4}$/.test(ssn)) {
        error.innerHTML = "Format must be ###-##-####";
        return false;
    }
    error.innerHTML = "";
    return true;
}

function formatSSNOnInput() {
    const ssnInput = document.getElementById("ssn");
    let ssn = ssnInput.value.replace(/\D/g, "");
    ssn = ssn.slice(0, 9);
    
    if (ssn.length >= 5) {
        ssnInput.value = ssn.slice(0, 3) + "-" + ssn.slice(3, 5) + "-" + ssn.slice(5);
    } else if (ssn.length >= 3) {
        ssnInput.value = ssn.slice(0, 3) + "-" + ssn.slice(3);
    } else {
        ssnInput.value = ssn;
    }
}

function validateAddress1() {
    const address1 = document.getElementById("address1").value;
    const error = document.getElementById("address1Error");
    
    if (address1.length < 2) {
        error.innerHTML = "Address must be at least 2 characters";
        return false;
    }
    if (address1.length > 30) {
        error.innerHTML = "Address cannot exceed 30 characters";
        return false;
    }
    error.innerHTML = "";
    return true;
}

function validateAddress2() {
    const address2 = document.getElementById("address2").value;
    const error = document.getElementById("address2Error");
    
    if (address2 === "") {
        error.innerHTML = "";
        return true;
    }
    if (address2.length < 2) {
        error.innerHTML = "Must be at least 2 characters if provided";
        return false;
    }
    if (address2.length > 30) {
        error.innerHTML = "Cannot exceed 30 characters";
        return false;
    }
    error.innerHTML = "";
    return true;
}

function validateCity() {
    const city = document.getElementById("city").value.trim();
    const error = document.getElementById("cityError");
    
    if (!city) {
        error.innerHTML = "City is required";
        return false;
    }
    if (city.length < 2) {
        error.innerHTML = "City must be at least 2 characters";
        return false;
    }
    if (city.length > 30) {
        error.innerHTML = "City cannot exceed 30 characters";
        return false;
    }
    error.innerHTML = "";
    return true;
}

function validateState() {
    const state = document.getElementById("state").value;
    const error = document.getElementById("stateError");
    
    if (state === "") {
        error.innerHTML = "Please select a state";
        return false;
    }
    error.innerHTML = "";
    return true;
}

function validateZipCode() {
    const zipInput = document.getElementById("zipCode");
    let zip = zipInput.value.replace(/[^\d]/g, "");
    
    if (zip.length > 5) {
        zip = zip.slice(0, 5);
    }
    zipInput.value = zip;
    
    const error = document.getElementById("zipCodeError");
    
    if (zip === "") {
        error.innerHTML = "Zip code is required";
        return false;
    }
    if (zip.length !== 5) {
        error.innerHTML = "Zip code must be exactly 5 digits";
        return false;
    }
    error.innerHTML = "";
    return true;
}

function validateEmail() {
    let email = document.getElementById("email").value;
    const emailR = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    const error = document.getElementById("emailError");
    
    email = email.toLowerCase();
    document.getElementById("email").value = email;
    
    if (email == "") {
        error.innerHTML = "Email address is required";
        return false;
    }
    if (!email.match(emailR)) {
        error.innerHTML = "Must be in format name@domain.tld";
        return false;
    }
    error.innerHTML = "";
    return true;
}

function validatePhone() {
    const phoneInput = document.getElementById("phone");
    const phone = phoneInput.value.replace(/\D/g, "");
    const error = document.getElementById("phoneError");
    
    if (phone === "") {
        error.innerHTML = "";
        return true;
    }
    if (phone.length != 10) {
        error.innerHTML = "Phone must be 10 digits";
        return false;
    }
    phoneInput.value = phone.slice(0, 3) + "-" + phone.slice(3, 6) + "-" + phone.slice(6, 10);
    error.innerHTML = "";
    return true;
}

function formatPhoneOnInput() {
    const phoneInput = document.getElementById("phone");
    let phone = phoneInput.value.replace(/\D/g, "");
    phone = phone.slice(0, 10);
    
    if (phone.length >= 6) {
        phoneInput.value = phone.slice(0, 3) + "-" + phone.slice(3, 6) + "-" + phone.slice(6);
    } else if (phone.length >= 3) {
        phoneInput.value = phone.slice(0, 3) + "-" + phone.slice(3);
    } else {
        phoneInput.value = phone;
    }
}

function validateUserId() {
    let userId = document.getElementById("userId").value;
    const error = document.getElementById("userIdError");
    
    userId = userId.toLowerCase();
    document.getElementById("userId").value = userId;
    
    if (userId.length === 0) {
        error.innerHTML = "Username is required";
        return false;
    }
    if (!isNaN(userId.charAt(0))) {
        error.innerHTML = "Username cannot start with a number";
        return false;
    }
    if (!/^[a-zA-Z0-9_\-]+$/.test(userId)) {
        error.innerHTML = "Only letters, numbers, underscore, and dash allowed";
        return false;
    }
    if (userId.length < 5) {
        error.innerHTML = "Username must be at least 5 characters";
        return false;
    }
    if (userId.length > 20) {
        error.innerHTML = "Username cannot exceed 20 characters";
        return false;
    }
    error.innerHTML = "";
    return true;
}

function validatePassword() {
    const password = document.getElementById("password").value;
    const userId = document.getElementById("userId").value;
    const errorMessage = [];
    
    if (!password.match(/[a-z]/)) {
        errorMessage.push("Must contain at least one lowercase letter");
    }
    if (!password.match(/[A-Z]/)) {
        errorMessage.push("Must contain at least one uppercase letter");
    }
    if (!password.match(/[0-9]/)) {
        errorMessage.push("Must contain at least one number");
    }
    if (!password.match(/[!\@#\$%&\*\-\_\\.+\(\)]/)) {
        errorMessage.push("Must contain at least one special character");
    }
    if (password.length < 8) {
        errorMessage.push("Password must be at least 8 characters");
    }
    if (password.length > 30) {
        errorMessage.push("Password cannot exceed 30 characters");
    }
    if (password == userId) {
        errorMessage.push("Password cannot equal username");
    }
    if (password.includes(userId)) {
        errorMessage.push("Password cannot contain username");
    }
    
    const errorContainer = document.getElementById("passwordError");
    if (errorMessage.length > 0) {
        errorContainer.innerHTML = errorMessage.map(m => `<span>${m}</span><br>`).join("");
        return false;
    }
    errorContainer.innerHTML = "";
    return true;
}

function validateConfirmPassword() {
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const error = document.getElementById("confirmPasswordError");
    
    if (password !== confirmPassword) {
        error.innerHTML = "Passwords must match";
        return false;
    }
    error.innerHTML = "";
    return true;
}

function preventHTMLTags(e) {
    const input = e.target;
    if (/<|>/.test(input.value)) {
        input.value = input.value.replace(/</g, '').replace(/>/g, '');
        alert('HTML tags are not allowed and have been removed');
    }
}

function reviewInput() {
    const form = document.getElementById("registrationForm");
    let output = "<table class='output'><tr><th colspan='3'>Review Your Information:</th></tr>";
    
    for (let i = 0; i < form.elements.length; i++) {
        const el = form.elements[i];
        let value = el.value;
        if (!el.name) continue;
        
        switch (el.type) {
            case "checkbox":
                if (el.checked) {
                    output += "<tr><td align='right'>" + el.name + "</td>";
                    output += "<td class='outputdata'>&#x2713;</td>";
                    output += "<td class='outputdata'>pass</td></tr>";
                }
                break;
            case "radio":
                if (el.checked) {
                    output += "<tr><td align='right'>" + el.name + "</td>";
                    output += "<td class='outputdata'>" + value + "</td>";
                    output += "<td class='outputdata'>pass</td></tr>";
                }
                break;
            case "range":
                if (value !== "0") {
                    output += "<tr><td align='right'>" + el.name + "</td>";
                    output += "<td class='outputdata'>" + value + "</td>";
                    output += "<td class='outputdata'>pass</td></tr>";
                }
                break;
            case "button":
            case "submit":
            case "reset":
                break;
            default:
                if (value !== "") {
                    if (el.type === "password") {
                        value = value.replace(/./g, '*');
                    }
                    output += "<tr><td align='right'>" + el.name + "</td>";
                    output += "<td class='outputdata'>" + value + "</td>";
                    output += "<td class='outputdata'>pass</td></tr>";
                }
        }
    }
    output += "</table>";
    document.getElementById("reviewContent").innerHTML = output;
    document.getElementById("reviewSection").style.display = "block";
    document.getElementById("reviewSection").scrollIntoView({ behavior: 'smooth' });
}

function validateEverything() {
    let valid = true;
    
    if (!validateFirstName()) valid = false;
    if (!validateMiddleInitial()) valid = false;
    if (!validateLastName()) valid = false;
    if (!validateDate()) valid = false;
    if (!validateSSN()) valid = false;
    if (!validateAddress1()) valid = false;
    if (!validateAddress2()) valid = false;
    if (!validateCity()) valid = false;
    if (!validateState()) valid = false;
    if (!validateZipCode()) valid = false;
    if (!validateEmail()) valid = false;
    if (!validatePhone()) valid = false;
    if (!validateUserId()) valid = false;
    if (!validatePassword()) valid = false;
    if (!validateConfirmPassword()) valid = false;
    
    const submitBtn = document.getElementById("submit");
    if (valid) {
        if (submitBtn) {
            submitBtn.style.display = "inline-block";
        }
        reviewInput();
    } else {
        if (submitBtn) {
            submitBtn.style.display = "none";
        }
        alert("Please correct all errors before submitting.");
    }
    return valid;
}

// ==================== DOM READY SETUP ====================
window.addEventListener('load', function() {
    // Display today's date
    const d = new Date();
    const todayElement = document.getElementById("today");
    if (todayElement) {
        todayElement.innerHTML = d.toLocaleDateString();
    }
    
    // Slider functionality + Local Storage display
    let slider = document.getElementById("symptomSlider");
    let output = document.getElementById("symptomDisplay");
    if (slider && output) {
        output.innerHTML = slider.value;
        slider.oninput = function() {
            output.innerHTML = this.value;
        };
    }
    
    // Load states via Fetch API
    loadStateOptions();
    
    // Cookie handling: Welcome returning users
    const firstName = getCookie("firstName");
    if (firstName !== "") {
        const isUser = confirm("Welcome back, " + firstName + "! Is this you?");
        
        if (isUser) {
            // Load localStorage data back into form
            loadLocalStorageToForm();
        } else {
            // Clear cookies and localStorage
            deleteAllCookies();
            clearFormLocalStorage();
        }
        
        const welcome1 = document.getElementById("welcome1");
        const welcome2 = document.getElementById("welcome2");
        
        if (welcome1 && welcome2) {
            welcome1.innerHTML = "Welcome back, " + firstName + "!<br>";
            welcome2.innerHTML = "<a href='#' id='new-user'>Not " + firstName + "? Click here to start a new form.</a>";
            
            const newUserLink = document.getElementById("new-user");
            if (newUserLink) {
                newUserLink.addEventListener("click", function(e) {
                    e.preventDefault();
                    deleteAllCookies();
                    clearFormLocalStorage();
                    location.reload();
                });
            }
        }
    }
    
    // Local Storage: attach blur/change to all NON-SECURE fields
    nonSecureFields.forEach(function(id) {
        const el = document.getElementById(id);
        if (!el) return;
        
        el.addEventListener("blur", function() {
            saveFieldToLocalStorage(id);
        });
        el.addEventListener("change", function() {
            saveFieldToLocalStorage(id);
        });
    });
    
    // Save firstName to cookie on input
    const firstNameInput = document.getElementById("firstName");
    if (firstNameInput) {
        firstNameInput.addEventListener("input", function() {
            setCookie("firstName", firstNameInput.value, 2);
        });
    }
    
    // Remember Me checkbox functionality
    const rememberMeCheckbox = document.getElementById("rememberMe");
    if (rememberMeCheckbox) {
        rememberMeCheckbox.addEventListener("change", function() {
            const rememberMe = this.checked;
            if (!rememberMe) {
                deleteAllCookies();
                clearFormLocalStorage();
                console.log("All cookies and local storage deleted because 'Remember Me' is unchecked.");
            } else {
                setCookie("firstName", document.getElementById("firstName").value, 2);
                console.log("Cookies saved because 'Remember Me' is checked.");
            }
        });
    }
    
    // Form submission
    const form = document.getElementById('registrationForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            window.location.href = 'thankyou.html';
        });
    }
});