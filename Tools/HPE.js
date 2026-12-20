// ==========================================
// HYDROPOWER DESIGN & ENERGY CALCULATOR
// JavaScript - Part 1
// ==========================================


// ==========================================
// 1. MONTHLY DISCHARGE SHOW / HIDE
// ==========================================

const toggleMonthly = document.getElementById("toggleMonthly");
const monthlyData = document.getElementById("monthlyData");
const toggleIcon = document.getElementById("toggleIcon");

toggleMonthly.addEventListener("click", function () {

    monthlyData.hidden = !monthlyData.hidden;

    const isOpen = !monthlyData.hidden;

    toggleMonthly.firstChild.textContent = isOpen ? "Hide " : "Show ";
    toggleIcon.textContent = isOpen ? "▲" : "▼";

    toggleMonthly.setAttribute("aria-expanded", isOpen);

});



// ==========================================
// 2. MONTHLY DISCHARGE INPUT COLLECTION
// ==========================================

function collectHydroInputs() {

    const monthIDs = [
        "jan", "feb", "mar", "apr",
        "may", "jun", "jul", "aug",
        "sep", "oct", "nov", "dec"
    ];

    const monthlyDischarge = [];

    for (let i = 0; i < monthIDs.length; i++) {

        const input = document.getElementById(monthIDs[i]);
        const value = input.value.trim();

        if (value === "") {
            alert("Please enter discharge for all 12 months.");
            input.focus();
            return null;
        }

        const discharge = Number(value);

        if (!Number.isFinite(discharge) || discharge < 0) {
            alert("Monthly discharge cannot be negative.");
            input.focus();
            return null;
        }

        monthlyDischarge.push({
            month: input.closest("tr").cells[0].textContent.trim(),
            discharge: discharge
        });

    }

    return {
        monthlyDischarge: monthlyDischarge
    };

}



// ==========================================
// PART 4: FLOW DURATION CURVE (FDC) TABLE
// ==========================================

const calculateHydropower = document.getElementById("calculateHydropower");
const hydroResults = document.getElementById("hydroResults");
const fdcResult = document.getElementById("fdcResult");

function generateFDCTable(monthlyDischarge) {

    const N = 12;

    // Arrange discharge values in descending order
    const sortedDischarge = [...monthlyDischarge]
        .sort((a, b) => b.discharge - a.discharge);

    let tableHTML = `
        <div class="fdc-table-wrapper">
            <table class="fdc-table">

                <thead>
                    <tr>
                        <th>Month</th>
                        <th>Discharge (Q) (m³/s)</th>
                        <th>Discharge in descending order (m³/s)</th>
                        <th>Rank (m)</th>
                        <th>
                            Probability of exceedence (%)
                            <br>
                            (P=m/N × 100)
                        </th>
                    </tr>
                </thead>

                <tbody>
    `;

    // Display monthly data alongside sorted discharge
    monthlyDischarge.forEach((item, index) => {

        const rank = index + 1;
        const probability = (rank / N) * 100;

        tableHTML += `
            <tr>
                <td>${item.month}</td>
                <td>${item.discharge}</td>
                <td>${sortedDischarge[index].discharge}</td>
                <td>${rank}</td>
                <td>${probability.toFixed(2)}</td>
            </tr>
        `;
    });

    // Final row showing total observations
    tableHTML += `
            <tr class="fdc-total-row">
                <td></td>
                <td></td>
                <td></td>
                <td>N = ${N}</td>
                <td></td>
            </tr>

                </tbody>
            </table>
        </div>
    `;

    fdcResult.innerHTML = tableHTML;
}

const fdcGraphInterpretation =
    document.getElementById("fdcGraphInterpretation");

const fdcGraphDetails =
    document.getElementById("fdcGraphDetails");

// ==========================================
// CALCULATE HYDROPOWER - FDC TABLE & GRAPH
// ==========================================

calculateHydropower.addEventListener("click", function () {

    const inputs = collectHydroInputs();

    if (!inputs) {
        return;
    }

    // Generate FDC table
    generateFDCTable(inputs.monthlyDischarge);

    // Prepare graph data
    prepareFDCGraphData(inputs.monthlyDischarge);

    // Reset estimated discharge marker
    fdcGraphEstimatedPercentage = null;
    fdcGraphEstimatedDischarge = null;

    // Display results FIRST
    hydroResults.hidden = false;

    // Display graph interpretation
    fdcGraphInterpretation.hidden = false;

    fdcGraphDetails.innerHTML = `
        <p>
            <strong>Flow Duration Curve:</strong>
            Shows the relationship between discharge and
            the percentage of time that discharge is equalled
            or exceeded.
        </p>

        <p>
            <strong>Blue Curve:</strong>
            Represents the monthly discharge values arranged
            in descending order.
        </p>

        <p>
            <strong>Orange Marker:</strong>
            Represents the estimated discharge selected
            through FDC calculation.
        </p>

        <p>
            <strong>Red Marker:</strong>
            Represents the selected design discharge.
        </p>
    `;

    // Draw graph AFTER displaying results
    drawFDCGraph();

});


/* ==========================================
   PART 5: DISCHARGE / PERCENTAGE OF TIME
========================================== */

// 1. SELECT CALCULATION MODE

const dischargeMode = document.getElementById("dischargeMode");
const percentageInputGroup = document.getElementById("percentageInputGroup");
const dischargeInputGroup = document.getElementById("dischargeInputGroup");

dischargeMode.addEventListener("change", function () {

    if (dischargeMode.value === "discharge") {
        percentageInputGroup.hidden = false;
        dischargeInputGroup.hidden = true;
    } else {
        percentageInputGroup.hidden = true;
        dischargeInputGroup.hidden = false;
    }

    document.getElementById("dischargeSolution").hidden = true;
});


// 2. FORMAT NUMBERS

function formatHydroNumber(value) {
    return Number(value.toFixed(2)).toString();
}


// 3. FIND FDC VALUES AND INTERPOLATE

function calculateFDCValue(monthlyDischarge, mode, inputValue) {

    const N = 12;

    // Sort discharge from highest to lowest
    const sorted = [...monthlyDischarge]
        .sort((a, b) => b.discharge - a.discharge);

    // Assign rank and percentage of time
    const fdc = sorted.map((item, index) => ({
        Q: item.discharge,
        P: Number((((index + 1) / N) * 100).toFixed(2)),
        rank: index + 1
    }));

    // MODE A: Percentage of time to discharge
    if (mode === "discharge") {

        const exact = fdc.find(item =>
            Math.abs(item.P - inputValue) < 0.000001
        );

        if (exact) {
            return {
                value: exact.Q,
                steps: `
                    <p><strong>Step 1: Identify the given value</strong></p>
                    <p>Percentage of time, P = ${formatHydroNumber(inputValue)}%</p>

                    <p><strong>Step 2: Locate the corresponding discharge</strong></p>
                    <p>From the FDC table, at P = ${formatHydroNumber(exact.P)}%:</p>
                    <p>Q = ${formatHydroNumber(exact.Q)} m³/s</p>

                    <p><strong>Final Answer</strong></p>
                    <p>Discharge, Q = ${formatHydroNumber(exact.Q)} m³/s</p>
                `
            };
        }

        let lower = null;
        let upper = null;

        for (let i = 0; i < fdc.length - 1; i++) {
            if (inputValue > fdc[i].P && inputValue < fdc[i + 1].P) {
                lower = fdc[i];
                upper = fdc[i + 1];
                break;
            }
        }

        if (!lower || !upper) {
            return { error: "Percentage must fall within the available FDC range (8.33% to 100%)." };
        }

        const Q = lower.Q +
            ((inputValue - lower.P) / (upper.P - lower.P)) *
            (upper.Q - lower.Q);

        return {
            value: Q,
            steps: `
                <p><strong>Step 1: Given</strong></p>
                <p>Percentage of time, P = ${formatHydroNumber(inputValue)}%</p>

                <p><strong>Step 2: Identify the surrounding FDC values</strong></p>
                <p>P₁ = ${formatHydroNumber(lower.P)}%, Q₁ = ${formatHydroNumber(lower.Q)} m³/s</p>
                <p>P₂ = ${formatHydroNumber(upper.P)}%, Q₂ = ${formatHydroNumber(upper.Q)} m³/s</p>

                <p><strong>Step 3: Formula</strong></p>
                <p>Q = Q₁ + [(P - P₁) / (P₂ - P₁)] × (Q₂ - Q₁)</p>

                <p><strong>Step 4: Substitution</strong></p>
                <p>Q = ${formatHydroNumber(lower.Q)} + [(${formatHydroNumber(inputValue)} - ${formatHydroNumber(lower.P)}) / (${formatHydroNumber(upper.P)} - ${formatHydroNumber(lower.P)})] × (${formatHydroNumber(upper.Q)} - ${formatHydroNumber(lower.Q)})</p>

                <p><strong>Step 5: Calculation</strong></p>
                <p>Q = ${formatHydroNumber(Q)} m³/s</p>

                <p><strong>Final Answer</strong></p>
                <p>Discharge, Q = ${formatHydroNumber(Q)} m³/s</p>
            `
        };
    }


    // MODE B: Discharge to percentage of time

    const exact = fdc.find(item =>
        Math.abs(item.Q - inputValue) < 0.000001
    );

    if (exact) {
        return {
            value: exact.P,
            steps: `
                <p><strong>Step 1: Identify the given value</strong></p>
                <p>Discharge, Q = ${formatHydroNumber(inputValue)} m³/s</p>

                <p><strong>Step 2: Locate the corresponding percentage</strong></p>
                <p>From the FDC table:</p>
                <p>P = ${formatHydroNumber(exact.P)}%</p>

                <p><strong>Final Answer</strong></p>
                <p>Percentage of time = ${formatHydroNumber(exact.P)}%</p>
            `
        };
    }

    let upper = null;
    let lower = null;

    for (let i = 0; i < fdc.length - 1; i++) {
        if (inputValue < fdc[i].Q && inputValue > fdc[i + 1].Q) {
            upper = fdc[i];
            lower = fdc[i + 1];
            break;
        }
    }

    if (!upper || !lower) {
        return { error: "Discharge must fall within the available FDC range." };
    }

    const P = upper.P +
        ((inputValue - upper.Q) / (lower.Q - upper.Q)) *
        (lower.P - upper.P);

    return {
        value: P,
        steps: `
            <p><strong>Step 1: Given</strong></p>
            <p>Discharge, Q = ${formatHydroNumber(inputValue)} m³/s</p>

            <p><strong>Step 2: Identify the surrounding FDC values</strong></p>
            <p>Q₁ = ${formatHydroNumber(upper.Q)} m³/s, P₁ = ${formatHydroNumber(upper.P)}%</p>
            <p>Q₂ = ${formatHydroNumber(lower.Q)} m³/s, P₂ = ${formatHydroNumber(lower.P)}%</p>

            <p><strong>Step 3: Formula</strong></p>
            <p>P = P₁ + [(Q - Q₁) / (Q₂ - Q₁)] × (P₂ - P₁)</p>

            <p><strong>Step 4: Substitution</strong></p>
            <p>P = ${formatHydroNumber(upper.P)} + [(${formatHydroNumber(inputValue)} - ${formatHydroNumber(upper.Q)}) / (${formatHydroNumber(lower.Q)} - ${formatHydroNumber(upper.Q)})] × (${formatHydroNumber(lower.P)} - ${formatHydroNumber(upper.P)})</p>

            <p><strong>Step 5: Calculation</strong></p>
            <p>P = ${formatHydroNumber(P)}%</p>

            <p><strong>Final Answer</strong></p>
            <p>Percentage of time = ${formatHydroNumber(P)}%</p>
        `
    };
}


