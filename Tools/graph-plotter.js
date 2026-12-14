// =====================================
// ENGINEERING SUTRA - GRAPH PLOTTER
// EQUATION AND ENGINEERING DATA
// =====================================


// =====================================
// 1. SELECT HTML ELEMENTS
// =====================================

const equationInput = document.getElementById("equation");
const equationList = document.getElementById("equationList");

const addEquationButton = document.getElementById("addEquation");
const plotButton = document.getElementById("plotGraph");
const resetButton = document.getElementById("resetGraph");

const graph = document.getElementById("graph");

const xMinInput = document.getElementById("xMin");
const xMaxInput = document.getElementById("xMax");
const yMinInput = document.getElementById("yMin");
const yMaxInput = document.getElementById("yMax");

const xLabelInput = document.getElementById("xLabel");
const yLabelInput = document.getElementById("yLabel");


// =====================================
// 2. EQUATION PLOTTER
// =====================================

let equations = [
    "y = x^2",
    "y = 2*x + 3"
];


// Display equation list
function displayEquations() {

    equationList.replaceChildren();

    equations.forEach((equation, index) => {

        const item = document.createElement("div");
        item.className = "equation-item";

        const color = document.createElement("span");

        color.className = "equation-color " +
            (index % 2 === 0 ? "blue" : "orange");

        const text = document.createElement("span");
        text.textContent = equation;

        const removeButton = document.createElement("button");

        removeButton.type = "button";
        removeButton.textContent = "×";
        removeButton.setAttribute("aria-label", "Remove equation");

        removeButton.addEventListener("click", () => {

            equations.splice(index, 1);

            displayEquations();
            plotEquations();

        });

        item.append(color, text, removeButton);

        equationList.appendChild(item);

    });

}


// Add equation
function addEquation() {

    let equation = equationInput.value.trim();

    if (equation === "") {
        alert("Please enter an equation.");
        return;
    }

    equation = equation
        .replace(/²/g, "^2")
        .replace(/³/g, "^3");

    const expression = equation.replace(/\s+/g, "");

    if (!/^[a-zA-Z0-9_+\-*/^().,=\s]+$/.test(equation)) {

        alert("Please enter a valid mathematical expression.");
        return;

    }

    if (
        expression.includes("=") &&
        !/^y=/.test(expression)
    ) {

        alert("Use the format y = expression.");
        return;

    }

    const mathExpression = expression.startsWith("y=")
        ? expression.slice(2)
        : expression;

    try {

        math.parse(mathExpression);

    } catch (error) {

        alert("Invalid mathematical equation.");
        return;

    }

    equations.push(equation);

    equationInput.value = "";

    displayEquations();
    plotEquations();

}


// Calculate equation values
function calculateEquation(equation, xValues) {

    const expression = equation
        .replace(/\s+/g, "")
        .replace(/^y=/, "");

    const compiledExpression = math.compile(expression);

    return xValues.map(x => {

        try {

            const result = compiledExpression.evaluate({ x });

            return typeof result === "number" &&
                Number.isFinite(result)
                ? result
                : null;

        } catch (error) {

            return null;

        }

    });

}


// Get axis ranges
function getAxisRanges() {

    const xMin = Number(xMinInput.value);
    const xMax = Number(xMaxInput.value);
    const yMin = Number(yMinInput.value);
    const yMax = Number(yMaxInput.value);

    if (
        ![xMin, xMax, yMin, yMax].every(Number.isFinite) ||
        xMin >= xMax ||
        yMin >= yMax
    ) {

        alert("Please enter valid axis ranges.");
        return null;

    }

    return { xMin, xMax, yMin, yMax };

}


// Plot equations
function plotEquations() {

    if (equations.length === 0) {

        Plotly.purge(graph);
        updateGraphInfo("Not plotted", 0, 0);
        return;

    }

    const ranges = getAxisRanges();

    if (!ranges) return;

    const { xMin, xMax, yMin, yMax } = ranges;

    const numberOfPoints = 401;
    const xValues = [];

    for (let i = 0; i < numberOfPoints; i++) {

        const x = xMin +
            (i / (numberOfPoints - 1)) * (xMax - xMin);

        xValues.push(x);

    }

    const graphData = [];

    equations.forEach((equation) => {

        try {

            const yValues = calculateEquation(equation, xValues);

            graphData.push({

                x: xValues,
                y: yValues,

                type: "scatter",
                mode: "lines",

                name: equation,
                connectgaps: false,

                line: {
                    width: 2.5
                }

            });

        } catch (error) {

            alert("Could not plot: " + equation);

        }

    });

    const layout = {

        autosize: true,

        margin: {
            l: 65,
            r: 25,
            t: 35,
            b: 65
        },

        paper_bgcolor: "#ffffff",
        plot_bgcolor: "#ffffff",

        xaxis: {

            title: {
                text: xLabelInput.value.trim() || "X-axis"
            },

            range: [xMin, xMax],
            zeroline: true,
            showline: true,
            linecolor: "#333333",
            gridcolor: "#e5edf5"

        },

        yaxis: {

            title: {
                text: yLabelInput.value.trim() || "Y-axis"
            },

            range: [yMin, yMax],
            zeroline: true,
            showline: true,
            linecolor: "#333333",
            gridcolor: "#e5edf5"

        },

        legend: {
            orientation: "h",
            y: 1.12
        },

        hovermode: "closest"

    };

    Plotly.react(graph, graphData, layout, {

        responsive: true,
        scrollZoom: true,
        displaylogo: false

    });

    updateGraphInfo(
        "Equation Graph",
        numberOfPoints,
        graphData.length
    );

}


