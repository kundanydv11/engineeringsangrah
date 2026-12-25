/* ============================================
   ENGINEERING SUTRA - SEARCH DATABASE
============================================ */

const searchData = [

    // Hydropower Engineering
    // Subject
    {
        title: "Hydropower Engineering",
        description: "7th Semester Subject",
        type: "Subject",
        icon: "fa-book-open",
        action: "subject7"
    },

    // Chapter 2
{
    title: "Power Potential and Energy Estimation",
    description: "Chapter 2 - Hydropower Engineering",
    type: "Chapter",
    icon: "fa-layer-group",
    action: "chapterH",
    chapter: 2
},
{
    title: "Numericals - Power Potential and Energy Estimation",
    description: "Chapter 2 - Hydropower Engineering",
    type: "Numericals",
    icon: "fa-calculator",
    action: "resourceH",
    url: "Numerical/HE2.html"
},


       // Engineering Tools

    {
        title: "Graph Plotter",
        description: "Plot mathematical functions and graphs",
        type: "Tool",
        icon: "fa-chart-line",
        action: "resource",
        url: "Tools/graph-plotter.html"
    },

    {
    title: "Economic Analysis Calculator",
    description: "Calculate optimum percentage of time for hydropower project economic analysis.",
    type: "Tool",
    icon: "fa-chart-line",
    action: "resource",
    url: "Tools/EA.html"
},

{
    title: "FDC, Power, Energy & PDC Calculator",
    description: "Analyze flow duration curve, calculate installed capacity, power, primary energy, secondary energy and power duration curve.",
    type: "Tool",
    icon: "fa-water",
    action: "resource",
    url: "Tools/HPE.html"
}

];

/* ============================================
   SEARCH FUNCTIONALITY
============================================ */

const searchInput = document.getElementById("site-search");
const searchResults = document.getElementById("search-results");

let activeSearchIndex = -1;
let currentSearchResults = [];

/* DISPLAY SEARCH RESULTS */

function displaySearchResults(query) {

    const searchTerm = query.toLowerCase().trim();

    if (!searchTerm) {
        searchResults.hidden = true;
        return;
    }

    currentSearchResults = searchData.filter(function (item) {

        return (
            item.title.toLowerCase().includes(searchTerm) ||
            item.description.toLowerCase().includes(searchTerm) ||
            item.type.toLowerCase().includes(searchTerm)
        );

    }).slice(0, 8);

    activeSearchIndex = currentSearchResults.length ? 0 : -1;

    if (currentSearchResults.length === 0) {

        searchResults.innerHTML = `
            <div class="search-no-results">
                <i class="fa-solid fa-magnifying-glass"></i>
                <p>No matching results found.</p>
            </div>
        `;

        searchResults.hidden = false;
        return;
    }

    let html = "";

    currentSearchResults.forEach(function (item, index) {

        html += `
            <div class="search-result-item ${index === 0 ? "active" : ""}"
                 data-index="${index}"
                 role="option"
                 aria-selected="${index === 0}">

                <span class="search-result-icon">
                    <i class="fa-solid ${item.icon}"></i>
                </span>

                <span class="search-result-info">
                    <span class="search-result-title">
                        ${item.title}
                    </span>

                    <span class="search-result-description">
                        ${item.description}
                    </span>
                </span>

                <span class="search-result-type">
                    ${item.type}
                </span>

            </div>
        `;

    });

    searchResults.innerHTML = html;
    searchResults.hidden = false;

}


/* OPEN SELECTED SEARCH RESULT */

function openSearchResult(item) {

    searchResults.hidden = true;
    searchInput.value = "";

    if (item.action === "subject7") {

        show7thSemester();

    }

    else if (item.action === "chapterH") {

        showChapter(item.chapter);

    }

    else if (item.action === "chapterOR") {

        showChapteror(item.chapter);

    }
    else if (item.action === "chapterCPM") {

        showChapterCPM(item.chapter);

    }

    else if (item.action === "resource") {

        window.location.href = item.url;

    }


    else if (item.action === "resourceH") {

        window.location.href = item.url;

    }

    else if (item.action === "resourceOR") {

        window.location.href = item.url;

    }
    else if (item.action === "resourceCPM") {

        window.location.href = item.url;

    }


}


/* UPDATE ACTIVE RESULT */

function updateActiveSearchResult() {

    const results = searchResults.querySelectorAll(
        ".search-result-item"
    );

    results.forEach(function (result, index) {

        result.classList.toggle(
            "active",
            index === activeSearchIndex
        );

        result.setAttribute(
            "aria-selected",
            index === activeSearchIndex
        );

    });

}


/* LIVE SEARCH */