// ==========================================
// 4. ANSWER AND SHOW / HIDE SOLUTION
// ==========================================

const calculateDischargeButton =
    document.getElementById("calculateDischarge");

const dischargeAnswerBox =
    document.getElementById("dischargeAnswerBox");

const solutionToggleSection =
    document.getElementById("solutionToggleSection");

const dischargeSolution =
    document.getElementById("dischargeSolution");

const toggleDischargeSolution =
    document.getElementById("toggleDischargeSolution");

const solutionToggleIcon =
    document.getElementById("solutionToggleIcon");


// SHOW / HIDE SOLUTION BUTTON

toggleDischargeSolution.addEventListener("click", function () {

    dischargeSolution.hidden = !dischargeSolution.hidden;

    const isOpen = !dischargeSolution.hidden;

    toggleDischargeSolution.firstChild.textContent =
        isOpen ? "Hide Solution " : "Show Solution ";

    solutionToggleIcon.textContent =
        isOpen ? "▲" : "▼";

});


// CALCULATE BUTTON

calculateDischargeButton.addEventListener("click", function () {

    const inputs = collectHydroInputs();

    if (!inputs) return;

    let inputValue;

    if (dischargeMode.value === "discharge") {

        inputValue = Number(
            document.getElementById("givenPercentage").value
        );

    } else {

        inputValue = Number(
            document.getElementById("givenDischarge").value
        );

    }

    const inputField = dischargeMode.value === "discharge"
        ? document.getElementById("givenPercentage")
        : document.getElementById("givenDischarge");

    if (
        inputField.value.trim() === "" ||
        !Number.isFinite(inputValue)
    ) {
        alert("Please enter a valid value.");
        inputField.focus();
        return;
    }

    const result = calculateFDCValue(
        inputs.monthlyDischarge,
        dischargeMode.value,
        inputValue
    );

    if (result.error) {
        alert(result.error);
        return;
    }

   if (dischargeMode.value === "discharge") {

    fdcGraphEstimatedPercentage = inputValue;
    fdcGraphEstimatedDischarge = result.value;

} else {

    fdcGraphEstimatedPercentage = result.value;
    fdcGraphEstimatedDischarge = inputValue;

}

drawFDCGraph();

    // DISPLAY ANSWER

    if (dischargeMode.value === "discharge") {

        document.getElementById("answerLabel").textContent =
            "Discharge (Q)";

        document.getElementById("answerValue").textContent =
            formatHydroNumber(result.value);

        document.getElementById("answerUnit").textContent =
            "m³/s";

    } else {

        document.getElementById("answerLabel").textContent =
            "Percentage of Time (P)";

        document.getElementById("answerValue").textContent =
            formatHydroNumber(result.value);

        document.getElementById("answerUnit").textContent =
            "%";

    }


    // DISPLAY SOLUTION CONTENT

    document.getElementById("dischargeSteps").innerHTML =
        result.steps;


    // RESET SOLUTION TO HIDDEN

    dischargeSolution.hidden = true;

    toggleDischargeSolution.firstChild.textContent =
        "Show Solution ";

    solutionToggleIcon.textContent = "▼";


    // SHOW ANSWER AND SOLUTION TOGGLE

    dischargeAnswerBox.hidden = false;

    solutionToggleSection.hidden = false;

});




/* ==========================================
   DESIGN DISCHARGE CALCULATION
========================================== */

// STORE CALCULATED DESIGN DISCHARGE

let currentDesignDischarge = null;


// GRAPH MARKER VARIABLES
// Declare these only once in the entire JS file.

let fdcGraphEstimatedPercentage = null;
let fdcGraphEstimatedDischarge = null;


const designDischargeMode =
    document.getElementById("designDischargeMode");

const directDesignDischarge =
    document.getElementById("directDesignDischarge");

const fdcDesignDischarge =
    document.getElementById("fdcDesignDischarge");

const calculateDesignDischargeButton =
    document.getElementById("calculateDesignDischarge");

const designDischargeAnswer =
    document.getElementById("designDischargeAnswer");

const designSolutionToggleSection =
    document.getElementById("designSolutionToggleSection");

const designDischargeSolution =
    document.getElementById("designDischargeSolution");

const toggleDesignSolution =
    document.getElementById("toggleDesignSolution");

const designSolutionToggleIcon =
    document.getElementById("designSolutionToggleIcon");


// ==========================================
// SWITCH BETWEEN TWO METHODS
// ==========================================

designDischargeMode.addEventListener("change", function () {

    currentDesignDischarge = null;

    document.getElementById("capacityDesignQ").value = "";

    designDischargeAnswer.hidden = true;
    designSolutionToggleSection.hidden = true;
    designDischargeSolution.hidden = true;

    if (designDischargeMode.value === "direct") {

        directDesignDischarge.hidden = false;
        fdcDesignDischarge.hidden = true;

    } else {

        directDesignDischarge.hidden = true;
        fdcDesignDischarge.hidden = false;

    }

    drawFDCGraph();

});


// ==========================================
// SHOW / HIDE DESIGN SOLUTION
// ==========================================

toggleDesignSolution.addEventListener("click", function () {

    designDischargeSolution.hidden =
        !designDischargeSolution.hidden;

    const isOpen = !designDischargeSolution.hidden;

    toggleDesignSolution.firstChild.textContent =
        isOpen ? "Hide Solution " : "Show Solution ";

    designSolutionToggleIcon.textContent =
        isOpen ? "▲" : "▼";

});


// ==========================================
// CALCULATE DESIGN DISCHARGE
// ==========================================

