
const serviceID = "service_ut07nxs";
const templateID = "template_vftxp6b";

const form = document.querySelector("#lead-form");
const progress = document.querySelector(".progress");
const nextButton = document.querySelector("#next-button");
const returnButton = document.querySelector("#return-button");

const allSteps = [...document.querySelectorAll(".form-step")];

let formIndex = 0;
let currentRoute = [{ id: "step-1" }];
let params = {};
let isSending = false;
let isConfirmed = false;

let selectedService;


// --------------------------------------------------
// SERVICE ROUTES
// --------------------------------------------------

const serviceRoutes = {
    "Immobilienkauf": [
        { id: "step-2", parent: "immobilienkauf" },
        { id: "step-3", parent: "immobilienkauf" },
        { id: "step-4", parent: "immobilienkauf" },
        { id: "step-5", parent: "immobilienkauf" },
        { id: "step-6", parent: "immobilienkauf" },
        { id: "step-7", parent: "immobilienkauf" },
        { id: "step-8", parent: "immobilienkauf" }
    ],

    "Neubauvorhaben": [
        { id: "neubauvorhaben1", parent: "neubauvorhaben" },
        { id: "neubauvorhaben2", parent: "neubauvorhaben" }
    ],

    "Immobilienverkauf": [
        { id: "step-2", parent: "immobilienverkauf" },
        { id: "step-3", parent: "immobilienverkauf" },
        { id: "step-4", parent: "immobilienverkauf" },
        { id: "step-5", parent: "immobilienverkauf" },
        { id: "step-6", parent: "immobilienverkauf" },
        { id: "step-7", parent: "immobilienverkauf" },
        { id: "step-8", parent: "immobilienverkauf" }
    ],

    "Modernisierung": [
        { id: "modernisierung1", parent: "modernisierung" },
        { id: "modernisierung2", parent: "modernisierung" }
    ],

    "Kredit zur freien Verfügung": [
        { id: "kreditZurFreienVerfügung1", parent: "kreditZurFreienVerfügung" },
        { id: "kreditZurFreienVerfügung2", parent: "kreditZurFreienVerfügung" }
    ],

    "Versicherungen": [
        { id: "versicherungen" }
    ],
};


// --------------------------------------------------
// INITIALIZATION
// --------------------------------------------------

function initializeForm() {
    showStep(currentRoute[0]);
    updateContinueButton();
    updateProgressBar();
}

initializeForm();


// --------------------------------------------------
// STEP NAVIGATION
// --------------------------------------------------

function showStep(step) {

    allSteps.forEach(element => {
        element.classList.remove("active");
    });

    // Activate parent wrapper if the step is nested
    if (step.parent) {
        document.getElementById(step.parent)?.classList.add("active");
    }

    document.getElementById(step.id)?.classList.add("active");

    updateContinueButton();
    updateProgressBar();

    // Update summary when entering the review screen
    if (step.id === "step-submit") {
        updateParameters();
    }

    updateRequiredFields();
}


function formContinue() {

    if (isConfirmed || isSending) return;

    const activeStep = document.getElementById(
        currentRoute[formIndex].id
    );

    if (!validateStep(activeStep)) {
        activeStep.reportValidity();
        return;
    }

    // Determine the route after the initial service selection
    if (currentRoute[formIndex].id === "step-1") {

        selectedService = document.querySelector(
            "input[name='financeType']:checked"
        )?.value;

        console.log(selectedService);

        if (!selectedService || !serviceRoutes[selectedService]) {
            return;
        }

        currentRoute = [
            { id: "step-1" },
            ...serviceRoutes[selectedService],
            { id: "step-9" },
            { id: "step-submit" }
        ];
    }

    if (formIndex < currentRoute.length - 1) {
        formIndex++;
        showStep(currentRoute[formIndex]);
    }
}


function formReturn() {

    if (isConfirmed || formIndex <= 0) return;

    formIndex--;

    showStep(currentRoute[formIndex]);
}


// --------------------------------------------------
// VALIDATION
// --------------------------------------------------

function validateStep(stepElement) {

    if (!stepElement) return false;

    const inputs = stepElement.querySelectorAll(
        "input, select, textarea"
    );

    return [...inputs].every(input => input.checkValidity());
}

function updateRequiredFields() {
    const allRequiredFields = form.querySelectorAll(
        "input[required], select[required], textarea[required], " +
        "input[data-original-required], select[data-original-required], " +
        "textarea[data-original-required]"
    );

    allRequiredFields.forEach(field => {
        // Remember which fields were originally required
        if (!field.hasAttribute("data-original-required")) {
            field.setAttribute("data-original-required", "true");
        }

        // Check whether the field belongs to the currently active step
        const activeStep = field.closest(".form-step.active");

        field.required = Boolean(activeStep);
    });
}


// --------------------------------------------------
// BUTTON MANAGEMENT
// --------------------------------------------------

function updateContinueButton() {

    const activeStep = document.getElementById(
        currentRoute[formIndex]?.id
    );

    if (!activeStep) return;

    const isFirstStep = activeStep.id === "step-1";
    const isSubmitStep = activeStep.id === "step-submit";

    const isValid = validateStep(activeStep);

    nextButton.disabled = !isValid || isSending;
    nextButton.style.display = isSubmitStep ? "none" : "inline";

    returnButton.disabled = isFirstStep;
    returnButton.style.display = isFirstStep ? "none" : "inline";

    if (isConfirmed) {
        nextButton.style.display = "none";
        returnButton.style.display = "none";
    }
}