if (searchInput && searchResults) {

    searchInput.addEventListener("input", function () {

        displaySearchResults(this.value);

    });


    /* CLICK ON SEARCH RESULT */

    searchResults.addEventListener("click", function (event) {

        const result = event.target.closest(
            ".search-result-item"
        );

        if (!result) return;

        const index = Number(result.dataset.index);
        const selectedItem = currentSearchResults[index];

        if (selectedItem) {
            openSearchResult(selectedItem);
        }

    });


    /* KEYBOARD NAVIGATION */

    searchInput.addEventListener("keydown", function (event) {

        if (searchResults.hidden) return;

        if (event.key === "ArrowDown") {

            event.preventDefault();

            if (currentSearchResults.length) {
                activeSearchIndex =
                    (activeSearchIndex + 1) % currentSearchResults.length;
                updateActiveSearchResult();
            }

        }

        else if (event.key === "ArrowUp") {

            event.preventDefault();

            if (currentSearchResults.length) {
                activeSearchIndex =
                    (activeSearchIndex - 1 + currentSearchResults.length) %
                    currentSearchResults.length;

                updateActiveSearchResult();
            }

        }

        else if (event.key === "Enter") {

            if (activeSearchIndex >= 0) {

                event.preventDefault();

                openSearchResult(
                    currentSearchResults[activeSearchIndex]
                );

            }

        }

        else if (event.key === "Escape") {

            searchResults.hidden = true;

        }

    });


    /* CLOSE RESULTS WHEN CLICKING OUTSIDE */

    document.addEventListener("click", function (event) {

        if (!event.target.closest(".search-box")) {
            searchResults.hidden = true;
        }

    });

}


/* Home */

function showHome() {
    const content = document.getElementById("page-content");

    content.innerHTML = `
        <!-- Put your original homepage content here -->
        <submain class="hero">

        <section class="hero-content">

            <p class="welcome-text">Welcome to</p>

            <h1>
                Engineering<br>
                <span>Sangrah</span>
            </h1>
            <div class="title-underline"></div>

            
            <div class="quote">

                <p>
                    The greatest privilege is not just to learn —
                    <br>
                    but to help others learn.
                </p>
            </div>

            <p class="description">
                Engineering Sangrah is your complete learning companion
                for engineering students. We provide well-organized
                notes, formulas, solved numericals, important questions,
                and useful tools — all in one place.
            </p>

            <a href="#" class="explore-button"
            onclick="showSemesters();return false;">
                <i class="fa-solid fa-book-open"></i>
                <span>Explore Semesters</span>
                <i class="fa-solid fa-arrow-right arrow"></i>
            </a>

        </section>
    </submain>


    `;
}


/* Semesters */

const semesterData = [
    { name: "1st Semester", subjects: 7 },
    { name: "2nd Semester", subjects: 6 },
    { name: "3rd Semester", subjects: 7 },
    { name: "4th Semester", subjects: 7 },
    { name: "5th Semester", subjects: 7 },
    { name: "6th Semester", subjects: 6 },
    { name: "7th Semester", subjects: 5 },
    { name: "8th Semester", subjects: 1 }

];

function showSemesters() {
    const content = document.getElementById("page-content");

    content.innerHTML = `
        <section class="semester-page">

            <div class="semester-hero">
                <div class="semester-intro">
                    <div class="semester-heading">
                        <div class="graduation-icon">🎓</div>
                        <h1>Semesters</h1>
                    </div>

                    <div class="heading-line"></div>

                    <p>
                        Select your semester to explore subjects,
                        notes, formulas, and other study materials.
                    </p>
                </div>

                <div class="semester-illustration">
                    <span></span>
                    <small>Engineering Education</small>
                </div>
            </div>

            <div class="semester-list">
                   ${semesterData
                    .map((semester, index) => ({ semester, index }))
                    .filter(item => item.semester.name === "7th Semester")
                    .map(({ semester, index }) => `
                    <button
                        class="semester-card"
                        onclick="showSemesterCard(${index})"
                    >
                        <span class="card-icon">🎓</span>

                        <span class="semester-info">
                            <strong>${semester.name}</strong>
                            <span>${semester.subjects} Subjects</span>
                        </span>

                        <span class="card-arrow">›</span>
                    </button>
                `).join("")}
            </div>

        </section>
    `;
}

function showSubjects(semesterIndex) {
    const semester = semesterData[semesterIndex];
    const content = document.getElementById("page-content");

    content.innerHTML = `
        <section class="next-page">
            <button onclick="showSemesters()">← Back to Semesters</button>
          <h1>${semester.name}</h1>
            <p>We'll display the ${semester.subjects} subjects here next.</p>
        </section>
    `;
}

function showSemesterCard(index){
    if (index === 6){ show7thSemester();

    }
    else {
        showSubjects(index);

    }
}

function show7thSemester() {
    const content = document.getElementById("page-content");

    content.innerHTML = `
        <section class="subject-page">

            <div class="subject-hero">
                <div class="subject-heading">

                    <div>
                        <h1>7th Semester</h1>
                        <p>
                            Select a subject to explore notes, formulas,
                            and other study materials.
                        </p>
                    </div>
                </div>

                <div class="subject-illustration">
                    <span></span>
                </div>
            </div>

            

            <div class="subject-list">

            
                <button class="subject-card"
                onclick="showHydropowerChapters()">
                    <span class="subject-icon">1</span>
                    <span class="subject-info">
                        <strong>Hydropower Engineering</strong>
                    <span class="subject-arrow"></span>
                </button>

        <!--        <button class="subject-card"
                onclick="showORChapters()">
                    <span class="subject-icon">1</span>
                    <span class="subject-info">
                        <strong>Operations Research</strong>
                    </span>
                    <span class="subject-arrow"></span>
                </button>


               <button class="subject-card"
                onclick="showCPMChapters()">
                    <span class="subject-icon">3</span>
                    <span class="subject-info">
                        <strong>Project and Construction Engineering</strong>
                    </span>
                    <span class="subject-arrow"></span>
                </button> -->

                
        </div>
        </section>
    `;
}