calculateDesignDischargeButton.addEventListener("click", function () {

    let designQ;
    let solutionSteps = "";


    // METHOD 1: DIRECT DESIGN DISCHARGE

    if (designDischargeMode.value === "direct") {

        const inputField =
            document.getElementById("directDesignQ");

        designQ = Number(inputField.value);

        if (
            inputField.value.trim() === "" ||
            !Number.isFinite(designQ) ||
            designQ <= 0
        ) {

            alert("Please enter a valid positive design discharge.");

            inputField.focus();
            return;

        }

        solutionSteps = `
            <p><strong>Given:</strong></p>

            <p>
                Design Discharge, Qd =
                ${formatHydroNumber(designQ)} m³/s
            </p>

            <p><strong>Therefore,</strong></p>

            <p>
                Design Discharge, Qd =
                ${formatHydroNumber(designQ)} m³/s
            </p>
        `;

    }


    // METHOD 2: USING OPTIMUM PERCENTAGE OF TIME

    else {

        const inputField =
            document.getElementById("optimumPercentage");

        const percentage = Number(inputField.value);

        if (
            inputField.value.trim() === "" ||
            !Number.isFinite(percentage)
        ) {

            alert("Please enter a valid optimum percentage of time.");

            inputField.focus();
            return;

        }

        const inputs = collectHydroInputs();

        if (!inputs) return;

        const result = calculateFDCValue(
            inputs.monthlyDischarge,
            "discharge",
            percentage
        );

        if (result.error) {

            alert(result.error);
            return;

        }

        designQ = result.value;

        solutionSteps = `
            <p><strong>Given:</strong></p>

            <p>
                Optimum Percentage of Time, P =
                ${formatHydroNumber(percentage)}%
            </p>

            <p><strong>From Flow Duration Curve:</strong></p>

            ${result.steps}

            <p><strong>Therefore,</strong></p>

            <p>
                Design Discharge, Qd =
                ${formatHydroNumber(designQ)} m³/s
            </p>
        `;

    }


    // SAVE DESIGN DISCHARGE

    currentDesignDischarge = designQ;


    // TRANSFER TO INSTALLED CAPACITY

    document.getElementById("capacityDesignQ").value =
        formatHydroNumber(designQ);


    // DISPLAY ANSWER

    document.getElementById("designDischargeValue").textContent =
        formatHydroNumber(designQ);


    // DISPLAY SOLUTION

    document.getElementById("designDischargeSteps").innerHTML =
        solutionSteps;


    // RESET SOLUTION TO HIDDEN

    designDischargeSolution.hidden = true;

    toggleDesignSolution.firstChild.textContent =
        "Show Solution ";

    designSolutionToggleIcon.textContent = "▼";


    // SHOW ANSWER AND SOLUTION BUTTON

    designDischargeAnswer.hidden = false;

    designSolutionToggleSection.hidden = false;


    // REDRAW GRAPH

    drawFDCGraph();

});


// ==========================================
// FLOW DURATION CURVE - CANVAS GRAPH
// ==========================================


// 1. GRAPH DATA

const fdcChart = document.getElementById("fdcChart");

const fdcMonths = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
];

let lastFDCData = [];


// ==========================================
// 2. TOOLTIP
// ==========================================

const fdcTooltip = document.createElement("div");

fdcTooltip.style.cssText = `
    position: fixed;
    display: none;
    background: #12386d;
    color: #ffffff;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 13px;
    line-height: 1.7;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    z-index: 9999;
    pointer-events: none;
`;

document.body.appendChild(fdcTooltip);


// ==========================================
// 3. PREPARE FDC DATA
// ==========================================

function prepareFDCGraphData(monthlyDischarge) {

    lastFDCData = monthlyDischarge
        .map((item, index) => ({
            month: item.month || fdcMonths[index],
            discharge: Number(item.discharge)
        }))
        .sort((a, b) => b.discharge - a.discharge)
        .map((item, index) => ({
            ...item,
            rank: index + 1,
            probability: ((index + 1) / 12) * 100
        }));

}


// ==========================================
// 4. DRAW GRAPH
// ==========================================

function drawFDCGraph() {

    if (!fdcChart || lastFDCData.length !== 12) return;

    const ctx = fdcChart.getContext("2d");

    const rect = fdcChart.getBoundingClientRect();

    const width = rect.width;
    const height = rect.height;

    if (width === 0 || height === 0) return;

    const dpr = window.devicePixelRatio || 1;

    fdcChart.width = width * dpr;
    fdcChart.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, width, height);


    // GRAPH MARGINS

    const left = 65;
    const right = 20;
    const top = 25;
    const bottom = 65;

    const graphWidth = width - left - right;
    const graphHeight = height - top - bottom;

    if (graphWidth <= 0 || graphHeight <= 0) return;


    // ======================================
    // Y-AXIS MAXIMUM
    // ======================================

    const maximumMonthlyDischarge = Math.max(
        ...lastFDCData.map(item => item.discharge)
    );

    const maximumValue = Math.max(
        maximumMonthlyDischarge,
        currentDesignDischarge || 0,
        fdcGraphEstimatedDischarge || 0,
        1
    );

    const yMax = Math.ceil(maximumValue / 5) * 5 || 5;


    // ======================================
    // COORDINATE FUNCTIONS
    // ======================================

    function xPosition(probability) {

        return left + (probability / 100) * graphWidth;

    }

    function yPosition(discharge) {

        return top + graphHeight -
            (discharge / yMax) * graphHeight;

    }


    // ======================================
    // BACKGROUND
    // ======================================

    ctx.fillStyle = "#ffffff";

    ctx.fillRect(
        left,
        top,
        graphWidth,
        graphHeight
    );


    // ======================================
    // X-AXIS GRID
    // ======================================

    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let value = 0; value <= 100; value += 20) {

        const x = xPosition(value);

        ctx.beginPath();

        ctx.strokeStyle = "#e1e9f4";
        ctx.lineWidth = 1;

        ctx.moveTo(x, top);
        ctx.lineTo(x, top + graphHeight);

        ctx.stroke();

        ctx.fillStyle = "#344761";

        ctx.fillText(
            value,
            x,
            top + graphHeight + 17
        );

    }


    // ======================================
    // Y-AXIS GRID
    // ======================================

    const ySteps = 5;

    for (let i = 0; i <= ySteps; i++) {

        const value = (yMax / ySteps) * i;

        const y = yPosition(value);

        ctx.beginPath();

        ctx.strokeStyle = "#e1e9f4";
        ctx.lineWidth = 1;

        ctx.moveTo(left, y);
        ctx.lineTo(left + graphWidth, y);

        ctx.stroke();

        ctx.fillStyle = "#344761";
        ctx.textAlign = "right";

        ctx.fillText(
            Number(value.toFixed(2)).toString(),
            left - 9,
            y
        );

    }


    // ======================================
    // DRAW AXES
    // ======================================

    ctx.beginPath();

    ctx.strokeStyle = "#0b1f4d";
    ctx.lineWidth = 1.8;

    ctx.moveTo(left, top);
    ctx.lineTo(left, top + graphHeight);
    ctx.lineTo(left + graphWidth, top + graphHeight);

    ctx.stroke();


    // ======================================
    // X-AXIS TITLE
    // ======================================

    ctx.font = "bold 12px Arial";
    ctx.fillStyle = "#0b1f4d";
    ctx.textAlign = "center";

    ctx.fillText(
        "Percentage of Time Exceeded (%)",
        left + graphWidth / 2,
        height - 12
    );


    // ======================================
    // Y-AXIS TITLE
    // ======================================

    ctx.save();

    ctx.translate(16, top + graphHeight / 2);
    ctx.rotate(-Math.PI / 2);

    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.fillStyle = "#0b1f4d";

    ctx.fillText("Discharge (m³/s)", 0, 0);

    ctx.restore();


    // ======================================
    // DRAW FDC CURVE
    // ======================================

    ctx.beginPath();

    ctx.strokeStyle = "#0871cf";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";

    lastFDCData.forEach((item, index) => {

        const x = xPosition(item.probability);
        const y = yPosition(item.discharge);

        if (index === 0) {

            ctx.moveTo(x, y);

        } else {

            ctx.lineTo(x, y);

        }

    });

    ctx.stroke();


    // ======================================
    // DRAW MONTHLY DATA POINTS
    // ======================================

    lastFDCData.forEach(item => {

        const x = xPosition(item.probability);
        const y = yPosition(item.discharge);

        ctx.beginPath();

        ctx.arc(x, y, 4.5, 0, Math.PI * 2);

        ctx.fillStyle = "#0871cf";
        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();

    });


    // ======================================
    // ESTIMATED DISCHARGE MARKER
    // ======================================

    if (
        fdcGraphEstimatedPercentage !== null &&
        fdcGraphEstimatedDischarge !== null &&
        fdcGraphEstimatedPercentage >= 0 &&
        fdcGraphEstimatedPercentage <= 100 &&
        fdcGraphEstimatedDischarge >= 0
    ) {

        drawFDCMarker(
            ctx,
            xPosition(fdcGraphEstimatedPercentage),
            yPosition(fdcGraphEstimatedDischarge),
            "#f59e0b",
            7,
            left,
            top,
            graphHeight
        );

    }


    // ======================================
    // DESIGN DISCHARGE MARKER
    // ======================================

    if (
        currentDesignDischarge !== null &&
        currentDesignDischarge > 0
    ) {

        const designResult = calculateFDCValue(
            lastFDCData,
            "percentage",
            currentDesignDischarge
        );

        if (!designResult.error) {

            const designX = xPosition(designResult.value);

            const designY = yPosition(currentDesignDischarge);

            drawFDCMarker(
                ctx,
                designX,
                designY,
                "#e53935",
                7,
                left,
                top,
                graphHeight
            );

        }

    }

}


// ==========================================
// 5. DRAW MARKER AND BOTH GUIDE LINES
// ==========================================

function drawFDCMarker(
    ctx,
    x,
    y,
    color,
    radius,
    left,
    top,
    graphHeight
) {

    const graphBottom = top + graphHeight;

    ctx.save();

    // HORIZONTAL GUIDE LINE

    ctx.setLineDash([6, 5]);

    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;

    ctx.beginPath();

    ctx.moveTo(left, y);
    ctx.lineTo(x, y);

    ctx.stroke();


    // VERTICAL GUIDE LINE

    ctx.beginPath();

    ctx.moveTo(x, y);
    ctx.lineTo(x, graphBottom);

    ctx.stroke();

    ctx.restore();


    // MARKER POINT

    ctx.beginPath();

    ctx.arc(x, y, radius, 0, Math.PI * 2);

    ctx.fillStyle = color;
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;

    ctx.stroke();

}


