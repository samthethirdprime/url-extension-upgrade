// DOM elements
let input = document.getElementById("input")
let saveBtn = document.getElementById("saveButton")
let saveTab = document.getElementById("savetab")
let ulEl = document.getElementById("List")


// Array to store the leads
let myLeads = []


// Check localStorage for existing leads
let leadStorage = JSON.parse(localStorage.getItem("myleads"))

if (leadStorage) {
    myLeads = leadStorage
    render(myLeads)
}


// SAVE BUTTON
saveBtn.addEventListener("click", function () {

    const inputEl = input.value

    // Don't save an empty input
    if (inputEl === "") {
        return
    }

    // Check for duplicates
    const duplicate = myLeads.some(function (lead) {
        return lead.url === inputEl
    })

    // Only save if it isn't already there
    if (!duplicate) {

        myLeads.push({
            url: inputEl,
            title: inputEl
        })

        localStorage.setItem(
            "myleads",
            JSON.stringify(myLeads)
        )

        render(myLeads)
    }

    input.value = ""
})


// SAVE TAB BUTTON
saveTab.addEventListener("click", function () {

    if (
        typeof chrome !== "undefined" &&
        chrome.tabs &&
        chrome.tabs.query
    ) {

        chrome.tabs.query(
            { currentWindow: true },
            function (tabs) {

                for (let i = 0; i < tabs.length; i++) {

                    // Check if tab already exists
                    const duplicate = myLeads.some(function (lead) {
                        return lead.url === tabs[i].url
                    })

                    if (duplicate) {
                        continue
                    }

                    // Add tab
                    myLeads.push({
                        url: tabs[i].url,
                        title: tabs[i].title
                    })
                }

                localStorage.setItem(
                    "myleads",
                    JSON.stringify(myLeads)
                )

                render(myLeads)
            }
        )

    } else {

        alert(
            "chrome.tabs API is not available. " +
            "This feature only works in a Chrome Extension."
        )
    }
})


// RENDER FUNCTION
function render(leads) {

    let listEl = ""

    for (let i = 0; i < leads.length; i++) {

        listEl += `
            <div>

                <a
                    target="_blank"
                    href="${leads[i].url}"
                >
                    ${leads[i].title}
                </a>

                <button
                    class="delete-btn"
                    data-url="${leads[i].url}"
                >
                    Delete
                </button>

                <button
                    class="copy-btn"
                    data-copy="${leads[i].url}"
                >
                    Copy
                </button>

            </div>
        `
    }

    // Put the generated HTML into the page
    ulEl.innerHTML = listEl


    // DELETE BUTTONS
    const deleteButtons =
        document.querySelectorAll(".delete-btn")

    deleteButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const urlToDelete =
                button.dataset.url

            deleteHistory(urlToDelete)
        })
    })


    // COPY BUTTONS
    const copyButtons =
        document.querySelectorAll(".copy-btn")

    copyButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const urlToCopy =
                button.dataset.copy

            copyURL(urlToCopy, button)
        })
    })
}


// DELETE INDIVIDUAL LEAD
function deleteHistory(urlToDelete) {

    myLeads = myLeads.filter(function (lead) {

        return lead.url !== urlToDelete

    })

    localStorage.setItem(
        "myleads",
        JSON.stringify(myLeads)
    )

    render(myLeads)
}


// COPY URL
function copyURL(url, button) {

    navigator.clipboard.writeText(url)

    button.textContent = "Copied"

    setTimeout(function () {

        button.textContent = "Copy"

    }, 1500)
}