// Reset equation graph
function resetGraph() {

    equations = [];
    equationInput.value = "";

    xMinInput.value = -10;
    xMaxInput.value = 10;
    yMinInput.value = -10;
    yMaxInput.value = 10;

    xLabelInput.value = "";
    yLabelInput.value = "";

    displayEquations();

    Plotly.purge(graph);

    graph.innerHTML = `
        <div class="graph-placeholder">
            <div class="graph-icon">⌁</div>
            <h3>Your graph will appear here</h3>
            <p>Enter an equation and click Plot Graph.</p>
        </div>
    `;

    updateGraphInfo("Not plotted", 0, 0);

}


// Equation button events
addEquationButton.addEventListener("click", addEquation);

plotButton.addEventListener("click", plotEquations);

resetButton.addEventListener("click", resetGraph);


equationInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        addEquation();
    }

});


// Example equations
document.querySelectorAll(".examples button").forEach(button => {

    button.addEventListener("click", () => {

        equationInput.value = button.textContent
            .replace("y = ", "")
            .replace(/²/g, "^2");

        equationInput.focus();

    });

});


// =====================================
// 3. SWITCH PLOTTING MODES
// =====================================

const equationTab = document.getElementById("equationTab");
const dataTab = document.getElementById("dataTab");

const equationSection = document.getElementById("equationSection");
const dataSection = document.getElementById("dataSection");

const graphTypeSection = document.getElementById("graphTypeSection");

const equationActions = document.getElementById("equationActions");

// New Data Plot Actions container
const dataActions = document.getElementById("dataActions");


// Show Equation mode
function showEquationMode() {

    equationSection.style.display = "block";
    dataSection.style.display = "none";

    graphTypeSection.style.display = "none";

    equationActions.style.display = "block";
    dataActions.style.display = "none";

    equationTab.classList.add("active");
    dataTab.classList.remove("active");

    xLabelInput.value = xLabelInput.value || "";
    yLabelInput.value = yLabelInput.value || "";

}


// Show Data Plot mode
function showDataMode() {

    equationSection.style.display = "none";
    dataSection.style.display = "block";

    graphTypeSection.style.display = "block";

    equationActions.style.display = "none";
    dataActions.style.display = "block";

    dataTab.classList.add("active");
    equationTab.classList.remove("active");

    if (!xLabelInput.value.trim()) {
        xLabelInput.value = "";
    }

    if (!yLabelInput.value.trim()) {
        yLabelInput.value = "";
    }

}


// Tab events
equationTab.addEventListener("click", showEquationMode);
dataTab.addEventListener("click", showDataMode);


// =====================================
// 4. ENGINEERING DATA PLOTTER
// =====================================

const dataTableBody = document.getElementById("dataTableBody");
const addDataRowButton = document.getElementById("addDataRow");

const dataEquationInput = document.getElementById("dataEquation");
const plotDataButton = document.getElementById("plotData");

const graphTypeInput = document.getElementById("graphType");
const dataNameInput = document.getElementById("dataName");


// Add a new data row
function addDataRow() {

    const row = document.createElement("tr");

    const xCell = document.createElement("td");
    const xInput = document.createElement("input");

    xInput.type = "number";
    xInput.placeholder = "X";

    xCell.appendChild(xInput);

    const yCell = document.createElement("td");
    const yInput = document.createElement("input");

    yInput.type = "number";
    yInput.placeholder = "Y";

    yCell.appendChild(yInput);

    const actionCell = document.createElement("td");
    const removeButton = document.createElement("button");

    removeButton.type = "button";
    removeButton.textContent = "×";
    removeButton.setAttribute("aria-label", "Remove data row");

    actionCell.appendChild(removeButton);

    row.append(xCell, yCell, actionCell);

    dataTableBody.appendChild(row);

}


// Add row button
addDataRowButton.addEventListener("click", addDataRow);


// Delete both initial and newly added rows
dataTableBody.addEventListener("click", event => {

    if (event.target.tagName === "BUTTON") {

        event.target.closest("tr").remove();

    }

});


// =====================================
// 5. AUTOMATIC Y-VALUE CALCULATION
// =====================================