// ==========================================
// 6. INTERACTIVE HOVER / TOUCH
// ==========================================

function showFDCPoint(event) {

    if (lastFDCData.length !== 12) return;

    const rect = fdcChart.getBoundingClientRect();

    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    const width = rect.width;
    const height = rect.height;

    const left = 65;
    const right = 20;
    const top = 25;
    const bottom = 65;

    const graphWidth = width - left - right;
    const graphHeight = height - top - bottom;

    if (graphWidth <= 0 || graphHeight <= 0) return;


    // Y-AXIS MAXIMUM

    const maximumMonthlyDischarge = Math.max(
        ...lastFDCData.map(item => item.discharge)
    );

    const maximumValue = Math.max(
        maximumMonthlyDischarge,
        currentDesignDischarge || 0,
        fdcGraphEstimatedDischarge || 0,
        1
    );

    const yMax = Math.ceil(maximumValue / 5) * 5 || 5;


    let nearestPoint = null;

    let shortestDistance = Infinity;


    // ======================================
    // CHECK MONTHLY POINTS
    // ======================================

    lastFDCData.forEach(item => {

        const x = left +
            (item.probability / 100) * graphWidth;

        const y = top + graphHeight -
            (item.discharge / yMax) * graphHeight;

        const distance = Math.hypot(
            mouseX - x,
            mouseY - y
        );

        if (distance < shortestDistance) {

            shortestDistance = distance;
            nearestPoint = item;

        }

    });


    // ======================================
    // CHECK ESTIMATED POINT
    // ======================================

    if (
        fdcGraphEstimatedPercentage !== null &&
        fdcGraphEstimatedDischarge !== null
    ) {

        const x = left +
            (fdcGraphEstimatedPercentage / 100) * graphWidth;

        const y = top + graphHeight -
            (fdcGraphEstimatedDischarge / yMax) * graphHeight;

        const distance = Math.hypot(
            mouseX - x,
            mouseY - y
        );

        if (distance < shortestDistance) {

            shortestDistance = distance;

            nearestPoint = {
                type: "estimated",
                probability: fdcGraphEstimatedPercentage,
                discharge: fdcGraphEstimatedDischarge
            };

        }

    }


    // ======================================
    // CHECK DESIGN POINT
    // ======================================

    if (currentDesignDischarge !== null) {

        const result = calculateFDCValue(
            lastFDCData,
            "percentage",
            currentDesignDischarge
        );

        if (!result.error) {

            const x = left +
                (result.value / 100) * graphWidth;

            const y = top + graphHeight -
                (currentDesignDischarge / yMax) * graphHeight;

            const distance = Math.hypot(
                mouseX - x,
                mouseY - y
            );

            if (distance < shortestDistance) {

                shortestDistance = distance;

                nearestPoint = {
                    type: "design",
                    probability: result.value,
                    discharge: currentDesignDischarge
                };

            }

        }

    }


    // ======================================
    // SHOW TOOLTIP
    // ======================================

    if (nearestPoint && shortestDistance <= 18) {

        if (nearestPoint.type === "estimated") {

            fdcTooltip.innerHTML = `
                <strong>Estimated Discharge</strong><br>

                Percentage of Time:
                ${formatHydroNumber(nearestPoint.probability)}%<br>

                Discharge:
                ${formatHydroNumber(nearestPoint.discharge)} m³/s
            `;

        } else if (nearestPoint.type === "design") {

            fdcTooltip.innerHTML = `
                <strong>Design Discharge</strong><br>

                Percentage of Time:
                ${formatHydroNumber(nearestPoint.probability)}%<br>

                Discharge:
                ${formatHydroNumber(nearestPoint.discharge)} m³/s
            `;

        } else {

            fdcTooltip.innerHTML = `
                <strong>${nearestPoint.month}</strong><br>

                Discharge:
                ${formatHydroNumber(nearestPoint.discharge)} m³/s<br>

                Exceeded:
                ${formatHydroNumber(nearestPoint.probability)}%
            `;

        }

        fdcTooltip.style.display = "block";

        fdcTooltip.style.left =
            Math.min(
                event.clientX + 12,
                window.innerWidth - 230
            ) + "px";

        fdcTooltip.style.top =
            Math.max(8, event.clientY - 75) + "px";

    } else {

        fdcTooltip.style.display = "none";

    }

}


// ==========================================
// 7. HIDE TOOLTIP
// ==========================================

function hideFDCTooltip() {

    fdcTooltip.style.display = "none";

}


// ==========================================
// 8. GRAPH INTERACTION EVENTS
// ==========================================

fdcChart.addEventListener("pointermove", showFDCPoint);

fdcChart.addEventListener("pointerdown", showFDCPoint);

fdcChart.addEventListener("pointerleave", hideFDCTooltip);


// ==========================================
// 9. REDRAW GRAPH WHEN WINDOW RESIZES
// ==========================

window.addEventListener("resize", function () {

    if (lastFDCData.length === 12) {

        drawFDCGraph();

    }

});


// ==========================================
// POWER & ENERGY CALCULATOR
// INSTALLED CAPACITY + OVERALL EFFICIENCY
// ==========================================


// ==========================================
// 1. EFFICIENCY METHOD TOGGLE
// ==========================================

const capacityEfficiencyMethod =
    document.getElementById("capacityEfficiencyMethod");

const capacityDirectEfficiency =
    document.getElementById("capacityDirectEfficiency");

const capacityComponentEfficiency =
    document.getElementById("capacityComponentEfficiency");

capacityEfficiencyMethod.addEventListener("change", function () {

    if (this.value === "direct") {

        capacityDirectEfficiency.hidden = false;
        capacityComponentEfficiency.hidden = true;

    } else {

        capacityDirectEfficiency.hidden = true;
        capacityComponentEfficiency.hidden = false;

    }

});


// ==========================================
// 2. COLLECT AND VALIDATE INPUTS
// ==========================================

function collectPowerEnergyInputs() {

    // DESIGN DISCHARGE

    const designQInput =
        document.getElementById("capacityDesignQ");

    const designQ = Number(designQInput.value);

    if (
        designQInput.value.trim() === "" ||
        !Number.isFinite(designQ) ||
        designQ <= 0
    ) {

        alert("Please calculate a valid Design Discharge first.");
        designQInput.focus();
        return null;

    }


    // NET HEAD

    const netHeadInput =
        document.getElementById("capacityNetHead");

    const netHead = Number(netHeadInput.value);

    if (
        netHeadInput.value.trim() === "" ||
        !Number.isFinite(netHead) ||
        netHead <= 0
    ) {

        alert("Please enter a valid Net Head.");
        netHeadInput.focus();
        return null;

    }


    // GRAVITY

    const gravity = 9.81;


    // EFFICIENCY METHOD

    const method = capacityEfficiencyMethod.value;

    let overallEfficiency = 0;
    let efficiencyComponents = [];


    // --------------------------------------
    // DIRECT OVERALL EFFICIENCY
    // --------------------------------------

    if (method === "direct") {

        const efficiencyInput =
            document.getElementById("capacityEfficiency");

        const efficiency = Number(efficiencyInput.value);

        if (
            efficiencyInput.value.trim() === "" ||
            !Number.isFinite(efficiency) ||
            efficiency <= 0 ||
            efficiency > 100
        ) {

            alert("Enter Overall Efficiency between 0 and 100%.");
            efficiencyInput.focus();
            return null;

        }

        overallEfficiency = efficiency / 100;

    }


    // --------------------------------------
    // COMPONENT EFFICIENCY METHOD
    // --------------------------------------

    else {

        const componentFields = [
            {
                id: "capacityTurbineEfficiency",
                name: "Turbine Efficiency",
                symbol: "ηt"
            },
            {
                id: "capacityGeneratorEfficiency",
                name: "Generator Efficiency",
                symbol: "ηg"
            },
            {
                id: "capacityHydraulicEfficiency",
                name: "Hydraulic Efficiency",
                symbol: "ηh"
            },
            {
                id: "capacityTransformerEfficiency",
                name: "Transformer Efficiency",
                symbol: "ηtr"
            }
        ];

        let product = 1;

        for (const component of componentFields) {

            const input =
                document.getElementById(component.id);

            const value = input.value.trim();

            // Ignore blank component fields

            if (value === "") continue;

            const efficiency = Number(value);

            if (
                !Number.isFinite(efficiency) ||
                efficiency <= 0 ||
                efficiency > 100
            ) {

                alert(
                    component.name +
                    " must be greater than 0 and at most 100%."
                );

                input.focus();
                return null;

            }

            const decimalEfficiency = efficiency / 100;

            product *= decimalEfficiency;

            efficiencyComponents.push({
                name: component.name,
                symbol: component.symbol,
                percentage: efficiency,
                decimal: decimalEfficiency
            });

        }


        // REQUIRE AT LEAST TWO COMPONENTS

        if (efficiencyComponents.length < 2) {

            alert(
                "Please enter at least two component efficiencies."
            );

            return null;

        }

        overallEfficiency = product;

    }


    // RETURN ALL INPUTS

    return {

        designQ: designQ,
        netHead: netHead,
        gravity: gravity,

        method: method,

        overallEfficiency: overallEfficiency,

        efficiencyPercentage: overallEfficiency * 100,

        efficiencyComponents: efficiencyComponents

    };

}