/* Hydropower Engineering */

function showHydropowerChapters() {
    const content = document.getElementById("page-content");

    content.innerHTML = `
        <section class="subject-page">
        <div class="chapter-hero">
            <h1>Hydropower Engineering</h1>
            <p>Explore chapter-wise notes, formulas, questions, and other study materials.</p>
            </div>

             <div class="chapter-list">
             <!--   <button class="chapter-card"
                 onclick="showChapter(1)">
                    <span>CHAPTER 1</span>
                    <strong>Introduction to Hydropower Engineering</strong>
                    <span class="chapter-arrow">❯</span>
                </button> -->

                <button class="chapter-card"
                onclick="showChapter(2)">
                    <span>CHAPTER 2</span>
                    <strong>Power Potential and Energy Estimation</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

    <!--            <button class="chapter-card"
                 onclick="showChapter(3)">
                    <span>CHAPTER 3</span>
                    <strong>Headworks and Hydraulic Structures</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <button class="chapter-card"
                 onclick="showChapter(4)">
                    <span>CHAPTER 4</span>
                    <strong>Water Conveyanve Systems</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <button class="chapter-card"
                 onclick="showChapter(5)">
                    <span>CHAPTER 5</span>
                    <strong>Powerhouse and Hydromechanical Equipment</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <button class="chapter-card"
                 onclick="showChapter(6)">
                    <span>CHAPTER 6</span>
                    <strong>Hydropower polices and Institutional Framework</strong>
                    <span class="chapter-arrow">❯</span>
                </button>
                -->

            </div>

             <button class="back-button"
             onclick="show7thSemester()">
                ← Back to Subjects
            </button>

        </section>
    `;
}
function showChapter(chapterNumber) {

    const content = document.getElementById("page-content");

    const chapterNames = [
        "Introduction to Hydropower Engineering",
        "Power Potential and Energy Estimation",
        "Headworks and Hydraulic Structures",
        "Water Conveyance Systems",
        "Powerhouse and Hydromechanical Equipment",
        "Hydropower Policies and Institutional Framework"
    ];

    const chapterName = chapterNames[chapterNumber - 1];

    // Chapters containing notes
    const chaptersWithNotes = [];

    // Chapters containing formulas
    const chaptersWithFormulas = [];

    // Chapters containing numerical problems
    const chaptersWithNumericals = [2];

    // Chapters containing tools
    const chaptersWithTools = [2];


    // NOTES CARD
    const notesCard = chaptersWithNotes.includes(chapterNumber)
        ? `
            <button class="resource-card"
                onclick="window.location.href='notes/HE${chapterNumber}.html'">

                <span class="resource-icon">
                    <img src="Images/cw.jpeg" alt="Notes">
                </span>

                <span>
                    <strong>Notes</strong>
                    <small>Detailed notes for easy understanding of this chapter.</small>
                </span>

                <span class="resource-arrow">›</span>
            </button>
        `
        : "";


    // FORMULA CARD
    const formulaCard = chaptersWithFormulas.includes(chapterNumber)
        ? `
            <button class="resource-card"
                onclick="window.location.href='formulas/HE${chapterNumber}.html'">

                <span class="resource-icon">
                    <img src="Images/if.jpeg" alt="Formulas">
                </span>

                <span>
                    <strong>Formulas</strong>
                    <small>Important formulas used in this chapter.</small>
                </span>

                <span class="resource-arrow">›</span>
            </button>
        `
        : "";


    // NUMERICAL CARD
    const numericalCard = chaptersWithNumericals.includes(chapterNumber)
        ? `
            <button class="resource-card"
                onclick="window.location.href='Numerical/HE${chapterNumber}.html'">

                <span class="resource-icon">
                    <img src="Images/ns.jpeg" alt="Numericals">
                </span>

                <span>
                    <strong>Numericals</strong>
                    <small>Solved numerical problems and practice questions.</small>
                </span>

                <span class="resource-arrow">›</span>
            </button>
        `
        : "";


    // TOOLS CARD
    const toolsCard = chaptersWithTools.includes(chapterNumber)
        ? `
            <button class="resource-card"
                onclick="showChapterToolsH(${chapterNumber})">

                <span class="resource-icon">
                    <img src="Images/tools.jpeg" alt="Tools">
                </span>

                <span>
                    <strong>Tools</strong>
                    <small>Interactive engineering tools for this chapter.</small>
                </span>

                <span class="resource-arrow">›</span>
            </button>
        `
        : "";


    // CHAPTER CONTENT
    content.innerHTML = `
        <section class="chapter-detail-page">

            <div class="chapter-detail-hero">

                <p>CHAPTER ${chapterNumber}</p>

                <h1>${chapterName}</h1>

                <p>
                    Explore notes, formulas, numerical problems.
                </p>

            </div>


            <div class="chapter-resource-list">

                ${notesCard}

                ${formulaCard}

                ${numericalCard}

                ${toolsCard}

            </div>


            <button class="back-button"
                onclick="showHydropowerChapters()">

                ← Back to Chapters

            </button>

        </section>
    `;
}
const chapterToolsH = {

    2: [
        {
            name: "Economic Analysis Calculator",
            image:"Images/EA.jpeg",
            link:"Tools/EA.html"
        },

        {
            name: "FDC, Power, Energy, PDC Calculator",
            image:"Images/PE.jpeg",
            link:"Tools/HPE.html"
        }
    ]


};
function showChapterToolsH(chapterNumber) {

    const content = document.getElementById("page-content");

    const chapterNames = [
        "Introduction to Hydropower Engineering",
        "Power Potential and Energy Estimation",
        "Headworks and Hydraulic Structures",
        "Water Conveyance Systems",
        "Powerhouse and Hydromechanical Equipment",
        "Hydropower Policies and Institutional Framework"
    ];

    const tools = chapterToolsH[chapterNumber] || [];

    const toolCards = tools.map(tool => `
        <button class="resource-card"
            onclick="window.location.href='${tool.link}'">

            <span class="resource-icon">
                <img src="${tool.image}" alt="${tool.name}">
            </span>

            <span>
                <strong>${tool.name}</strong>
            </span>

            <span class="resource-arrow">›</span>

        </button>
    `).join("");

    content.innerHTML = `
        <section class="chapter-detail-page">

            <div class="chapter-detail-hero">
                <p>CHAPTER ${chapterNumber}</p>

                <h1>${chapterNames[chapterNumber - 1]}</h1>

                <p>
                    Explore interactive engineering tools
                    available in this chapter.
                </p>
            </div>

            <div class="chapter-resource-list">

                ${toolCards || `
                    <p>No tools are available for this chapter yet.</p>
                `}

            </div>

            <button class="back-button"
                onclick="showChapter(${chapterNumber})">
                ← Back to Chapter Resources
            </button>

        </section>
    `;
}

