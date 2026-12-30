
const serviceID = "service_ut07nxs";
const templateID = "template_vftxp6b";

const form = document.querySelector("#lead-form");
const progress = document.querySelector(".progress");
const nextButton = document.querySelector("#next-button");
const returnButton = document.querySelector("#return-button");
const submitButton = form.querySelector("#step-submit button[type='submit']");

let formIndex = 0;
let currentRoute = [{ id: "step-1" }];
let params = {};

let isSending = false;
let isConfirmed = false;
let selectedService = null;


// --------------------------------------------------
// SERVICE ROUTES
// --------------------------------------------------

const serviceRoutes = {
    "Immobilienkauf": [
        { id: "immobilienkauf1", parent: "immobilienkauf" },
        { id: "immobilienkauf2", parent: "immobilienkauf" },
        { id: "immobilienkauf3", parent: "immobilienkauf" },
        { id: "immobilienkauf4", parent: "immobilienkauf" },
        { id: "immobilienkauf5", parent: "immobilienkauf" },
        { id: "immobilienkauf6", parent: "immobilienkauf" },
        { id: "immobilienkauf7", parent: "immobilienkauf" }
    ],

    "Neubauvorhaben": [
        { id: "neubauvorhaben1" },
        { id: "neubauvorhaben2" }
    ],

    "Immobilienverkauf": [
        { id: "immobilienverkauf1", parent: "immobilienverkauf" },
        { id: "immobilienverkauf2", parent: "immobilienverkauf" },
        { id: "immobilienverkauf3", parent: "immobilienverkauf" },
        { id: "immobilienverkauf4", parent: "immobilienverkauf" }
    ],

    "Modernisierung": [
        { id: "modernisierung1" },
        { id: "modernisierung2" }
    ],

    "Kredit zur freien Verfügung": [
        { id: "kreditZurFreienVerfügung1" },
        { id: "kreditZurFreienVerfügung2" }
    ],

    "Versicherungen": [
        { id: "versicherungen" }
    ],

    "Sonstiges": [
        { id: "sonstiges" }
    ]
};


// --------------------------------------------------
// INITIALIZATION
// --------------------------------------------------

function initializeForm() {

    // Store the original required state of every field.
    // This must happen before changing any required attributes.

    form.querySelectorAll("input, select, textarea").forEach(field => {
        field.dataset.originalRequired = field.required
            ? "true"
            : "false";
    });

    showStep(currentRoute[0]);
}

initializeForm();


// --------------------------------------------------
// STEP NAVIGATION
// --------------------------------------------------

function showStep(step) {

    form.querySelectorAll(".form-step").forEach(element => {
        element.classList.remove("active");
    });

    // Activate parent wrapper if necessary.
    if (step.parent) {
        document.getElementById(step.parent)?.classList.add("active");
    }

    const activeStep = document.getElementById(step.id);

    if (!activeStep) {
        console.error("Form step not found:", step.id);
        return;
    }

    activeStep.classList.add("active");

    updateRequiredFields();

    if (step.id === "step-submit") {
        updateParameters();
    }

    updateContinueButton();
    updateProgressBar();
}


// --------------------------------------------------
// REQUIRED FIELD MANAGEMENT
// --------------------------------------------------

function updateRequiredFields() {

    const currentStepId = currentRoute[formIndex]?.id;

    form.querySelectorAll("input, select, textarea").forEach(field => {

        const originalRequired =
            field.dataset.originalRequired === "true";

        // Only fields directly belonging to the current step
        // should be required.

        const fieldStep = field.closest(".form-step");

        const belongsToCurrentStep =
            fieldStep?.id === currentStepId;

        field.required =
            originalRequired && belongsToCurrentStep;
    });
}


// --------------------------------------------------
// VALIDATION
// --------------------------------------------------

function validateStep(stepElement) {

    if (!stepElement) return false;

    const fields = stepElement.querySelectorAll(
        "input, select, textarea"
    );

    return [...fields].every(field => field.checkValidity());
}