// ==========================================
// 3. CALCULATE HYDROPOWER
// RESULT IN kW
// ==========================================

function calculateHydroPower(discharge, netHead, efficiency) {

    const power =
        9.81 * discharge * netHead * efficiency;

    return power;

}


// ==========================================
// 4. CALCULATE MAIN POWER RESULTS
// ==========================================

function calculateMainPowerResults(inputs) {

    // INSTALLED CAPACITY

    const installedCapacity = calculateHydroPower(
        inputs.designQ,
        inputs.netHead,
        inputs.overallEfficiency
    );


    // MONTHLY DISCHARGE DATA

    const monthlyData = collectHydroInputs();

    if (!monthlyData) return null;

    const monthlyDischarge = monthlyData.monthlyDischarge;

    const discharges = monthlyDischarge.map(
        item => Number(item.discharge)
    );


    // MEAN DISCHARGE

    const totalDischarge = discharges.reduce(
        (sum, value) => sum + value,
        0
    );

    const meanDischarge = Number((totalDischarge / 12).toFixed(2));


    // POWER AT MEAN FLOW

    const meanFlowPower = calculateHydroPower(
        meanDischarge,
        inputs.netHead,
        inputs.overallEfficiency
    );


    return {

        installedCapacity: installedCapacity,

        meanDischarge: meanDischarge,

        meanFlowPower: meanFlowPower,

        monthlyDischarge: monthlyDischarge

    };

}


// ==========================================
// 5. REUSABLE SHOW / HIDE SOLUTION
// ==========================================

function createPowerSolution(title, steps, id) {

    return `
        <div class="power-solution">

            <button
                type="button"
                class="power-solution-toggle"
                id="${id}Toggle">

                Show Solution ▼

            </button>

            <div
                class="power-solution-content"
                id="${id}Content"
                hidden>

                <h4>${title} — Step-by-Step Solution</h4>

                ${steps}

            </div>

        </div>
    `;

}


function activatePowerSolution(id) {

    const toggle =
        document.getElementById(id + "Toggle");

    const content =
        document.getElementById(id + "Content");

    if (!toggle || !content) return;

    toggle.addEventListener("click", function () {

        content.hidden = !content.hidden;

        toggle.textContent = content.hidden
            ? "Show Solution ▼"
            : "Hide Solution ▲";

    });

}


// ==========================================
// 6. GENERATE OVERALL EFFICIENCY SOLUTION
// ==========================================

function generateEfficiencySteps(inputs) {

    // DIRECT METHOD

    if (inputs.method === "direct") {

        const percentage = inputs.efficiencyPercentage;

        const decimal = inputs.overallEfficiency;

        return `

            <p><strong>Method: Direct Overall Efficiency</strong></p>

            <p><strong>Given:</strong></p>

            <p>
                Overall Efficiency = ${formatHydroNumber(percentage)}%
            </p>

            <p><strong>Conversion into decimal:</strong></p>

            <p>
                ηo = ${formatHydroNumber(percentage)} / 100
            </p>

            <p>
                ηo = ${Number(decimal).toFixed(4)}
            </p>

        `;

    }


    // COMPONENT METHOD

    const components = inputs.efficiencyComponents;

    const givenValues = components.map(component => `

        <p>
            ${component.name} (${component.symbol}) =
            ${formatHydroNumber(component.percentage)}%
        </p>

    `).join("");


    const decimalValues = components.map(component =>

        Number(component.decimal).toFixed(4)

    );


    const symbols = components.map(component =>

        component.symbol

    );


    const decimalConversion = components.map(component => `

        <p>
            ${component.symbol} =
            ${formatHydroNumber(component.percentage)} / 100
            = ${formatHydroNumber(component.decimal)}
        </p>

    `).join("");


    const multiplication = decimalValues.join(" × ");

    const formula = symbols.join(" × ");


    return `

        <p><strong>Method: Component Efficiencies</strong></p>

        <p><strong>Given:</strong></p>

        ${givenValues}

        <p><strong>Step 1: Convert percentages into decimals</strong></p>

        ${decimalConversion}

        <p><strong>Step 2: Calculate Overall Efficiency</strong></p>

        <p>
            ηo = ${formula}
        </p>

        <p>
            ηo = ${multiplication}
        </p>

        <p>
            ηo = ${Number(inputs.overallEfficiency).toFixed(4)}
        </p>

        <p><strong>Step 3: Convert into percentage</strong></p>

        <p>
            ηo = ${Number(inputs.overallEfficiency).toFixed(4)} × 100
        </p>

        <p>
            ηo = ${formatHydroNumber(inputs.efficiencyPercentage)}%
        </p>

    `;

}


// ==========================================
// 7. DISPLAY INSTALLED CAPACITY
// ==========================================

function displayInstalledCapacity(inputs, results) {

    const container =
        document.getElementById("installedCapacityResult");

    const power = results.installedCapacity;

    const powerMW = power / 1000;


    // OVERALL EFFICIENCY SOLUTION

    const efficiencySteps =
        generateEfficiencySteps(inputs);


    // INSTALLED CAPACITY SOLUTION

    const steps = `

        <p><strong>Given:</strong></p>

        <p>
            Design Discharge (Qd) =
            ${formatHydroNumber(inputs.designQ)} m³/s
        </p>

        <p>
            Net Head (H) =
            ${formatHydroNumber(inputs.netHead)} m
        </p>

        <p><strong>Step 1: Calculate Overall Efficiency</strong></p>

        ${efficiencySteps}

        <p><strong>Step 2: Calculate Installed Capacity</strong></p>

        <p><strong>Formula:</strong></p>

        <p>
            P = 9.81 × Q × H × ηo
        </p>

        <p><strong>Substitution:</strong></p>

        <p>
            P = 9.81 × ${formatHydroNumber(inputs.designQ)}
            × ${formatHydroNumber(inputs.netHead)}
            × ${Number(inputs.overallEfficiency).toFixed(4)}
        </p>

        <p><strong>Calculation:</strong></p>

        <p>
            P = ${Number(power).toFixed(2)} kW
        </p>

        <p><strong>Conversion into MW:</strong></p>

        <p>
            P = ${Number(power).toFixed(2)} / 1000
        </p>

        <p>
            P = ${Number(powerMW).toFixed(2)} MW
        </p>

        <p><strong>Final Answer:</strong></p>

        <p class="power-result-value">
            Installed Capacity =
            ${Number(powerMW).toFixed(2)} MW
            (${Number(power).toFixed(2)} kW)  
        </p>

    `;


    // DISPLAY RESULT CARD

    container.innerHTML = `

        <h3>1. Installed Capacity</h3>

        <p class="power-result-value">
            ${Number(powerMW).toFixed(2)} MW
            (${Number(power).toFixed(2)} kW)


        </p>

        ${createPowerSolution(
            "Installed Capacity",
            steps,
            "installedCapacity"
        )}

    `;


    // ACTIVATE SOLUTION BUTTON

    activatePowerSolution("installedCapacity");

}



// ==========================================
// 9. DISPLAY POWER AVAILABLE AT MEAN FLOW
// ==========================================

function displayMeanFlowPower(inputs, results) {

    const container =
        document.getElementById("meanFlowPowerResult");

    const monthly = results.monthlyDischarge;

    const totalDischarge = monthly.reduce(
        (sum, item) => sum + Number(item.discharge),
        0
    );

    const meanDischarge = results.meanDischarge;

    const power = results.meanFlowPower;

    const powerMW = power / 1000;


    // MONTHLY DISCHARGE VALUES

    const monthlyValues = monthly.map(
        item => formatHydroNumber(item.discharge)
    ).join(" + ");


    // SOLUTION STEPS

    const steps = `

        <p><strong>Given:</strong></p>

        <p>
            Monthly discharge values (m³/s):
        </p>

        <p>
            ${monthlyValues}
        </p>

        <p><strong>Step 1: Calculate Mean Monthly Flow</strong></p>

        <p><strong>Formula:</strong></p>

        <p>
            Qmean = ΣQ / 12
        </p>

        <p><strong>Substitution:</strong></p>

        <p>
            Qmean = (${monthlyValues}) / 12
        </p>

        <p><strong>Calculation:</strong></p>

        <p>
            Qmean = ${Number(totalDischarge).toFixed(2)} / 12
        </p>

        <p>
            Qmean = ${Number(meanDischarge).toFixed(2)} m³/s
        </p>

        <p><strong>Step 2: Calculate Power at Mean Flow</strong></p>

        <p><strong>Formula:</strong></p>

        <p>
            P = 9.81 × ηo × Qmean × H
        </p>

        <p><strong>Substitution:</strong></p>

        <p>
            P = 9.81 ×
            ${Number(inputs.overallEfficiency).toFixed(4)} ×
            ${Number(meanDischarge).toFixed(2)} ×
            ${formatHydroNumber(inputs.netHead)}
        </p>

        <p><strong>Calculation:</strong></p>

        <p>
            P = ${Number(power).toFixed(2)} kW
        </p>

        <p><strong>Step 3: Convert into MW</strong></p>

        <p>
            P = ${Number(power).toFixed(2)} / 1000
        </p>

        <p>
            P = ${Number(powerMW).toFixed(2)} MW
        </p>

        <p><strong>Final Answer:</strong></p>

        <p class="power-result-value">
            Power Available at Mean Flow =
            ${Number(powerMW).toFixed(2)} MW
            (${Number(power).toFixed(2)} kW)
        </p>

    `;


    // DISPLAY RESULT CARD

    container.innerHTML = `

        <h3>2. Power Available at Mean Flow</h3>

        <p class="power-result-value">
            ${Number(powerMW).toFixed(2)} MW
            (${Number(power).toFixed(2)} kW)
        </p>

        <p>
            Mean Monthly Discharge:
            ${Number(meanDischarge).toFixed(2)} m³/s
        </p>

        ${createPowerSolution(
            "Power Available at Mean Flow",
            steps,
            "meanFlowPower"
        )}

    `;


    // ACTIVATE SHOW / HIDE

    activatePowerSolution("meanFlowPower");

}


