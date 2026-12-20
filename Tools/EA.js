document.addEventListener("DOMContentLoaded", function () {

    // =========================================
    // HTML ELEMENTS
    // =========================================

    const interestRate = document.getElementById("interestRate");
    const energyPrice = document.getElementById("energyPrice");
    const energyPriceUnit = document.getElementById("energyPriceUnit");

    const variableCost = document.getElementById("variableCost");
    const variableCostUnit = document.getElementById("variableCostUnit");

    const omPercentage = document.getElementById("omPercentage");
    const omFixed = document.getElementById("omFixed");
    const omFixedUnit = document.getElementById("omFixedUnit");

    const plantLife = document.getElementById("plantLife");

    const omPercentageGroup = document.getElementById("omPercentageGroup");
    const omFixedGroup = document.getElementById("omFixedGroup");

    const calculateBtn = document.getElementById("calculateBtn");


    // =========================================
    // NUMBER FORMATTING
    // =========================================

    function fmt(value, decimals = 2) {
        return Number(value).toFixed(decimals);
    }

    function currencyName(unit) {
        return unit.startsWith("NRs") ? "NRs" : "$";
    }


    // =========================================
    // UNIT CONVERSION
    // =========================================

    function convertEnergyPrice(value, unit) {

        if (unit.endsWith("/kWh")) {
            return value * 1000;
        }

        return value;
    }

    function convertPowerCost(value, unit) {

        if (unit.includes("/MW")) {
            return value / 1000;
        }

        return value;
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

        // -------------------------------------
        // READ INPUT VALUES
        // -------------------------------------

        const iPercent = Number(interestRate.value);
        const priceInput = Number(energyPrice.value);
        const vcInput = Number(variableCost.value);
        const n = Number(plantLife.value);

        const priceUnit = energyPriceUnit.value;
        const vcUnit = variableCostUnit.value;

        const selectedOM = document.querySelector(
            'input[name="omType"]:checked'
        );


        // -------------------------------------
        // VALIDATION
        // -------------------------------------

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
            !Number.isFinite(priceInput) ||
            !Number.isFinite(vcInput) ||
            !Number.isFinite(n) ||
            iPercent < 0 ||
            priceInput <= 0 ||
            vcInput <= 0 ||
            n <= 0
        ) {

            showError("Please enter valid values for all fields.");
            return;
        }

        if (!selectedOM) {

            showError("Please select an Annual O&M cost type.");
            return;
        }


        // -------------------------------------
        // CURRENCY CONSISTENCY
        // -------------------------------------

        const priceCurrency = currencyName(priceUnit);
        const vcCurrency = currencyName(vcUnit);

        if (priceCurrency !== vcCurrency) {

            showError(
                "Energy selling price and variable cost must use the same currency (NRs or USD)."
            );

            return;
        }

        const currency = priceCurrency;


        // -------------------------------------
        // NORMALIZE UNITS
        // -------------------------------------

        // Energy selling price in currency/MWh

        const price = convertEnergyPrice(
            priceInput,
            priceUnit
        );

        // Variable cost in currency/kW

        const Vc = convertPowerCost(
            vcInput,
            vcUnit
        );


        // =====================================
        // ANNUAL O&M COST
        // =====================================

        let omCost;
        let omText;
        let omInputText;

        if (selectedOM.value === "percentage") {

            if (omPercentage.value.trim() === "") {

                showError("Please enter Annual O&M percentage.");
                return;
            }

            const omPercent = Number(omPercentage.value);

            if (
                !Number.isFinite(omPercent) ||
                omPercent < 0
            ) {

                showError("Please enter a valid O&M percentage.");
                return;
            }

            // Percentage of variable cost

            omCost = Vc * omPercent / 100;

            omText =
                `${fmt(omPercent)}% of ${currency} ${fmt(Vc)}/kW = ${currency} ${fmt(omCost)}/kW/year`;

            omInputText =
                `${fmt(omPercent)}% of Vc`;

        } else {

            if (omFixed.value.trim() === "") {

                showError("Please enter fixed Annual O&M cost.");
                return;
            }

            const fixedInput = Number(omFixed.value);

            if (
                !Number.isFinite(fixedInput) ||
                fixedInput < 0
            ) {

                showError("Please enter a valid fixed O&M cost.");
                return;
            }

            const fixedUnit = omFixedUnit.value;

            if (currencyName(fixedUnit) !== currency) {

                showError(
                    "Fixed Annual O&M cost must use the same currency as the other economic inputs."
                );

                return;
            }

            omCost = convertPowerCost(
                fixedInput,
                fixedUnit
            );

            omText =
                `${currency} ${fmt(omCost)}/kW/year`;

            omInputText =
                `${fmt(fixedInput)} ${fixedUnit}`;
        }


        // =====================================
        // STEP 1: ENERGY GENERATED
        // =====================================

        // For 1 kW installed capacity:
        //
        // E = 1 × 365 × 24 × x/100
        // E = 87.6x kWh
        // E = 0.0876x MWh

        const energyCoefficient = 8.76 / 100;

        // =====================================
        // STEP 2: MARGINAL BENEFIT
        // =====================================

        // MB = 8.76x% × Energy price

        const MBcoefficient = 8.76 * price;

        const MBxCoefficient = MBcoefficient / 100;


        // =====================================
        // STEP 3: CAPITAL RECOVERY FACTOR
        // =====================================

        const i = iPercent / 100;

        let CRF;

        if (i === 0) {

            CRF = 1 / n;

        } else {

            const factor = Math.pow(1 + i, n);

            CRF = (i * factor) / (factor - 1);

        }


        // =====================================
        // STEP 4: ANNUALIZED VARIABLE COST
        // =====================================

        const Cv = Vc * CRF;


        // =====================================
        // STEP 5: MARGINAL COST
        // =====================================

        const MC = Cv + omCost;


        // =====================================
        // STEP 6: OPTIMUM PERCENTAGE
        // =====================================

        const x = MC / MBxCoefficient;


        if (
            !Number.isFinite(x) ||
            x <= 0
        ) {

            showError("Unable to calculate the optimum percentage.");
            return;
        }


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

                        Show Solution

                    </button>

                    <div id="solutionContent"
                    style="display:none;">


                        <!-- GIVEN DATA -->

                        <div class="economic-given-data">

                            <h4>Given :</h4>

                            <p>
                                Interest rate (i) = ${fmt(iPercent)}%
                            </p>

                            <p>
                                Energy selling price = ${fmt(priceInput)} ${priceUnit}
                            </p>

                            <p>
                                Variable cost (Vc) = ${fmt(vcInput)} ${vcUnit}
                            </p>

                            <p>
                                Annual O&M cost = ${omInputText}
                            </p>

                            <p>
                                Economic life of plant (n) = ${fmt(n, 0)} years
                            </p>

                        </div>


                        <!-- STEP 1 -->

                        <div class="economic-step">

                            <h4>
                                Step 1: Annual energy generated
                            </h4>

                            <p>
                                Let x be the optimum percentage of time
                                for which the plant operates at its
                                optimum installed capacity.
                            </p>

                            <p>
                                For 1 kW of installed capacity :
                            </p>

                            <div class="economic-formula">

                                <p>
                                    Total energy generated annually, E = 1kW × 365 × 24 × x%
                                </p>

                                <p>
                                    E = 8760 x% kWh
                                </p>

                                <p>
                                    E = 8.76x% MWh
                                </p>

                            </div>

                        </div>


                        <!-- STEP 2 -->

                        <div class="economic-step">

                            <h4>
                                Step 2: Marginal Benefit (MB)
                            </h4>

                            <div class="economic-formula">

                                <p>
                                    MB = Energy generated × Energy selling price
                                </p>

                                <p>
                                    MB = 8.76x% MWh × ${fmt(price)} ${currency}/MWh
                                </p>

                                <p>
                                    MB = ${fmt(MBcoefficient)}x%
                                </p>

                                <p>
                                    MB = (${fmt(MBcoefficient)} × x)/100
                                </p>

                                <p>
                                    MB = ${fmt(MBxCoefficient, 4)}x 
                                </p>

                            </div>

                        </div>


                        <!-- STEP 3 -->

                        <div class="economic-step">

                            <h4>
                                Step 3: Capital Recovery Factor (CRF)
                            </h4>

                            <div class="economic-formula">

                                <p>
                                    CRF = i(1+i)<sup>n</sup> /
                                    [(1+i)<sup>n</sup> − 1]
                                </p>

                                <p>
                                    CRF = ${fmt(i, 5)}(1+${fmt(i, 5)})<sup>${fmt(n, 0)}</sup> /
                                </p>

                                <p>
                                    [(1+${fmt(i, 5)})<sup>${fmt(n, 0)}</sup> − 1]
                                </p>

                                <p>
                                    CRF = ${fmt(CRF, 5)}
                                </p>

                            </div>

                        </div>


                        <!-- STEP 4 -->

                        <div class="economic-step">

                            <h4>
                                Step 4: Annualized Variable Cost (Cv)
                            </h4>

                            <div class="economic-formula">

                                <p>
                                    Cv = Vc × CRF
                                </p>

                                <p>
                                    Cv = ${currency} ${fmt(Vc)} /kW × ${fmt(CRF, 5)}
                                </p>

                                <p>
                                    Cv = ${currency} ${fmt(Cv)} /kW/year
                                </p>

                            </div>

                        </div>


                        <!-- STEP 5 -->

                        <div class="economic-step">

                            <h4>
                                Step 5: Marginal Cost (MC)
                            </h4>

                            <div class="economic-formula">

                                <p>
                                    MC = Cv + Annual O&M cost
                                </p>

                                <p>
                                    MC = ${fmt(Cv)} + ${fmt(omCost)}
                                </p>

                                <p>
                                    MC = ${currency} ${fmt(MC)} /kW/year
                                </p>

                            </div>

                        </div>


                        <!-- STEP 6 -->

                        <div class="economic-step">

                            <h4>
                                Step 6: At optimum installed capacity
                            </h4>

                            <div class="economic-formula">

                                <p>
                                    MB = MC
                                </p>

                                <p>
                                    ${fmt(MBxCoefficient, 4)}x = ${fmt(MC)}
                                </p>

                                <p>
                                    x = ${fmt(MC)} / ${fmt(MBxCoefficient, 4)}
                                </p>

                                <p>
                                    x = ${fmt(x)}%
                                </p>

                            </div>

                        </div>


                        <!-- FINAL ANSWER -->

                        <div class="economic-step">

                            <h4>
                                Final Answer
                            </h4>

                            <div class="economic-final-answer">

                                <strong>
                                    Optimum percentage of time = ${fmt(x)}%
                                </strong>

                            </div>

                            <p style="margin-top:15px;">

                                Note: The calculated value of x can be
                                used to determine the optimum installed
                                capacity in further analysis.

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

        const toggle =
            document.getElementById("solutionToggle");

        const content =
            document.getElementById("solutionContent");

        toggle.addEventListener("click", function () {

            if (content.style.display === "none") {

                content.style.display = "block";
                toggle.textContent = "Hide Solution";

            } else {

                content.style.display = "none";
                toggle.textContent = "Show Solution";

            }

        });


        // =====================================
        // SCROLL TO RESULT
        // =====================================

        output.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

});