// Calculate Y using the entered equation
function calculateY(x) {

    const equation = dataEquationInput.value
        .replace(/\s+/g, "")
        .replace(/^y=/, "");

    try {

        const compiled = math.compile(equation);

        const result = compiled.evaluate({ x });

        return typeof result === "number" &&
            Number.isFinite(result)
            ? result
            : "";

    } catch (error) {

        return "";

    }

}


// Update Y values using X values
function updateYValues() {

    const rows = dataTableBody.querySelectorAll("tr");

    rows.forEach(row => {

        const inputs = row.querySelectorAll("input");

        const xInput = inputs[0];
        const yInput = inputs[1];

        if (xInput.value.trim() === "") {

            yInput.value = "";
            return;

        }

        const x = Number(xInput.value);

        yInput.value = calculateY(x);

    });

}


// Recalculate when X values change
dataTableBody.addEventListener("input", event => {

    if (
        event.target.type === "number" &&
        event.target === event.target.closest("tr")
            ?.querySelectorAll("input")[0]
    ) {

        updateYValues();

    }

});


// Recalculate when equation changes
dataEquationInput.addEventListener("input", updateYValues);


// Initial calculation
updateYValues();


// =====================================
// 6. PLOT ENGINEERING DATA
// =====================================

function plotTableData() {

    const rows = dataTableBody.querySelectorAll("tr");

    const xValues = [];
    const yValues = [];

    // Read table values
    rows.forEach(row => {

        const inputs = row.querySelectorAll("input");

        const x = Number(inputs[0].value);
        const y = Number(inputs[1].value);

        if (
            inputs[0].value.trim() !== "" &&
            inputs[1].value.trim() !== "" &&
            Number.isFinite(x) &&
            Number.isFinite(y)
        ) {

            xValues.push(x);
            yValues.push(y);

        }

    });


    if (xValues.length < 2) {

        alert("Please enter at least two valid X-Y data points.");
        return;

    }


    // Get graph type
    const selectedType = graphTypeInput.value;

    // Get series name
    const seriesName = dataNameInput.value.trim() || "Engineering Data";


    // Prepare graph trace
    const trace = {

        x: xValues,
        y: yValues,
        name: seriesName

    };


    if (selectedType === "line") {

        trace.type = "scatter";
        trace.mode = "lines+markers";

    }

    else if (selectedType === "scatter") {

        trace.type = "scatter";
        trace.mode = "markers";

    }

    else if (selectedType === "bar") {

        trace.type = "bar";

    }

    else if (selectedType === "area") {

        trace.type = "scatter";
        trace.mode = "lines";
        trace.fill = "tozeroy";

    }


    const data = [trace];


    // Get axis labels
    const xAxisLabel = xLabelInput.value.trim() || "X-axis";
    const yAxisLabel = yLabelInput.value.trim() || "Y-axis";


    // Get axis ranges
    const ranges = getAxisRanges();

    if (!ranges) return;


    // Graph layout
    const layout = {

        autosize: true,

        title: {
            text: seriesName
        },

        xaxis: {

            title: {
                text: xAxisLabel
            },

            range: [ranges.xMin, ranges.xMax],
            zeroline: true,
            gridcolor: "#e5edf5"

        },

        yaxis: {

            title: {
                text: yAxisLabel
            },

            range: [ranges.yMin, ranges.yMax],
            zeroline: true,
            gridcolor: "#e5edf5"

        },

        paper_bgcolor: "#ffffff",
        plot_bgcolor: "#ffffff",

        margin: {
            l: 75,
            r: 30,
            t: 65,
            b: 75
        },

        hovermode: "closest"

    };


    // Display graph
    Plotly.react(graph, data, layout, {

        responsive: true,
        scrollZoom: true,
        displaylogo: false

    });


    updateGraphInfo(
        selectedType,
        xValues.length,
        data.length
    );

}


// Plot Data button
plotDataButton.addEventListener("click", plotTableData);


// =====================================
// 7. GRAPH INFORMATION CARDS
// =====================================

function updateGraphInfo(plotType, pointCount, seriesCount) {

    const infoCards = document.querySelectorAll(
        ".graph-info .info-card strong"
    );

    if (infoCards.length >= 3) {

        infoCards[0].textContent = plotType;
        infoCards[1].textContent = pointCount;
        infoCards[2].textContent = seriesCount;

    }

}


// =====================================
// 8. RESET ZOOM AND DOWNLOAD PNG
// =====================================

const resetZoomButton = document.getElementById("resetZoom");
const downloadPNGButton = document.getElementById("downloadPNG");

if (resetZoomButton) {

    resetZoomButton.addEventListener("click", () => {

        Plotly.relayout(graph, {
            "xaxis.autorange": true,
            "yaxis.autorange": true
        });

    });

}

if (downloadPNGButton) {

    downloadPNGButton.addEventListener("click", () => {

        Plotly.downloadImage(graph, {
            format: "png",
            filename: "engineering-sutra-graph",
            width: 1200,
            height: 800,
            scale: 2
        });

    });

}


// =====================================
// 9. INITIAL DISPLAY
// =====================================

displayEquations();
showEquationMode();
plotEquations();