// ==========================================
//  POWER–ENERGY TABLE CALCULATION
//  STEP 3A
// ==========================================

function generatePowerEnergyTable(
    monthlyDischarge,
    designQ,
    netHead,
    efficiency,
    installedCapacityKW
) {

    // 1. SORT MONTHLY DISCHARGES

    const sortedFlows = [...monthlyDischarge]
        .sort((a, b) => b.discharge - a.discharge);

    // 2. CHECK DESIGN DISCHARGE RANGE

    const maxFlow = sortedFlows[0].discharge;
    const minFlow = sortedFlows[sortedFlows.length - 1].discharge;

    if (designQ > maxFlow || designQ < minFlow) {
        alert(
            "Design Discharge must be within the maximum and minimum monthly discharge."
        );
        return;
    }

    // 3. CALCULATE DESIGN DISCHARGE RANK

    let designRank = 1;
    let insertIndex = sortedFlows.findIndex(
        item => designQ >= item.discharge
    );

    if (insertIndex === -1) {
        insertIndex = sortedFlows.length;
    }

    if (designQ === sortedFlows[insertIndex]?.discharge) {

        designRank = insertIndex + 1;

    } else if (insertIndex === 0) {

        designRank = 1;

    } else {

        const upperFlow = sortedFlows[insertIndex - 1].discharge;
        const lowerFlow = sortedFlows[insertIndex].discharge;

        const fraction =
            (upperFlow - designQ) / (upperFlow - lowerFlow);

        designRank = insertIndex + fraction;
    }

    // 4. CREATE DESCENDING FLOW SERIES

    const flowSeries = sortedFlows.map((item, index) => ({
        discharge: item.discharge,
        rank: index + 1,
        isDesign: false
    }));

    flowSeries.splice(insertIndex, 0, {
        discharge: designQ,
        rank: designRank,
        isDesign: true
    });

    // 5. CALCULATE POWER AND ACTUAL POWER

    const installedCapacityMW = installedCapacityKW / 1000;

    const powerRows = flowSeries.map(item => {

        const percentage = (item.rank / 12) * 100;

        // Existing function returns power in kW
        const powerKW = calculateHydroPower(
            item.discharge,
            netHead,
            efficiency
        );

        const powerMW = powerKW / 1000;

        const actualPowerMW = Math.min(
            powerMW,
            installedCapacityMW
        );

        return {
            discharge: item.discharge,
            rank: item.rank,
            percentage: percentage,
            power: powerMW,
            actualPower: actualPowerMW,
            energy: 0,
            isDesign: item.isDesign,
            isCapped: powerMW >= installedCapacityMW
        };
    });

    // 6. CALCULATE ENERGY USING TRAPEZOIDAL METHOD

    let totalEnergy = 0;

    powerRows.forEach((row, index) => {

        let previousPercentage = 0;
        let previousActualPower = installedCapacityMW;

        if (index > 0) {
            previousPercentage = powerRows[index - 1].percentage;
            previousActualPower = powerRows[index - 1].actualPower;
        }

        const currentPercentage =
    Number(row.percentage.toFixed(2));

const previousRoundedPercentage =
    Number(previousPercentage.toFixed(2));

const timeDifference =
    currentPercentage - previousRoundedPercentage;

        const averagePower =
            (row.actualPower + previousActualPower) / 2;

        row.energy =
            (timeDifference / 100) *
            averagePower *
            ((365 * 24) / 1000);

        totalEnergy += row.energy;
    });

    // 7. DISPLAY TABLE

    const tableBody = document.getElementById(
        "powerEnergyTableBody"
    );

    const totalEnergyElement = document.getElementById(
        "totalEnergyTableValue"
    );

    if (!tableBody || !totalEnergyElement) return;

    tableBody.innerHTML = "";

    let monthIndex = 0;

    powerRows.forEach(row => {

        const tr = document.createElement("tr");

        if (row.isDesign) {
            tr.classList.add("design-discharge-row");
        }

        // Monthly columns remain in original input order.
        // The Design Discharge row has blank monthly cells.

        let monthName = "";
        let monthlyValue = "";

        if (!row.isDesign && monthIndex < monthlyDischarge.length) {

            monthName = monthlyDischarge[monthIndex].month;

            monthlyValue = Number(
                monthlyDischarge[monthIndex].discharge
            ).toFixed(2);

            monthIndex++;
        }

        tr.innerHTML = `
            <td>${monthName}</td>

            <td>${monthlyValue}</td>

            <td>${row.discharge.toFixed(2)}</td>

            <td>${row.isDesign ? "" : row.rank.toFixed(2)}</td>

            <td>${row.percentage.toFixed(2)}%</td>

            <td>${row.power.toFixed(2)}</td>

            <td class="${row.isCapped ? "actual-power-capped" : ""}">
                ${row.actualPower.toFixed(2)}
            </td>

            <td style="${row.isDesign ? 'color:#26364d; font-weight:500;' : ''}">
    ${row.energy.toFixed(2)}
</td>
        `;

        if (row.isDesign) {
            tr.cells[0].textContent = "DESIGN Q";
            tr.cells[1].textContent = "—";
        }

        tableBody.appendChild(tr);
    });

    // 8. DISPLAY TOTAL ENERGY

totalEnergyElement.textContent =
    totalEnergy.toFixed(2) + " GWh";


// 9. DISPLAY POWER CALCULATION

displayPowerCalculation(
    powerRows,
    netHead,
    efficiency
);


// 10. DISPLAY ENERGY CALCULATION

displayEnergyCalculation(
    powerRows,
    totalEnergy,
    installedCapacityMW
);


// 11. DISPLAY TOTAL, FIRM & SECONDARY ENERGY

const firmPowerMW =
    powerRows[powerRows.length - 1].actualPower;

displayTotalFirmSecondaryEnergy(
    totalEnergy,
    firmPowerMW
);

// 12. DRAW POWER DURATION CURVE

drawPowerDurationCurve(
    powerRows,
    installedCapacityMW
);
    
    return {
        rows: powerRows,
        installedCapacityMW: installedCapacityMW,
        totalEnergy: totalEnergy
    };

}


// ==========================================
// POWER DURATION CURVE - CANVAS GRAPH
// ==========================================

let lastPDCData = [];
let lastPDCInstalledCapacity = 0;
let lastPDCFirmPower = 0;