/* Operations Research */

function showORChapters() {
    const content = document.getElementById("page-content");

    content.innerHTML = `
        <section class="subject-page">
        <div class="chapter-hero">
            <h1>Operations Research</h1>
            <p>Explore chapter-wise notes, formulas, questions, and other study materials.</p>
            </div>
            
            <div class="chapter-list">
                <button class="chapter-card"
                 onclick="showChapteror(1)">
                    <span>CHAPTER 1</span>
                    <strong>Introduction</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <!--
                <button class="chapter-card"
                onclick="showChapteror(2)">
                    <span>CHAPTER 2</span>
                    <strong>Linear Programming</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <button class="chapter-card"
                 onclick="showChapteror(3)">
                    <span>CHAPTER 3</span>
                    <strong>Transportation and Assignment Problems</strong>
                    <span class="chapter-arrow">❯</span>
                </button>
                
                <button class="chapter-card"
                 onclick="showChapteror(4)">
                    <span>CHAPTER 4</span>
                    <strong>Network Optimization Models</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <button class="chapter-card"
                 onclick="showChapteror(5)">
                    <span>CHAPTER 5</span>
                    <strong>Integer Programming</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <button class="chapter-card"
                 onclick="showChapteror(6)">
                    <span>CHAPTER 6</span>
                    <strong>Stochastic Modeling</strong>
                    <span class="chapter-arrow">❯</span>
                </button>
                -->

            </div>

             <button class="back-button"
             onclick="show7thSemester()">
                ← Back to Subjects
            </button>

        </section>
    `;
}
function showChapteror(chapterNumber) {
    const content = document.getElementById("page-content");

    const chapterNames = [
        "Introduction",
        "Linear Programming",
        "Transportation and Assignment Problems",
        "Network Optimization Models",
        "Integer Programming",
        "Stochastic Modeling"
    ];

    const chapterName = chapterNames[chapterNumber - 1];

    // Chapters containing formulas
    const chaptersWithFormulas = [];

    // Chapters containing numerical problems
    const chaptersWithNumericals = [];

    // Chapters containing tools
    const chaptersWithTools = [2, 3];

    // Formula card (conditionally displayed)
    const formulaCard = chaptersWithFormulas.includes(chapterNumber)
        ? `
            <button class="resource-card"
                onclick="window.location.href='formulas/OR${chapterNumber}.html'">

                <span class="resource-icon">
                    <img src="Images/if.jpeg" alt="Formulas">
                </span>

                <span>
                    <strong>Formulas</strong>
                    <small>Important formulas used in this chapter.</small>
                </span>

                <span class="resource-arrow">›</span>
            </button>
        `
        : "";

    // Numerical card (conditionally displayed)
    const numericalCard = chaptersWithNumericals.includes(chapterNumber)
        ? `
            <button class="resource-card"
                onclick="window.location.href='numerical/OR${chapterNumber}.html'">

                <span class="resource-icon">
                    <img src="Images/ns.jpeg" alt="Numericals">
                </span>

                <span>
                    <strong>Numericals</strong>
                    <small>Solved numerical problems and practice questions.</small>
                </span>

                <span class="resource-arrow">›</span>
            </button>
        `
        : "";

        const toolsCard = chaptersWithTools.includes(chapterNumber)
    ? `
        <button class="resource-card"
            onclick="showChapterToolsOR(${chapterNumber})">

            <span class="resource-icon">
                <img src="Images/tools.jpeg" alt="Tools">
            </span>

            <span>
                <strong>Tools</strong>
                <small>Interactive engineering tools for this chapter.</small>
            </span>

            <span class="resource-arrow">›</span>
        </button>
    `
    : "";

    content.innerHTML = `
        <section class="chapter-detail-page">

            <div class="chapter-detail-hero">
                <p>CHAPTER ${chapterNumber}</p>
                <h1>${chapterName}</h1>
                <p>
                    Explore notes, formulas, numerical problems.
                </p>
            </div>

            <div class="chapter-resource-list">

                <!-- Notes: Always visible -->
                <button class="resource-card"
                    onclick="window.location.href='notes/OR${chapterNumber}.html'">

                    <span class="resource-icon">
                        <img src="Images/cw.jpeg" alt="Notes">
                    </span>

                    <span>
                        <strong>Notes</strong>
                        <small>Detailed notes for easy understanding of this chapter.</small>
                    </span>

                    <span class="resource-arrow">›</span>
                </button>

                <!-- Conditional cards -->
                ${formulaCard}
                ${numericalCard}
                ${toolsCard}

            </div>

    

            <button class="back-button"
            onclick="showORChapters()">
                ← Back to Chapters
            </button>

        </section>
    `;
}
const chapterToolsOR = {


};
function showChapterToolsOR(chapterNumber) {

    const content = document.getElementById("page-content");

        const chapterNames = [
        "Introduction",
        "Linear Programming",
        "Transportation and Assignment Problems",
        "Network Optimization Models",
        "Integer Programming",
        "Stochastic Modeling"
    ];

    const tools = chapterToolsOR[chapterNumber] || [];

    const toolCards = tools.map(tool => `
        <button class="resource-card"
            onclick="window.location.href='${tool.link}'">

            <span class="resource-icon">
                <img src="${tool.image}" alt="${tool.name}">
            </span>

            <span>
                <strong>${tool.name}</strong>
            </span>

            <span class="resource-arrow">›</span>

        </button>
    `).join("");

    content.innerHTML = `
        <section class="chapter-detail-page">

            <div class="chapter-detail-hero">
                <p>CHAPTER ${chapterNumber}</p>

                <h1>${chapterNames[chapterNumber - 1]}</h1>

                <p>
                    Explore interactive engineering tools
                    available in this chapter.
                </p>
            </div>

            <div class="chapter-resource-list">

                ${toolCards || `
                    <p>No tools are available for this chapter yet.</p>
                `}

            </div>

            <button class="back-button"
                onclick="showChapteror(${chapterNumber})">
                ← Back to Chapter Resources
            </button>

        </section>
    `;
}

