/* =========================================
   CPM CALCULATOR
   COMPLETE ACTIVITY INPUT AND CALCULATION
========================================= */


/* =========================================
   DOM ELEMENTS
========================================= */

const activityTableBody = document.getElementById("activityTableBody");
const addActivityBtn = document.getElementById("addActivityBtn");
const calculateCPMBtn = document.getElementById("calculateCPMBtn");
const cpmResults = document.getElementById("cpmResults");

let activityCount = 0;
let activityData = [];


/* =========================================
   GENERATE ACTIVITY NAME
========================================= */

function getActivityName(index) {

    let name = "";
    index++;

    while (index > 0) {
        index--;

        name = String.fromCharCode(65 + (index % 26)) + name;

        index = Math.floor(index / 26);
    }

    return name;
}


/* =========================================
   ADD ACTIVITY ROW
========================================= */

function addActivityRow() {

    const activityName = getActivityName(activityCount);

    const row = document.createElement("tr");

    row.innerHTML = `
        <td>
            <strong>${activityName}</strong>
        </td>

        <td>
            <input
                type="number"
                class="activity-duration"
                min="0"
                step="any"
                placeholder="Duration"
            >
        </td>

        <td>
            <input
                type="text"
                class="activity-predecessor"
                placeholder="e.g. A, B"
            >
        </td>

        <td>
            <button
                type="button"
                class="delete-activity-btn"
            >
                Delete
            </button>
        </td>
    `;

    activityTableBody.appendChild(row);

    activityCount++;
}


/* =========================================
   DELETE ACTIVITY
========================================= */

activityTableBody.addEventListener("click", function(event) {

    if (event.target.classList.contains("delete-activity-btn")) {

        const rows = activityTableBody.querySelectorAll("tr");

        if (rows.length <= 1) {
            alert("At least one activity is required.");
            return;
        }

        event.target.closest("tr").remove();
    }

});


/* =========================================
   ADD ACTIVITY BUTTON
========================================= */

addActivityBtn.addEventListener("click", function() {
    addActivityRow();
});


/* =========================================
   INITIAL ACTIVITY ROW
========================================= */

addActivityRow();


/* =========================================
   COLLECT AND VALIDATE ACTIVITY DATA
========================================= */

function collectActivityData() {

    const rows = activityTableBody.querySelectorAll("tr");

    const activities = [];
    const activityNames = new Set();

    for (const row of rows) {

        const name = row.cells[0].textContent.trim();

        const durationInput =
            row.querySelector(".activity-duration");

        const predecessorInput =
            row.querySelector(".activity-predecessor");

        const durationText = durationInput.value.trim();
        const predecessorText = predecessorInput.value.trim();

        if (durationText === "") {
            alert(`Please enter the duration of activity ${name}.`);
            durationInput.focus();
            return null;
        }

        const duration = Number(durationText);

        if (!Number.isFinite(duration) || duration < 0) {
            alert(`Invalid duration for activity ${name}.`);
            durationInput.focus();
            return null;
        }

        if (activityNames.has(name)) {
            alert(`Duplicate activity name: ${name}.`);
            return null;
        }

        activityNames.add(name);

        const predecessors = predecessorText
            ? predecessorText.split(",").map(p => p.trim().toUpperCase())
            : [];

        if (predecessors.some(p => p === "")) {
            alert(`Invalid predecessor entry for activity ${name}.`);
            predecessorInput.focus();
            return null;
        }

        if (new Set(predecessors).size !== predecessors.length) {
            alert(`Duplicate predecessor entered for activity ${name}.`);
            predecessorInput.focus();
            return null;
        }

        if (predecessors.includes(name)) {
            alert(`Activity ${name} cannot be its own predecessor.`);
            predecessorInput.focus();
            return null;
        }

        activities.push({
            name,
            duration,
            predecessors
        });
    }

    // Validate predecessor names

    for (const activity of activities) {

        for (const predecessor of activity.predecessors) {

            if (!activityNames.has(predecessor)) {
                alert(
                    `Activity ${activity.name} has an unknown predecessor: ${predecessor}.`
                );
                return null;
            }

        }

    }

    // Check circular dependencies

    const completed = new Set();

    while (completed.size < activities.length) {

        const readyActivity = activities.find(activity =>
            !completed.has(activity.name) &&
            activity.predecessors.every(p => completed.has(p))
        );

        if (!readyActivity) {
            alert("Circular dependency detected. Check predecessor relationships.");
            return null;
        }

        completed.add(readyActivity.name);
    }

    activityData = activities;

    return activities;
}