function drawPowerDurationCurve(powerRows, installedCapacityMW) {

    const canvas = document.getElementById("pdcChart");

    if (!canvas || !powerRows || powerRows.length === 0) return;

    // SAVE GRAPH DATA
    lastPDCData = powerRows;
    lastPDCInstalledCapacity = installedCapacityMW;
    lastPDCFirmPower = powerRows[powerRows.length - 1].actualPower;

    const ctx = canvas.getContext("2d");

    const rect = canvas.getBoundingClientRect();

    if (rect.width === 0 || rect.height === 0) return;

    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const width = rect.width;
    const height = rect.height;

    const left = 65;
    const right = 20;
    const top = 25;
    const bottom = 65;

    const graphWidth = width - left - right;
    const graphHeight = height - top - bottom;

    const maxPower = Math.max(
        installedCapacityMW,
        ...powerRows.map(row => row.power)
    );

    const yMax = Math.ceil(maxPower / 10) * 10 || 10;

    function getX(percentage) {
        return left + (percentage / 100) * graphWidth;
    }

    function getY(power) {
        return top + graphHeight - (power / yMax) * graphHeight;
    }

    // ==========================================
    // CLEAR GRAPH
    // ==========================================

    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);


    // ==========================================
    // GRID
    // ==========================================

    ctx.strokeStyle = "#e5edf7";
    ctx.lineWidth = 1;

    for (let i = 0; i <= 5; i++) {

        const y = top + (graphHeight / 5) * i;

        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(width - right, y);
        ctx.stroke();

        const value = yMax - (yMax / 5) * i;

        ctx.fillStyle = "#52647e";
        ctx.font = "11px Arial";
        ctx.textAlign = "right";

        ctx.fillText(value.toFixed(0), left - 9, y + 4);
    }


    // ==========================================
    // X-AXIS LABELS
    // ==========================================

    for (let i = 0; i <= 10; i++) {

        const percentage = i * 10;
        const x = getX(percentage);

        ctx.fillStyle = "#52647e";
        ctx.font = "11px Arial";
        ctx.textAlign = "center";

        ctx.fillText(percentage, x, height - bottom + 20);
    }


    // ==========================================
    // AXES
    // ==========================================

    ctx.strokeStyle = "#26364d";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left, height - bottom);
    ctx.lineTo(width - right, height - bottom);
    ctx.stroke();


    // ==========================================
    // Y-AXIS TITLE
    // ==========================================

    ctx.save();

    ctx.translate(17, top + graphHeight / 2);
    ctx.rotate(-Math.PI / 2);

    ctx.fillStyle = "#0b1f4d";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";

    ctx.fillText("Power (MW)", 0, 0);

    ctx.restore();


    // ==========================================
    // X-AXIS TITLE
    // ==========================================

    ctx.fillStyle = "#0b1f4d";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "Percentage of Time Exceeded (%)",
        left + graphWidth / 2,
        height - 12
    );


    // ==========================================
    // PRIMARY AND SECONDARY ENERGY AREAS
    // ==========================================

    const xStart = getX(0);
    const xEnd = getX(100);

    const yZero = getY(0);
    const yFirm = getY(lastPDCFirmPower);


    // PRIMARY (FIRM) ENERGY AREA
    // Area below firm power

    ctx.beginPath();

    ctx.moveTo(xStart, yFirm);
    ctx.lineTo(xEnd, yFirm);
    ctx.lineTo(xEnd, yZero);
    ctx.lineTo(xStart, yZero);

    ctx.closePath();

    ctx.fillStyle = "rgba(115, 160, 210, 0.35)";
    ctx.fill();


    // SECONDARY ENERGY AREA
    // Area between actual power and firm power

    ctx.beginPath();

    // Start at installed capacity at 0% time
    ctx.moveTo(xStart, getY(installedCapacityMW));

    // Follow actual power curve
    powerRows.forEach(row => {

        ctx.lineTo(
            getX(row.percentage),
            getY(row.actualPower)
        );

    });

    // Return along firm power line
    ctx.lineTo(xEnd, yFirm);
    ctx.lineTo(xStart, yFirm);

    ctx.closePath();

    ctx.fillStyle = "rgba(111, 190, 150, 0.35)";
    ctx.fill();


    


    // ==========================================
    // INSTALLED CAPACITY LINE
    // ==========================================

    ctx.save();

    ctx.strokeStyle = "#e53935";
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);

    ctx.beginPath();
    ctx.moveTo(left, getY(installedCapacityMW));
    ctx.lineTo(width - right, getY(installedCapacityMW));
    ctx.stroke();

    ctx.restore();


    // ==========================================
    // FIRM POWER LINE
    // ==========================================

    ctx.save();

    ctx.strokeStyle = "#2878c8";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);

    ctx.beginPath();
    ctx.moveTo(left, yFirm);
    ctx.lineTo(width - right, yFirm);
    ctx.stroke();

    ctx.restore();


    // ==========================================
    // POWER CURVE
    // ==========================================

    ctx.beginPath();

    ctx.strokeStyle = "#0871cf";
    ctx.lineWidth = 2.5;

    powerRows.forEach((row, index) => {

        const x = getX(row.percentage);
        const y = getY(row.power);

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }

    });

    ctx.stroke();


    // ==========================================
    // ACTUAL POWER CURVE
    // ==========================================

    ctx.beginPath();

    ctx.strokeStyle = "#202936";
    ctx.lineWidth = 2.5;

    powerRows.forEach((row, index) => {

        const x = getX(row.percentage);
        const y = getY(row.actualPower);

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }

    });

    ctx.stroke();


    // ==========================================
    // POWER DATA POINTS
    // ==========================================

    // ==========================================
// POWER DATA POINTS
// ==========================================

powerRows.forEach(row => {

    const x = getX(row.percentage);
    const y = getY(row.power);

    ctx.beginPath();

    ctx.arc(
        x,
        y,
        row.isDesign ? 6 : 3,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = row.isDesign ? "#e53935" : "#0871cf";
    ctx.fill();

    if (row.isDesign) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();
    }

});


    // ==========================================
    // ACTUAL POWER DATA POINTS
    // ==========================================

    powerRows.forEach(row => {

        const x = getX(row.percentage);
        const y = getY(row.actualPower);

        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);

        ctx.fillStyle = "#202936";
        ctx.fill();

    });


    // ==========================================
// INSTALLED CAPACITY AND FIRM POWER LABELS
// ==========================================

ctx.save();

ctx.font = "bold 11px Arial";
ctx.textAlign = "right";

// Installed Capacity
ctx.fillStyle = "#e53935";
ctx.fillText(
    `Installed Capacity: ${installedCapacityMW.toFixed(3)} MW`,
    xEnd - 5,
    getY(installedCapacityMW) + 14
);

// Firm Power
ctx.fillStyle = "#2878c8";
ctx.fillText(
    `Firm Power: ${lastPDCFirmPower.toFixed(3)} MW`,
    xEnd - 5,
    getY(lastPDCFirmPower) - 8
);

ctx.restore();


    // ==========================================
    // UPDATE CAPACITY AND ENERGY INFORMATION
    // ==========================================

    const totalEnergy = powerRows.reduce(
        (sum, row) => sum + row.energy,
        0
    );

    const firmEnergy =
        (lastPDCFirmPower * 365 * 24) / 1000;

    const secondaryEnergy = totalEnergy - firmEnergy;

    document.getElementById("pdcInstalledCapacity").textContent =
        installedCapacityMW.toFixed(2) + " MW";

    document.getElementById("pdcFirmPower").textContent =
        lastPDCFirmPower.toFixed(2) + " MW";

    document.getElementById("pdcFirmEnergy").textContent =
        firmEnergy.toFixed(2) + " GWh";

    document.getElementById("pdcSecondaryEnergy").textContent =
        secondaryEnergy.toFixed(2) + " GWh";


    // ==========================================
    // INITIALIZE PDC TOOLTIP
    // ==========================================

    setupPDCHover();

}


// ==========================================
// PDC HOVER / TOUCH TOOLTIP
// ==========================================

function setupPDCHover() {

    const canvas = document.getElementById("pdcChart");
    const tooltip = document.getElementById("pdcTooltip");

    if (!canvas || !tooltip) return;

    if (canvas.dataset.hoverReady === "true") return;
    canvas.dataset.hoverReady = "true";

    function showPDCPoint(event) {

        if (!lastPDCData.length) return;

        const rect = canvas.getBoundingClientRect();

        const left = 65;
        const right = 20;

        const graphWidth = rect.width - left - right;

        const mouseX = event.clientX - rect.left;

        if (mouseX < left || mouseX > rect.width - right) return;

        const percentage =
            ((mouseX - left) / graphWidth) * 100;

        const nearestRow = lastPDCData.reduce((a, b) =>
            Math.abs(b.percentage - percentage) <
            Math.abs(a.percentage - percentage) ? b : a
        );

        tooltip.innerHTML = `
    <strong>${nearestRow.percentage.toFixed(2)}% Time Exceeded</strong>

    <div>Discharge: ${nearestRow.discharge.toFixed(2)} m³/s</div>

    <div>Power: ${nearestRow.power.toFixed(3)} MW</div>

    <div>Actual Power: ${nearestRow.actualPower.toFixed(3)} MW</div>

    ${nearestRow.isDesign ? `
        <div style="color:#e53935; font-weight:bold; margin-top:5px;">
            ★ DESIGN DISCHARGE
        </div>
        <div style="color:#e53935; font-weight:bold;">
            Qd = ${nearestRow.discharge.toFixed(2)} m³/s
        </div>
    ` : ""}
`;

        const container = document.getElementById("pdcGraphContainer");

const containerRect = container.getBoundingClientRect();

const x = event.clientX - containerRect.left;
const y = event.clientY - containerRect.top;

tooltip.style.display = "block";

// Get actual tooltip dimensions
const tooltipWidth = tooltip.offsetWidth;
const tooltipHeight = tooltip.offsetHeight;

// Horizontal positioning
let tooltipX = x + 14;

if (tooltipX + tooltipWidth > container.clientWidth - 5) {
    tooltipX = x - tooltipWidth - 14;
}

// Vertical positioning
let tooltipY = y + 14;

if (tooltipY + tooltipHeight > container.clientHeight - 5) {
    tooltipY = y - tooltipHeight - 14;
}

// Keep tooltip inside graph container
tooltipX = Math.max(
    5,
    Math.min(tooltipX, container.clientWidth - tooltipWidth - 5)
);

tooltipY = Math.max(
    5,
    Math.min(tooltipY, container.clientHeight - tooltipHeight - 5)
);

tooltip.style.left = tooltipX + "px";
tooltip.style.top = tooltipY + "px";

    }

    canvas.addEventListener("pointermove", showPDCPoint);
    canvas.addEventListener("pointerdown", showPDCPoint);

    canvas.addEventListener("pointerleave", function() {
        tooltip.style.display = "none";
    });
}



// ==========================================
// CALCULATION OF POWER
// SHOW / HIDE SOLUTION
// ==========================================