function updateContinueButton() {

    const currentStep = document.getElementById(
        currentRoute[formIndex]?.id
    );

    if (!currentStep) return;

    const isFirstStep = currentStep.id === "step-1";
    const isSubmitStep = currentStep.id === "step-submit";

    const isValid = validateStep(currentStep);

    nextButton.disabled = !isValid || isSending || isConfirmed;

    returnButton.disabled = isFirstStep || isSending || isConfirmed;

    nextButton.style.display =
        isSubmitStep || isConfirmed ? "none" : "inline";

    returnButton.style.display =
        isFirstStep || isConfirmed ? "none" : "inline";

    if (submitButton) {
        submitButton.disabled = isSending || isConfirmed;
    }
}


// --------------------------------------------------
// CONTINUE
// --------------------------------------------------

function formContinue() {

    if (isConfirmed || isSending) return;

    const currentStep = document.getElementById(
        currentRoute[formIndex].id
    );

    if (!currentStep || !validateStep(currentStep)) {

        currentStep?.reportValidity();

        updateContinueButton();

        return;
    }

    // Determine the service route after the first step.

    if (currentStep.id === "step-1") {

        selectedService = form.querySelector(
            "input[name='financeType']:checked"
        )?.value;

        if (!selectedService || !serviceRoutes[selectedService]) {
            currentStep.reportValidity();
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


// --------------------------------------------------
// RETURN
// --------------------------------------------------

function formReturn() {

    if (isConfirmed || isSending || formIndex <= 0) return;

    formIndex--;

    showStep(currentRoute[formIndex]);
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
// COLLECT SERVICE ANSWERS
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

        element.querySelectorAll(
            "input, select, textarea"
        ).forEach(field => {

            if (
                (field.type === "radio" ||
                    field.type === "checkbox") &&
                !field.checked
            ) {
                return;
            }

            const value = String(field.value ?? "").trim();

            if (!value) return;

            let label = "";

            const cardText = field.closest("label")
                ?.querySelector(".card-text");

            if (cardText) {

                label = cardText.textContent.trim();

            } else {

                label = form.querySelector(
                    `label[for="${CSS.escape(field.id)}"]`
                )?.textContent.trim() || field.name || field.id;
            }

            answers.push(`${label}: ${value}`);
        });
    });

    return answers.join("\n");
}


// --------------------------------------------------
// COMMON VALUES
// --------------------------------------------------

function getCommonValue(id) {

    const field = document.querySelector(
        `#step-9 #${id}`
    );

    return field?.value.trim() || "";
}


// --------------------------------------------------
// SERVICE VALUES
// --------------------------------------------------

function getServiceValue(name) {

    const values = [];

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

        element.querySelectorAll(
            `[name="${CSS.escape(name)}"]`
        ).forEach(field => {

            if (
                (field.type === "radio" ||
                    field.type === "checkbox") &&
                !field.checked
            ) {
                return;
            }

            const value = String(field.value ?? "").trim();

            if (value) values.push(value);
        });
    });

    return values[0] || "";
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

        financeType: form.querySelector(
            "input[name='financeType']:checked"
        )?.value || "",

        // Immobilienkauf

        kaufObjectType: getServiceValue("kaufObjectType"),
        kaufObjectAge: getServiceValue("kaufObjectAge"),
        kaufUseCase: getServiceValue("kaufUseCase"),
        kaufPlz: getServiceValue("kaufPlz"),
        kaufProperty: getServiceValue("kaufProperty"),
        kaufLivingArea: getServiceValue("kaufLivingArea"),
        kaufStatus: getServiceValue("kaufStatus"),
        kaufBorrower: getServiceValue("kaufBorrower"),

        // Naubauvorhaben
        neubauAvailable: getServiceValue("neubauAvailable"),
        neubauCost: getServiceValue("neubauCost"),

        // Immobilienverkauf
        verkaufObjectType: getServiceValue("verkaufObjectType"),
        verkaufPlz: getServiceValue("verkaufPlz"),
        verkaufWhen: getServiceValue("verkaufWhen"),
        verkaufEvaluation: getServiceValue("verkaufEvaluation"),

        // Modernisierung
        modernType: getServiceValue("modernType"),
        modernCost: getServiceValue("modernCost"),

        // Kredit zur freien Verfügung
        creditType: getServiceValue("creditType"),
        creditCost: getServiceValue("creditCost"),

        // Versicherungen
        insurranceType: getServiceValue("insurranceType"),


        // All service answers

        serviceAnswers: getServiceAnswers()
    };

    displayFormData(params);
}