/* PCE */

function showCPMChapters() {
    const content = document.getElementById("page-content");

    content.innerHTML = `
        <section class="subject-page">
        <div class="chapter-hero">
            <h1>Project and Construction Engineering</h1>
            <p>Explore chapter-wise notes, formulas, questions, and other study materials.</p>
            </div>

            <div class="chapter-list">
                <button class="chapter-card"
                 onclick="showChapterCPM(1)">
                    <span>CHAPTER 1</span>
                    <strong>Introduction</strong>
                    <span class="chapter-arrow">❯</span>
                </button>
             
                <!--
                <button class="chapter-card"
                onclick="showChapterCPM(2)">
                    <span>CHAPTER 2</span>
                    <strong>Project Planning and Scheduling</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <button class="chapter-card"
                 onclick="showChapterCPM(3)">
                    <span>CHAPTER 3</span>
                    <strong>Project Monitoring and Control</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <button class="chapter-card"
                 onclick="showChapterCPM(4)">
                    <span>CHAPTER 4</span>
                    <strong>Procurement and Contract Management</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <button class="chapter-card"
                 onclick="showChapterCPM(5)">
                    <span>CHAPTER 5</span>
                    <strong>Site and Quality Management</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <button class="chapter-card"
                 onclick="showChapterCPM(6)">
                    <span>CHAPTER 6</span>
                    <strong>Materials, Equipment and Construction Methods</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <button class="chapter-card"
                 onclick="showChapterCPM(7)">
                    <span>CHAPTER 7</span>
                    <strong>Human Resource Management and Organization</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <button class="chapter-card"
                 onclick="showChapterCPM(8)">
                    <span>CHAPTER 8</span>
                    <strong>Health, Safety and Risk Management</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <button class="chapter-card"
                 onclick="showChapterCPM(9)">
                    <span>CHAPTER 9</span>
                    <strong>Lean and Sustainable Construction</strong>
                    <span class="chapter-arrow">❯</span>
                </button>

                <button class="chapter-card"
                 onclick="showChapterCPM(10)">
                    <span>CHAPTER 10</span>
                    <strong>Introduction to Digital Construction and BIM</strong>
                    <span class="chapter-arrow">❯</span>
                </button> -->

            </div>

             <button class="back-button"
             onclick="show7thSemester()">
                ← Back to Subjects
            </button>

        </section>
    `;
}
function showChapterCPM(chapterNumber) {
    const content = document.getElementById("page-content");

    const chapterNames = [
        "Introduction",
        "Project Planning and Scheduling",
        "Project Monitoring and Control",
        "Procurement and Contract Management",
        "Site and Quality Management",
        "Materials, Equipment and Construction Methods",
        "Human Resource Management and Organization",
        "Health, Safety and Risk Management",
        "Lean and Sustainable Construction",
        "Introduction to Digital Construction and BIM"
    ];
        
    const chapterName = chapterNames[chapterNumber - 1];

    // Chapters containing formulas
    const chaptersWithFormulas = [];

    // Chapters containing numerical problems
    const chaptersWithNumericals = [];

    // Chapters containing tools
    const chaptersWithTools = [];

    // Formula card (conditionally displayed)
    const formulaCard = chaptersWithFormulas.includes(chapterNumber)
        ? `
            <button class="resource-card"
                onclick="window.location.href='formulas/PCE${chapterNumber}.html'">

                <span class="resource-icon">
                    <img src="Images/if.jpeg" alt="Formulas">
                </span>

                <span>
                    <strong>Formulas</strong>
                    <small>Important formulas used in this chapter.</small>
                </span>

                <span class="resource-arrow">›</span>
            </button>
        `
        : "";

    // Numerical card (conditionally displayed)
    const numericalCard = chaptersWithNumericals.includes(chapterNumber)
        ? `
            <button class="resource-card"
                onclick="window.location.href='numerical/PCE${chapterNumber}.html'">

                <span class="resource-icon">
                    <img src="Images/ns.jpeg" alt="Numericals">
                </span>

                <span>
                    <strong>Numericals</strong>
                    <small>Solved numerical problems and practice questions.</small>
                </span>

                <span class="resource-arrow">›</span>
            </button>
        `
        : "";

        const toolsCard = chaptersWithTools.includes(chapterNumber)
    ? `
        <button class="resource-card"
            onclick="showChapterToolsCPM(${chapterNumber})">

            <span class="resource-icon">
                <img src="Images/tools.jpeg" alt="Tools">
            </span>

            <span>
                <strong>Tools</strong>
                <small>Interactive engineering tools for this chapter.</small>
            </span>

            <span class="resource-arrow">›</span>
        </button>
    `
    : "";

    content.innerHTML = `
        <section class="chapter-detail-page">

            <div class="chapter-detail-hero">
                <p>CHAPTER ${chapterNumber}</p>
                <h1>${chapterName}</h1>
                <p>
                    Explore notes, formulas, numerical problems.
                </p>
            </div>

            <div class="chapter-resource-list">

                <!-- Notes: Always visible -->
                <button class="resource-card"
                    onclick="window.location.href='notes/PCE${chapterNumber}.html'">

                    <span class="resource-icon">
                        <img src="Images/cw.jpeg" alt="Notes">
                    </span>

                    <span>
                        <strong>Notes</strong>
                        <small>Detailed notes for easy understanding of this chapter.</small>
                    </span>

                    <span class="resource-arrow">›</span>
                </button>

                <!-- Conditional cards -->
                ${formulaCard}
                ${numericalCard}
                ${toolsCard}

            </div>

            <button class="back-button"
            onclick="showCPMChapters()">
                ← Back to Chapters
            </button>

        </section>
    `;
}
const chapterToolsCPM = {


};
function showChapterToolsCPM(chapterNumber) {

    const content = document.getElementById("page-content");

        const chapterNames = [
        "Introduction",
        "Project Planning and Scheduling",
        "Project Monitoring and Control",
        "Procurement and Contract Management",
        "Site and Quality Management",
        "Materials, Equipment and Construction Methods",
        "Human Resource Management and Organization",
        "Health, Safety and Risk Management",
        "Lean and Sustainable Construction",
        "Introduction to Digital Construction and BIM"
       
    ];

    const tools = chapterToolsCPM[chapterNumber] || [];

    const toolCards = tools.map(tool => `
        <button class="resource-card"
            onclick="window.location.href='${tool.link}'">

            <span class="resource-icon">
                <img src="${tool.image}" alt="${tool.name}">
            </span>

            <span>
                <strong>${tool.name}</strong>
            </span>

            <span class="resource-arrow">›</span>

        </button>
    `).join("");

    content.innerHTML = `
        <section class="chapter-detail-page">

            <div class="chapter-detail-hero">
                <p>CHAPTER ${chapterNumber}</p>

                <h1>${chapterNames[chapterNumber - 1]}</h1>

                <p>
                    Explore interactive engineering tools
                    available in this chapter.
                </p>
            </div>

            <div class="chapter-resource-list">

                ${toolCards || `
                    <p>No tools are available for this chapter yet.</p>
                `}

            </div>

            <button class="back-button"
                onclick="showChapterCPM(${chapterNumber})">
                ← Back to Chapter Resources
            </button>

        </section>
    `;
}