function displayPowerCalculation(rows, netHead, efficiency) {

    const container = document.getElementById(
        "powerCalculationSolutionResult"
    );

    if (!container) return;

    let calculations = "";

    rows.forEach((row, index) => {

        const n = index + 1;

        calculations += `
            <p>
                <strong>P${n}</strong> =
                (9.81 × ${row.discharge.toFixed(2)}
                × ${netHead.toFixed(2)}
                × ${efficiency.toFixed(4)}) / 1000
                = <strong>${row.power.toFixed(2)} MW</strong>
            </p>
        `;

    });

    container.innerHTML = `
        <div class="power-solution">

            <h3>Calculation of Power</h3>

            <button type="button"
                class="power-solution-toggle"
                id="togglePowerCalculation">

                Show Solution ▼

            </button>

            <div class="power-solution-content"
                id="powerCalculationContent"
                hidden>

                <p><strong>Formula:</strong></p>

                <p>
                    P = (9.81 × Q × H × ηo) / 1000 MW
                </p>

                <p>
                    Where Q = Discharge,
                    H = Net Head and
                    ηo = Overall Efficiency
                </p>

                <hr>

                ${calculations}

                <hr>

<div class="power-calculation-note">

    <strong>Note:</strong>

    If the calculated Power is greater than the
    Installed Capacity, Actual Power is taken equal
    to the Installed Capacity.

    If calculated Power is less than Installed
    Capacity, Actual Power remains equal to
    calculated Power.

    <p>
        <strong>Therefore:</strong>
        P(actual) = min(P, Installed Capacity)
    </p>

</div>

            </div>

        </div>
    `;

    const button = document.getElementById(
        "togglePowerCalculation"
    );

    const content = document.getElementById(
        "powerCalculationContent"
    );

    button.addEventListener("click", function () {

        content.hidden = !content.hidden;

        button.textContent = content.hidden
            ? "Show Solution ▼"
            : "Hide Solution ▲";

    });

}


// ==========================================
// CALCULATION OF ENERGY
// SHOW / HIDE SOLUTION
// ==========================================

function displayEnergyCalculation(rows, totalEnergy, installedCapacityMW) {

    const container = document.getElementById(
        "energyCalculationSolutionResult"
    );

    if (!container) return;

    let calculations = "";

    rows.forEach((row, index) => {

        const n = index + 1;

        // First row starts from installed capacity
        const previousPercentage =
    index === 0
        ? 0
        : Number(rows[index - 1].percentage.toFixed(2));

const currentPercentage =
    Number(row.percentage.toFixed(2));


        const previousActualPower =
            index === 0
                ? installedCapacityMW
                : rows[index - 1].actualPower;

        calculations += `
            <p>
                <strong>E${n}</strong> =
                (${currentPercentage.toFixed(2)} -
                ${previousPercentage.toFixed(2)}) / 100
                ×
                (${row.actualPower.toFixed(2)} +
                ${previousActualPower.toFixed(2)}) / 2
                × (365 × 24) / 1000
                = <strong>${row.energy.toFixed(2)} GWh</strong>
            </p>
        `;

    });

    container.innerHTML = `
        <div class="power-solution">

            <h3>Calculation of Energy</h3>

            <button type="button"
                class="power-solution-toggle"
                id="toggleEnergyCalculation">

                Show Solution ▼

            </button>

            <div class="power-solution-content"
                id="energyCalculationContent"
                hidden>

                <p><strong>Formula:</strong></p>

                <p>
                    Eₙ = [(Tₙ - Tₙ₋₁) / 100]
                    × [(Pₙ(actual) + Pₙ₋₁(actual)) / 2]
                    × [(365 × 24) / 1000]
                </p>

                <hr>

                ${calculations}

                <hr>

                <p>
                    <strong>Total Energy = ${totalEnergy.toFixed(2)} GWh</strong>
                </p>

            </div>

        </div>
    `;

    const button = document.getElementById(
        "toggleEnergyCalculation"
    );

    const content = document.getElementById(
        "energyCalculationContent"
    );

    button.addEventListener("click", function () {

        content.hidden = !content.hidden;

        button.textContent = content.hidden
            ? "Show Solution ▼"
            : "Hide Solution ▲";

    });

}


// ==========================================
// TOTAL, FIRM & SECONDARY ENERGY
// ==========================================

function displayTotalFirmSecondaryEnergy(totalEnergy, firmPowerMW) {

    // FIRM ENERGY
    const firmEnergy = (firmPowerMW * 365 * 24) / 1000;

    // SECONDARY ENERGY
    const secondaryEnergy = totalEnergy - firmEnergy;


    // ======================================
    // 1. TOTAL ENERGY
    // ======================================

    document.getElementById("totalEnergySummaryResult").innerHTML = `
        <div class="energy-result-value">
            ${totalEnergy.toFixed(2)}
            <span class="energy-result-unit">GWh</span>
        </div>

        <div class="energy-solution">

            <button type="button"
                class="energy-solution-toggle"
                id="toggleTotalEnergy">
                Show Solution ▼
            </button>

            <div class="energy-solution-content"
                id="totalEnergySolution"
                hidden>

                <p><strong>Total Energy</strong> = Sum of all energy values</p>

                <div class="energy-solution-formula">
                    Total Energy = ${totalEnergy.toFixed(2)} GWh
                </div>

            </div>
        </div>
    `;


    // ======================================
    // 2. FIRM (PRIMARY) ENERGY
    // ======================================

    document.getElementById("firmEnergySummaryResult").innerHTML = `
        <div class="energy-result-value">
            ${firmEnergy.toFixed(2)}
            <span class="energy-result-unit">GWh</span>
        </div>

        <div class="energy-solution">

            <button type="button"
                class="energy-solution-toggle"
                id="toggleFirmEnergy">
                Show Solution ▼
            </button>

            <div class="energy-solution-content"
                id="firmEnergySolution"
                hidden>

                <p><strong>Given:</strong></p>

                <p>
                    Firm Power = ${firmPowerMW.toFixed(2)} MW
                </p>

                <p><strong>Formula:</strong></p>

                <p>
                    Firm Energy = Firm Power × 365 × 24 / 1000
                </p>

                <p><strong>Substitution:</strong></p>

                <p>
                    = ${firmPowerMW.toFixed(2)} × 365 × 24 / 1000
                </p>

                <div class="energy-solution-formula">
                    Firm Energy = ${firmEnergy.toFixed(2)} GWh
                </div>

            </div>
        </div>
    `;


    // ======================================
    // 3. SECONDARY ENERGY
    // ======================================

    document.getElementById("secondaryEnergySummaryResult").innerHTML = `
        <div class="energy-result-value">
            ${secondaryEnergy.toFixed(2)}
            <span class="energy-result-unit">GWh</span>
        </div>

        <div class="energy-solution">

            <button type="button"
                class="energy-solution-toggle"
                id="toggleSecondaryEnergy">
                Show Solution ▼
            </button>

            <div class="energy-solution-content"
                id="secondaryEnergySolution"
                hidden>

                <p><strong>Formula:</strong></p>

                <p>
                    Secondary Energy = Total Energy − Firm Energy
                </p>

                <p><strong>Substitution:</strong></p>

                <p>
                    = ${totalEnergy.toFixed(2)} − ${firmEnergy.toFixed(2)}
                </p>

                <div class="energy-solution-formula">
                    Secondary Energy = ${secondaryEnergy.toFixed(2)} GWh
                </div>

            </div>
        </div>
    `;


    // ======================================
    // 4. SHOW / HIDE SOLUTIONS
    // ======================================

    const solutionButtons = [
        ["toggleTotalEnergy", "totalEnergySolution"],
        ["toggleFirmEnergy", "firmEnergySolution"],
        ["toggleSecondaryEnergy", "secondaryEnergySolution"]
    ];

    solutionButtons.forEach(([buttonId, contentId]) => {

        const button = document.getElementById(buttonId);
        const content = document.getElementById(contentId);

        if (!button || !content) return;

        button.addEventListener("click", function () {

            content.hidden = !content.hidden;

            button.textContent = content.hidden
                ? "Show Solution ▼"
                : "Hide Solution ▲";

        });

    });

}


// ==========================================
// 8. CALCULATE POWER & ENERGY BUTTON
// ==========================================

const calculateInstalledCapacityButton =
    document.getElementById("calculateInstalledCapacity");

calculateInstalledCapacityButton.addEventListener("click", function () {

    // 1. VALIDATE INPUTS

    const inputs = collectPowerEnergyInputs();

    if (!inputs) return;


    // 2. CALCULATE MAIN RESULTS

    const results = calculateMainPowerResults(inputs);

    if (!results) return;


    // 3. SHOW RESULTS CONTAINER

    document.getElementById("powerEnergyResults").hidden = false;


    // 4. DISPLAY INSTALLED CAPACITY

    displayInstalledCapacity(inputs, results);


    // 5. DISPLAY MEAN FLOW POWER

    displayMeanFlowPower(inputs, results);


    // 6. GENERATE POWER–ENERGY TABLE

    generatePowerEnergyTable(
        results.monthlyDischarge,
        inputs.designQ,
        inputs.netHead,
        inputs.overallEfficiency,
        results.installedCapacity
    );

});