/* =========================================
   CPM CALCULATION ENGINE
========================================= */

function calculateCPM(activities) {

    const activityMap = new Map();

    activities.forEach(activity => {
        activityMap.set(activity.name, {
            ...activity,
            successors: [],
            ES: 0,
            EF: 0,
            LS: 0,
            LF: 0,
            TF: 0,
            FF: 0,
            IndF: 0,
            IntF: 0
        });
    });

    // Build successor relationships

    activities.forEach(activity => {

        activity.predecessors.forEach(predecessor => {

            activityMap.get(predecessor)
                .successors.push(activity.name);

        });

    });


    /* =====================================
       TOPOLOGICAL ORDER
    ===================================== */

    const remaining = [...activities];
    const sorted = [];
    const completed = new Set();

    while (remaining.length > 0) {

        const index = remaining.findIndex(activity =>
            activity.predecessors.every(p => completed.has(p))
        );

        if (index === -1) {
            throw new Error("Circular dependency detected.");
        }

        const activity = remaining.splice(index, 1)[0];

        sorted.push(activityMap.get(activity.name));
        completed.add(activity.name);
    }


    /* =====================================
       FORWARD PASS
       ES AND EF
    ===================================== */

    sorted.forEach(activity => {

        let earliestStart = 0;

        activity.predecessors.forEach(predecessor => {

            const predecessorActivity =
                activityMap.get(predecessor);

            earliestStart = Math.max(
                earliestStart,
                predecessorActivity.EF
            );

        });

        activity.ES = earliestStart;

        activity.EF =
            activity.ES + activity.duration;

    });


    /* =====================================
       PROJECT DURATION
    ===================================== */

    const terminalActivities = sorted.filter(activity =>
        activity.successors.length === 0
    );

    const projectDuration = Math.max(
        ...terminalActivities.map(activity => activity.EF)
    );


    /* =====================================
       BACKWARD PASS
       LS AND LF
    ===================================== */

    [...sorted].reverse().forEach(activity => {

        let latestFinish = projectDuration;

        if (activity.successors.length > 0) {

            latestFinish = Math.min(
                ...activity.successors.map(successor => {
                    return activityMap.get(successor).LS;
                })
            );

        }

        activity.LF = latestFinish;

        activity.LS =
            activity.LF - activity.duration;

    });


    /* =====================================
       FLOAT CALCULATIONS
    ===================================== */

    sorted.forEach(activity => {

        // Total Float

        activity.TF =
            activity.LS - activity.ES;


        // Free Float

        const earliestSuccessorStart =
            activity.successors.length > 0
                ? Math.min(
                    ...activity.successors.map(successor =>
                        activityMap.get(successor).ES
                    )
                )
                : projectDuration;

        activity.FF = Math.max(
            0,
            earliestSuccessorStart - activity.EF
        );


        // Independent Float

        const latestPredecessorFinish =
            activity.predecessors.length > 0
                ? Math.max(
                    ...activity.predecessors.map(predecessor =>
                        activityMap.get(predecessor).LF
                    )
                )
                : 0;

        activity.IndF = Math.max(
            0,
            earliestSuccessorStart -
            latestPredecessorFinish -
            activity.duration
        );


        // Interfering Float

        activity.IntF = Math.max(
            0,
            activity.TF - activity.FF
        );

    });


    return {
        activities: sorted,
        projectDuration
    };

}