// --------------------------------------------------
// PROGRESS BAR
// --------------------------------------------------

function updateProgressBar() {

    if (!progress) return;

    const fill = progress.querySelector(".progress-fill");

    if (!fill) return;

    const totalSteps = currentRoute.length - 1;

    const percentage = totalSteps > 0
        ? (formIndex / totalSteps) * 100
        : 0;

    fill.style.width = `${percentage}%`;
}


// --------------------------------------------------
// COLLECT SERVICE-SPECIFIC ANSWERS
// --------------------------------------------------

function getServiceAnswers() {

    const answers = [];

    currentRoute.forEach(step => {

        if (
            step.id === "step-1" ||
            step.id === "step-9" ||
            step.id === "step-submit"
        ) {
            return;
        }

        const element = document.getElementById(step.id);

        if (!element) return;

        const fields = element.querySelectorAll(
            "input, select, textarea"
        );

        fields.forEach(field => {

            if (field.type === "radio" && !field.checked) {
                return;
            }

            if (field.type === "checkbox" && !field.checked) {
                return;
            }

            const value = field.value.trim();

            if (!value) return;

            let label = "";

            const cardText = field.closest("label")
                ?.querySelector(".card-text");

            if (cardText) {
                label = cardText.textContent.trim();
            } else {
                const associatedLabel = field.closest("div")
                    ?.querySelector(`label[for="${field.id}"]`);

                label = associatedLabel?.textContent.trim()
                    || field.name
                    || field.id;
            }

            if (field.tagName === "SELECT") {
                label = label || field.name;
            }

            answers.push(`${label}: ${value}`);
        });
    });

    return answers.join("\n");
}


// --------------------------------------------------
// COLLECT COMMON FORM VALUES
// --------------------------------------------------

function getCommonValue(id) {

    const field = document.querySelector(
        `#step-9 #${id}`
    );

    return field?.value || "";
}


function getServiceValue(name) {

    const routeFields = [];

    currentRoute.forEach(step => {

        if (
            step.id === "step-1" ||
            step.id === "step-9" ||
            step.id === "step-submit"
        ) {
            return;
        }

        const element = document.getElementById(step.id);

        if (!element) return;

        const fields = element.querySelectorAll(
            `[name="${name}"]`
        );

        fields.forEach(field => {

            if (
                (field.type === "radio" ||
                    field.type === "checkbox") &&
                !field.checked
            ) {
                return;
            }

            if (field.value.trim()) {
                routeFields.push(field.value.trim());
            }
        });
    });

    return routeFields[0] || "";
}


// --------------------------------------------------
// UPDATE EMAIL PARAMETERS
// --------------------------------------------------

function updateParameters() {

    params = {

        // Personal information
        firstName: getCommonValue("firstName"),
        lastName: getCommonValue("lastName"),
        phone: getCommonValue("phone"),
        email: getCommonValue("email"),

        // Selected service
        financeType: document.querySelector(
            "input[name='financeType']:checked"
        )?.value || "",

        // Service-specific information

        // Immobilienkauf

        // Modernisierung

        // Kredit zur freien Verfügung

        // Versicherungen

        // Neubauvorhaben

        // Sonstiges

        objectType: getServiceValue("objectType"),
        objectAge: getServiceValue("objectAge"),
        useCase: getServiceValue("useCase"),
        plz: getServiceValue("plz"),
        property: getServiceValue("property"),
        livingArea: getServiceValue("livingArea"),
        status: getServiceValue("status"),
        borrower: getServiceValue("borrower"),

        // All additional answers in one field
        serviceAnswers: getServiceAnswers()
    };

    displayFormData(params);
}


// --------------------------------------------------
// DISPLAY SUMMARY
// --------------------------------------------------

function displayFormData(data) {

    const display = (id, value) => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value || "-";
        }
    };

    display(
        "displayName",
        `${data.firstName} ${data.lastName}`.trim()
    );

    display("displayPhone", data.phone);
    display("displayEmail", data.email);
    display("displayFinanceType", data.financeType);
    display("displayObjectType", data.objectType);
    display("displayObjectAge", data.objectAge);
    display("displayUseCase", data.useCase);
    display("displayPlz", data.plz);
    display("displayProperty", data.property);
    display("displayLivingArea", data.livingArea);
    display("displayStatus", data.status);
    display("displayBorrower", data.borrower);
}


// --------------------------------------------------
// EMAILJS
// --------------------------------------------------

function sendMessage() {

    if (isSending) return;

    isSending = true;
    updateContinueButton();

    updateParameters();

    try {

        emailjs.send(
            serviceID,
            templateID,
            params
        );

        console.log("Email sent successfully");

        isConfirmed = true;

        showStep({ id: "step-confirm" });

        updateProgressBar();

    } catch (error) {

        console.error("Email sending failed:", error);

        alert(
            "Ihre Anfrage konnte leider nicht gesendet werden. Bitte versuchen Sie es erneut."
        );

    } finally {

        isSending = false;
        updateContinueButton();
    }
}


// --------------------------------------------------
// EVENT LISTENERS
// --------------------------------------------------

// Next button
nextButton.addEventListener("click", formContinue);

// Return button
returnButton.addEventListener("click", formReturn);


// Validate whenever an input changes
form.addEventListener("input", updateContinueButton);
form.addEventListener("change", updateContinueButton);


// Submit form
form.addEventListener("submit", event => {

    event.preventDefault();

    if (document.getElementById("step-submit").classList.contains("active")) {
        sendMessage();
    }
});