/* Tools */

function showTool() {

    const content = document.getElementById("page-content");

    content.innerHTML = `

    <section class="engineering-tools">

        <!-- Hero section -->
        <div class="tools-hero">

            <div class="tools-hero-text">

                <span class="tools-badge">
                    ● Engineering Tools
                </span>

                <h1>
                    Learn Engineering.
                    <span>Make Things Easier.</span>
                </h1>

                <div class="tools-underline"></div>

                <p>
                    Explore practical engineering utilities.
                    Simplify calculations 
                    and develop your technical skills
                    with useful tools.
                </p>

            </div>

            <div class="tools-hero-decoration">
                <p>
                    Smart<br>
                    Tools<br>
                    Better<br>
                    Engineering
                </p>
                <span class="tools-decoration-icon"></span>
            </div>

        </div>


        <!-- Tools heading -->
        <div class="tools-section-heading">

            <h2>Explore Tools</h2>

            <p>
                Simple, practical utilities for your
                engineering journey.
            </p>

        </div>


        <!-- Graph Plotter -->
        <a href="Tools/graph-plotter.html" class="tools-card">

            <div class="tools-image">
                <img src="Images/Graph-plotter.jpeg"alt="Graph-Plotter">
            </div>

            <div class="tools-card-content">

                <h3>Graph Plotter</h3>

            </div>

            <div class="tools-arrow">
                <span>→</span>
            </div>

        </a>


         <!-- EA -->
        <a href="Tools/EA.html" class="tools-card">

            <div class="tools-image">
                <img src="Images/EA.jpeg"alt="EA">
            </div>

            <div class="tools-card-content">

                <h3>Economic Analysis Calculator</h3>

            </div>

            <div class="tools-arrow">
                <span>→</span>
            </div>

        </a>

        

         <!-- HPE-->
        <a href="Tools/HPE.html" class="tools-card">

            <div class="tools-image">
                <img src="Images/PE.jpeg"alt="PE">
            </div>

            <div class="tools-card-content">

                <h3>FDC, Power, Energy, PDC Calculator</h3>

            </div>

            <div class="tools-arrow">
                <span>→</span>
            </div>

        </a>

         <!-- CPM-->
        <a href="Tools/cpm.html" class="tools-card">

            <div class="tools-image">
                <img src="Images/cpm.jpeg"alt="CPM">
            </div>

            <div class="tools-card-content">

                <h3>CPM Calculator</h3>

            </div>

            <div class="tools-arrow">
                <span>→</span>
            </div>

        </a>





</section>

    `;
}