/* =========================================
   NUMBER FORMATTING
========================================= */

function formatCPMNumber(value) {

    if (Math.abs(value) < 0.0000001) {
        value = 0;
    }

    return Number(value.toFixed(4)).toString();
}


/* =========================================
   DISPLAY CPM RESULTS AND PROJECT SUMMARY
========================================= */

function displayCPMResults(result) {

    if (!cpmResults) return;

    const { activities, projectDuration } = result;

    cpmResults.innerHTML = "";

    const tolerance = 0.0000001;

    // Identify critical activities
    const criticalActivities = activities.filter(activity =>
        Math.abs(activity.TF) < tolerance
    );

    // Display results table
    activities.forEach((activity, index) => {

        const critical = Math.abs(activity.TF) < tolerance;

        const row = document.createElement("tr");

        if (critical) {
            row.classList.add("critical-row");
        }

        const values = [
            index + 1,
            activity.name,
            formatCPMNumber(activity.duration),
            formatCPMNumber(activity.ES),
            formatCPMNumber(activity.EF),
            formatCPMNumber(activity.LS),
            formatCPMNumber(activity.LF),
            formatCPMNumber(activity.TF),
            formatCPMNumber(activity.FF),
            formatCPMNumber(activity.IndF),
            formatCPMNumber(activity.IntF),
            critical ? "Critical" : "Non-critical"
        ];

        values.forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        cpmResults.appendChild(row);

    });


    /* =====================================
       FIND CRITICAL PATHS
    ===================================== */

    const criticalNames = new Set(
        criticalActivities.map(activity => activity.name)
    );

    const criticalPaths = [];

    function findCriticalPaths(current, path) {

        const nextActivities = activities.filter(activity => {

            return criticalNames.has(activity.name) &&
                activity.predecessors.includes(current.name) &&
                Math.abs(current.EF - activity.ES) < tolerance;

        });

        if (nextActivities.length === 0) {

            criticalPaths.push([...path]);
            return;

        }

        nextActivities.forEach(next => {

            findCriticalPaths(next, [
                ...path,
                next.name
            ]);

        });

    }

    // Find starting critical activities
    const startingCritical = criticalActivities.filter(activity => {

        return !criticalActivities.some(predecessor =>
            activity.predecessors.includes(predecessor.name) &&
            Math.abs(predecessor.EF - activity.ES) < tolerance
        );

    });

    startingCritical.forEach(activity => {
        findCriticalPaths(activity, [activity.name]);
    });


    /* =====================================
       DISPLAY PROJECT SUMMARY
    ===================================== */

    const summary = document.getElementById("cpmSummary");

    if (!summary) return;

    const criticalPathText = criticalPaths.length
        ? criticalPaths.map(path => path.join(" – ")).join("<br>")
        : "Not available";

    const criticalActivityText = criticalActivities
        .map(activity => activity.name)
        .join(", ") || "None";

    summary.innerHTML = `
        <table>
            <tbody>

                <tr>
                    <td>Critical Path</td>
                    <td>${criticalPathText}</td>
                </tr>

                <tr>
                    <td>Critical Activities</td>
                    <td>${criticalActivityText}</td>
                </tr>

                <tr>
                    <td>Project Completion Time</td>
                    <td>${formatCPMNumber(projectDuration)} time units</td>
                </tr>

            </tbody>
        </table>
    `;

}





/* =========================================
   CALCULATE CPM BUTTON
========================================= */

calculateCPMBtn.addEventListener("click", function() {

    const activities = collectActivityData();

    if (!activities) return;

    try {

        const result = calculateCPM(activities);

        displayCPMResults(result);

        console.log("CPM Calculation Results:", result);

    } catch (error) {

        alert(error.message);

        console.error(error);

    }

});