// --------------------------------------------------
// DISPLAY SUMMARY
// --------------------------------------------------


function displayFormData(data) {

    updateSummaryVisibility(data.financeType);

    const display = (id, value) => {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = value || "-";
        }
    };

    // Personal information

    display(
        "displayName",
        `${data.firstName} ${data.lastName}`.trim()
    );

    display("displayPhone", data.phone);
    display("displayEmail", data.email);
    display("displayFinanceType", data.financeType);

    // Immobilienkauf
    display("displayKaufObjectType", data.kaufObjectType);
    display("displayKaufObjectAge", data.kaufObjectAge);
    display("displayKaufUseCase", data.kaufUseCase);
    display("displayKaufPlz", data.kaufPlz);
    display("displayKaufProperty", data.kaufProperty);
    display("displayKaufLivingArea", data.kaufLivingArea);
    display("displayKaufStatus", data.kaufStatus);
    display("displayKaufBorrower", data.kaufBorrower);

    // Neubau
    display("displayNeubauAvailable", data.neubauAvailable);
    display("displayNeubauCost", data.neubauCost);

    // Immobilienverkauf
    display("displayVerkaufObjectType", data.verkaufObjectType);
    display("displayVerkaufPlz", data.verkaufPlz);
    display("displayVerkaufWhen", data.verkaufWhen);
    display("displayVerkaufEvaluation", data.verkaufEvaluation);

    //Modernisierung
    display("displayModernType", data.modernType);
    display("displayModernCost", data.modernCost);

    //Kredit
    display("displayCreditType", data.creditType);
    display("displayCreditCost", data.creditCost);

    // Versicherungen
    display("displayInsurranceType", data.insurranceType);
}

function updateSummaryVisibility(financeType) {
    const serviceClasses = {
        "Immobilienkauf": "info-kauf",
        "Neubauvorhaben": "info-neubau",
        "Immobilienverkauf": "info-verkauf",
        "Modernisierung": "info-modern",
        "Kredit zur freien Verfügung": "info-credit",
        "Versicherungen": "info-ins"
    };

    const activeClass = serviceClasses[financeType];

    // First hide all service-specific summary paragraphs.
    form.querySelectorAll(
        "#step-submit .info-container p[class*='info-']"
    ).forEach(paragraph => {
        paragraph.classList.remove("info-active");
    });

    // Then show only the paragraphs belonging to the selected service.
    if (activeClass) {
        form.querySelectorAll(
            `#step-submit .info-container p.${activeClass}`
        ).forEach(paragraph => {
            paragraph.classList.add("info-active");
        });
    }
}



// --------------------------------------------------
// EMAILJS
// --------------------------------------------------

async function sendMessage() {

    if (isSending || isConfirmed) return;

    const currentStep = document.getElementById("step-submit");

    if (!currentStep || !validateStep(currentStep)) {
        currentStep?.reportValidity();
        return;
    }

    isSending = true;

    updateContinueButton();

    updateParameters();

    try {

        // IMPORTANT: Wait for EmailJS to finish.

        await emailjs.send(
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

nextButton.addEventListener("click", formContinue);

returnButton.addEventListener("click", formReturn);


// Update validation whenever a field changes.

form.addEventListener("input", updateContinueButton);

form.addEventListener("change", updateContinueButton);


// Submit form.

form.addEventListener("submit", async event => {

    event.preventDefault();

    if (isSending || isConfirmed) return;

    if (
        document.getElementById("step-submit")
            .classList.contains("active")
    ) {
        await sendMessage();
    }
});
