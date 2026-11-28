// =================================
// Welcome Page
// =================================

const startButton = document.getElementById("get-started");

if (startButton) {

    startButton.addEventListener("click", function() {

        window.location.href = "profile.html";

    });

}


// =================================
// Profile Page
// =================================

const profileForm = document.getElementById("profile-form");

if (profileForm) {

    profileForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name = document.getElementById("user-name").value.trim();
        const age = document.getElementById("user-age").value;

        localStorage.setItem("userName", name);
        localStorage.setItem("userAge", age);

        window.location.href = "allergy.html";

    });

}


// =================================
// Allergy Page
// =================================

const allergyForm = document.getElementById("allergy-form");

if (allergyForm) {

    const noAllergy = document.getElementById("no-allergy");

    const allergyCheckboxes = document.querySelectorAll(
        'input[name="allergy"]'
    );

    if (noAllergy) {

        noAllergy.addEventListener("change", function() {

            if (this.checked) {

                allergyCheckboxes.forEach(box => {
                    box.checked = false;
                });

            }

        });

    }

    allergyCheckboxes.forEach(box => {

        box.addEventListener("change", function() {

            if (this.checked && noAllergy) {

                noAllergy.checked = false;

            }

        });

    });

    allergyForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const selectedAllergies = [];

        allergyCheckboxes.forEach(box => {

            if (box.checked) {
                selectedAllergies.push(box.value);
            }

        });

        const other = document
            .getElementById("other-allergy").value.trim();

        if (other) {
            selectedAllergies.push(other);
        }

        if (selectedAllergies.length === 0 && !noAllergy.checked) {

            alert("Please select an option before continuing.");
            return;

        }

        localStorage.setItem(
            "userAllergies",
            JSON.stringify(selectedAllergies)
        );

        localStorage.setItem(
            "hasNoKnownAllergies",
            noAllergy.checked
        );


        window.location.href = "preferences.html";

    });

}


// =================================
// Preferences Page
// =================================

const preferencesForm = document.getElementById("preferences-form");

if (preferencesForm) {

    preferencesForm.addEventListener("submit", function(event) {

        event.preventDefault();

        // Foods the user likes

        const selectedLikes = [];

        document.querySelectorAll('input[name="likes"]:checked')
            .forEach(box => {

                selectedLikes.push(box.value);

            });


        // Foods the user dislikes

        const dislikedFoods = document
            .getElementById("disliked-foods")
            .value.trim();


        // Nutrition Goal

        const selectedGoal = document.querySelector(
            'input[name="nutrition-goal"]:checked'
        );

        const nutritionGoal = selectedGoal
            ? selectedGoal.value
            : "Balanced Diet";


        // Save all preferences

        localStorage.setItem(
            "userLikes",
            JSON.stringify(selectedLikes)
        );

        localStorage.setItem(
            "userDislikes",
            dislikedFoods
        );

        localStorage.setItem(
            "nutritionGoal",
            nutritionGoal
        );


        // Move to next page

        window.location.href = "home.html";

    });

}