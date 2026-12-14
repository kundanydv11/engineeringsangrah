document.addEventListener("DOMContentLoaded", function () {

    // =========================================
    // HTML ELEMENTS
    // =========================================

    const interestRate = document.getElementById("interestRate");
    const energyPrice = document.getElementById("energyPrice");
    const variableCost = document.getElementById("variableCost");
    const omPercentage = document.getElementById("omPercentage");
    const omFixed = document.getElementById("omFixed");
    const plantLife = document.getElementById("plantLife");

    const omPercentageGroup = document.getElementById("omPercentageGroup");
    const omFixedGroup = document.getElementById("omFixedGroup");

    const calculateBtn = document.getElementById("calculateBtn");

    // =========================================
    // FORMAT NUMBER
    // =========================================

    function fmt(value, decimals = 2) {
        return Number(value).toFixed(decimals);
    }

    // =========================================
    // O&M INPUT SELECTION
    // =========================================

    function updateOMFields() {

        const selected = document.querySelector(
            'input[name="omType"]:checked'
        );

        if (!selected) return;

        if (selected.value === "percentage") {
            omPercentageGroup.style.display = "block";
            omFixedGroup.style.display = "none";
        } else {
            omPercentageGroup.style.display = "none";
            omFixedGroup.style.display = "block";
        }
    }

    document.querySelectorAll('input[name="omType"]').forEach(radio => {
        radio.addEventListener("change", updateOMFields);
    });

    updateOMFields();

    // =========================================
    // ERROR MESSAGE
    // =========================================

    function showError(message) {

        let error = document.getElementById("economicError");

        if (!error) {
            error = document.createElement("div");
            error.id = "economicError";

            calculateBtn.insertAdjacentElement("afterend", error);
        }

        error.textContent = message;

        error.style.cssText = `
            margin-top:18px;
            padding:13px;
            background:#fff1f0;
            color:#b42318;
            border:1px solid #f3c2bf;
            border-radius:10px;
            font-size:14px;
        `;
    }

    function clearError() {
        const error = document.getElementById("economicError");
        if (error) error.remove();
    }

    // =========================================
    // CALCULATE BUTTON
    // =========================================

    calculateBtn.addEventListener("click", function () {

        clearError();

        // Read input values

        const iPercent = Number(interestRate.value);
        const price = Number(energyPrice.value);
        const Vc = Number(variableCost.value);
        const n = Number(plantLife.value);

        const selectedOM = document.querySelector(
            'input[name="omType"]:checked'
        );

        // Validate required inputs

        if (
            interestRate.value.trim() === "" ||
            energyPrice.value.trim() === "" ||
            variableCost.value.trim() === "" ||
            plantLife.value.trim() === ""
        ) {
            showError("Please enter all required data.");
            return;
        }

        if (
            !Number.isFinite(iPercent) ||
            !Number.isFinite(price) ||
            !Number.isFinite(Vc) ||
            !Number.isFinite(n) ||
            iPercent < 0 ||
            price <= 0 ||
            Vc <= 0 ||
            n <= 0
        ) {
            showError("Please enter valid values for all fields.");
            return;
        }

        if (!selectedOM) {
            showError("Please select an Annual O&M cost type.");
            return;
        }

        // =====================================
        // ANNUAL O&M COST
        // =====================================

        let omCost;
        let omText;

        if (selectedOM.value === "percentage") {

            if (omPercentage.value.trim() === "") {
                showError("Please enter Annual O&M percentage.");
                return;
            }

            const omPercent = Number(omPercentage.value);

            if (!Number.isFinite(omPercent) || omPercent < 0) {
                showError("Please enter a valid O&M percentage.");
                return;
            }

            omCost = Vc * omPercent / 100;

            omText =
                `${fmt(omPercent)}% of $${fmt(Vc)} = $${fmt(omCost)}/kW/year`;

        } else {

            if (omFixed.value.trim() === "") {
                showError("Please enter fixed Annual O&M cost.");
                return;
            }

            omCost = Number(omFixed.value);

            if (!Number.isFinite(omCost) || omCost < 0) {
                showError("Please enter a valid fixed O&M cost.");
                return;
            }

            omText = `$${fmt(omCost)}/kW/year`;
        }

        // =====================================
        // STEP 3: CRF
        // =====================================

        const i = iPercent / 100;

        let crf;

        if (i === 0) {
            crf = Vc / n;
        } else {
            const factor = Math.pow(1 + i, n);

            crf = Vc * (i * factor) / (factor - 1);
        }

        // =====================================
        // STEP 4: MARGINAL COST
        // =====================================

        const MC = crf + omCost;

        // =====================================
        // STEP 2: MARGINAL BENEFIT
        // =====================================

        const MBcoefficient = 8.76 * price;
        const MBxCoefficient = MBcoefficient / 100;

        // =====================================
        // STEP 5: OPTIMUM PERCENTAGE
        // =====================================

        const x = MC / MBxCoefficient;

        // =====================================
        // REMOVE PREVIOUS RESULT
        // =====================================

        const previousOutput =
            document.getElementById("economicOutput");

        if (previousOutput) previousOutput.remove();

        // =====================================
        // CREATE OUTPUT
        // =====================================

        const output = document.createElement("div");

        output.id = "economicOutput";
        output.className = "economic-output";

        output.innerHTML = `

            <div class="economic-layout">

                <!-- CALCULATION RESULT -->

                <div class="economic-result">

                    <span class="economic-solved">Solved</span>

                    <h3>Calculation Result</h3>

                    <div class="economic-value"
                         style="font-size:34px;font-weight:850;margin:15px 0;">

                        ${fmt(x)}%

                    </div>

                    <p>Optimum percentage of time</p>

                </div>


                <!-- SOLUTION -->

                <div class="economic-solution">

                    <h3>Solution</h3>

                    <p>
                        Step-by-step calculation for determining
                        the optimum percentage of time.
                    </p>

                    <button type="button"
                            class="economic-solution-toggle"
                            id="solutionToggle">

                        Hide Solution

                    </button>

                    <div id="solutionContent">

                        <!-- GIVEN DATA -->

                        <div class="economic-given-data">

                            <h4>Given Data</h4>

                            <p>
                                Interest rate (i) = ${fmt(iPercent)}%
                            </p>

                            <p>
                                Energy selling price = $${fmt(price)}/MWh
                            </p>

                            <p>
                                Variable cost (Vc) = $${fmt(Vc)}/kW
                            </p>

                            <p>
                                Annual O&M cost = ${omText}
                            </p>

                            <p>
                                Economic life of plant (n) = ${fmt(n, 0)} years
                            </p>

                        </div>


                        <!-- STEP 1 -->

                        <div class="economic-step">

                            <h4>
                                Step 1 : Let x be the optimum percentage of time for which the plant operates at its optimum installed capacity.
                            </h4>

                            <p>For 1 kW of installed capacity :</p>

                            <div class="economic-formula">

                                <p>
                                    E = 1 kW × 365 × 24 × x%
                                </p>

                                <p>
                                    E = 8760x% kWh
                                </p>

                                <p>
                                    E = 8.76x% MWh
                                </p>

                            </div>

                        </div>


                        <!-- STEP 2 -->

                        <div class="economic-step">

                            <h4>Step 2 : Marginal Benefit (MB)</h4>

                            <div class="economic-formula">

                                <p>
                                    MB = Energy generated × Energy selling price
                                </p>

                                <p>
                                    MB = 8.76x% × ${fmt(price)}
                                </p>

                                <p>
                                    MB = ${fmt(MBcoefficient)}x%
                                </p>

                                <p>
                                    MB = (${fmt(MBcoefficient)}x) / 100
                                </p>

                                <p>
                                    MB = ${fmt(MBxCoefficient, 3)}x
                                </p>

                            </div>

                        </div>


                        <!-- STEP 3 -->

                        <div class="economic-step">

                            <h4>Step 3 : Capital Recovery Factor (CRF)</h4>

                            <div class="economic-formula">

                                <p>
                                    CRF = Vc × [i(1+i)<sup>n</sup> / ((1+i)<sup>n</sup> − 1)]
                                </p>

                                <p>
                                    CRF = ${fmt(Vc)} × [${fmt(i, 4)}(1+${fmt(i, 4)})<sup>${fmt(n, 0)}</sup> /
                                </p>

                                <p>
                                    ((1+${fmt(i, 4)})<sup>${fmt(n, 0)}</sup> − 1)]
                                </p>

                                <p>
                                    CRF = $${fmt(crf)}/kW/year
                                </p>

                            </div>

                        </div>


                        <!-- STEP 4 -->

                        <div class="economic-step">

                            <h4>Step 4 : Marginal Cost (MC)</h4>

                            <div class="economic-formula">

                                <p>
                                    MC = CRF + Annual O&M cost
                                </p>

                                <p>
                                    MC = ${fmt(crf)} + ${fmt(omCost)}
                                </p>

                                <p>
                                    MC = $${fmt(MC)}/kW/year
                                </p>

                            </div>

                        </div>


                        <!-- STEP 5 -->

                        <div class="economic-step">

                            <h4>Step 5. At optimum installed capacity :</h4>

                            <div class="economic-formula">

                                <p>
                                    MB / MC = 1
                                </p>

                                <p>
                                    ${fmt(MBxCoefficient, 3)}x / ${fmt(MC)} = 1
                                </p>

                                <p>
                                    ${fmt(MBxCoefficient, 3)}x = ${fmt(MC)}
                                </p>

                                <p>
                                    x = ${fmt(MC)} / ${fmt(MBxCoefficient, 3)}
                                </p>

                                <p>
                                    x = ${fmt(x)}%
                                </p>

                            </div>

                        </div>


                        <!-- STEP 6 -->

                        <div class="economic-step">

                            <h4>Step 6 : Optimum percentage of time</h4>

                            <div class="economic-final-answer">

                                <strong>
                                    Optimum percentage of time = ${fmt(x)}%
                                </strong>

                            </div>

                            <p style="margin-top:15px;">

                                Note : The calculated value of x can be used to calculate optimum installed capacity for further analysis.

                            </p>

                        </div>

                    </div>

                </div>

            </div>
        `;

        calculateBtn.insertAdjacentElement("afterend", output);

        // =====================================
        // SHOW / HIDE SOLUTION
        // =====================================

        const toggle = document.getElementById("solutionToggle");
        const content = document.getElementById("solutionContent");

        toggle.addEventListener("click", function () {

            if (content.style.display === "none") {

                content.style.display = "block";
                toggle.textContent = "Hide Solution";

            } else {

                content.style.display = "none";
                toggle.textContent = "Show Solution";

            }

        });

        // Scroll to result

        output.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

});