function showAbout() {
    const content = document.getElementById("page-content");

    content.innerHTML = `
<main class="about-page">

    <!-- About Introduction -->
    <section class="about-hero">
        <div class="about-text">
            <span class="about-badge">● About</span>

            <h1>Engineering <span>Sangrah</span></h1>
            <h2>Learn Smart. Build Strong.</h2>
            <div class="blue-line"></div>

            <p>
                Engineering Sangrah is an educational platform designed to help
                engineering students learn concepts, prepare for examinations,
                and access important study materials in one place.
            </p>

            <p>
                Our goal is to make engineering education simpler, more
                accessible, and easier to understand through well-organized
                learning resources.
            </p>
        </div>
    </section>

    <!-- What We Offer -->
    <section class="offer-section">
        <div class="section-line"></div>
        <h2>What We Offer</h2>
        <p class="section-subtitle">
            Everything you need to learn, revise and succeed.
        </p>

        <div class="offer-grid">

            <article class="offer-card">
                <div class="offer-icon">
                <img src="Images/cw.jpeg" alt="Chapter Wise"></div>
                <h3>Chapter-wise Notes</h3>
                <p>Organized notes to help students understand important concepts.</p>
            </article>

            <article class="offer-card">
                <div class="offer-icon">
                <img src="Images/if.jpeg" alt="Imp. Formulas"></div>
                <h3>Important Formulas</h3>
                <p>Essential formulas for quick revision and problem-solving.</p>
            </article>

            <article class="offer-card">
                <div class="offer-icon">
                <img src="Images/ns.jpeg" alt="Numerical Solutions"></div>
                <h3>Numerical Solutions</h3>
                <p>Step-by-step solutions to help students understand engineering calculations.</p>
            </article>

            <article class="offer-card">
                <div class="offer-icon">
                <img src="Images/iqs.jpeg" alt="Important Questions"></div>
                <h3>Important Questions</h3>
                <p>Practice questions to support examination preparation.</p>
            </article>

            <article class="offer-card">
    <div class="offer-icon">
        <img src="Images/tools.jpeg" alt="Engineering Tools">
    </div>

    <h3>Engineering Tools</h3>
    <p>Useful engineering calculators and interactive tools to simplify calculations and solve engineering problems.</p>
</article>

       <!--     <article class="offer-card">
                <div class="offer-icon">
                <img src="Images/vl.jpeg" alt="Video"></div>
                <h3>Video Lectures</h3>
                <p>Curated links to useful educational videos from YouTube.</p>
            </article> -->

            <article class="offer-card">
                <div class="offer-icon">
                <img src="Images/swr.jpeg" alt="Semester Wise"></div>
                <h3>Semester-wise Resources</h3>
                <p>Study materials arranged by semester, subject, and chapter.</p>
            </article>

        </div>
    </section>

    <!-- Our Mission -->
    <section class="purpose-row mission">
        <div class="purpose-icon">🎯</div>

        <div class="purpose-content">
            <h2>Our Mission</h2>
            <p>
                Our mission is to help engineering students learn efficiently,
                strengthen their fundamentals, and prepare confidently for
                academic examinations and future competitive exams.
            </p>
        </div>

        <div class="purpose-message">
            Learn<br>Improve<br>Achieve
        </div>
    </section>

    <!-- Our Vision -->
    <section class="purpose-row vision">
        <div class="purpose-icon">💡</div>

        <div class="purpose-content">
            <h2>Our Vision</h2>
            <p>
                We aim to build a reliable learning platform where engineering
                students can find useful resources, revise important topics,
                and continue learning at their own pace.
            </p>
        </div>

        <div class="purpose-message">
            Dream<br>Learn<br>Grow
        </div>
    </section>

    <!-- About Footer -->
    <footer class="about-footer">
        <div class="footer-brand">
            <div class="footer-logo"><img src="ES.jpeg"alt="Engineering Sutra Logo"></div>

            <div>
                <h2>Engineering <span>Sangrah</span></h2>
                <p>Learn Smart. Build Strong.</p>
            </div>
        </div>

        <p class="footer-description">
            Engineering Sangrah is an independent educational platform.
            We provide study materials and learning resources for engineering
            students. All content is created for educational purposes.
        </p>

    </footer>

</main>
`;
}


function showContact() {
    const content = document.getElementById("page-content");

    content.innerHTML = `
<main class="contact-page">

    <!-- Contact Introduction -->
    <section class="contact-hero">
        <span class="contact-label">CONTACT US</span>
        <h1>Get in <span>Touch</span></h1>
        <div class="contact-line"></div>

        <p class="contact-intro">
            Have questions, suggestions, or feedback about Engineering Sangrah ?
            We'd love to hear from you!
        </p>

        <p class="contact-description">
            Whether you need help with study materials, want to report an
            error in our notes, or have an idea to improve our platform,
            feel free to contact us.
        </p>
    </section>

    <!-- Contact Reasons -->
    <section class="contact-reasons">
        <h2><span>Contact us</span> for</h2>

        <article class="contact-reason">

    <div class="contact-icon">
        <img src="Images/qasm.jpeg" alt="Study Materials">
    </div>

    <div>
        <h3>Questions about study materials</h3>
        <p>Need help with notes, formulas or concepts?</p>
    </div>

</article>

        <article class="contact-reason">
            <div class="contact-icon">
            <img src="Images/feedback.jpeg" alt="Feedback">
    </div>
            <div>
                <h3>Suggestions and feedback</h3>
                <p>Your ideas help us improve and grow.</p>
            </div>
        </article>

        <article class="contact-reason">
            <div class="contact-icon">
            <img src="Images/report-error.jpeg" alt="Report Error"></div>
            <div>
                <h3>Reporting errors</h3>
                <p>Found a mistake in notes, formulas or answers?</p>
            </div>
        </article>

        <article class="contact-reason">
            <div class="contact-icon">
            <img src="Images/resources.jpeg" alt="Resources"></div>
            <div>
                <h3>Requesting resources</h3>
                <p>Looking for specific notes, formulas or other study materials?</p>
            </div>
        </article>

        <article class="contact-reason">
            <div class="contact-icon">
            <img src="Images/collaboration.jpeg" alt="Collaboration"></div>
            <div>
                <h3>Collaboration and other inquiries</h3>
                <p>Have a proposal or partnership in mind? We're open to it.</p>
            </div>
        </article>
    </section>

    <!-- Email Information -->
    <section class="contact-email">
        <div class="email-icon">✉️</div>
        <div>
            <span>EMAIL US</span>
            <a href="mailto:engineeringsangrah@gmail.com">
                engineeringsangrah@gmail.com
            </a>
        </div>
    </section>

    <div class="response-note">
        <span>◷</span>
        <p>We'll try our best to respond to your queries as soon as possible.</p>
    </div>

    <!-- Contact Footer -->
    <footer class="contact-footer">
        <div class="contact-footer-logo"><img src="ES.jpeg"alt="Engineering Sutra Logo"></div>
        <div>
            <h2>Engineering <span>Sangrah</span></h2>
            <p>Learn Smart. Build Strong.</p>
        </div>
    </footer>

</main>
`;
}





