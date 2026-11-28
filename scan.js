// Nutrelins Product Database
const productDatabase = [
    {
        productName: "Almarai Full Fat UHT Milk 1L",
        brand: "Almarai",
        barcode: "6223001878001",
        ingredients: "UHT full fat cow milk, Vitamin D3.",
        allergens: "Milk (Lactose)",
        mayContain: "Not stated on pack"
    },
    {
        productName: "Oreo Chocolate Flavoured Creme 48g",
        brand: "Oreo (Mondelez)",
        barcode: "7622202831669",
        ingredients: "Wheat Flour, Sugar, Palm Oil, Cocoa Powder, Glucose Syrup, Corn Starch, Salt, Soya Lecithin, Vanilla.",
        allergens: "Wheat (Gluten), Soya",
        mayContain: "Cow's Milk (Lactose)"
    },
    {
        productName: "Haday Signature Superior Light Soy Sauce 500ml",
        brand: "Haday",
        barcode: "6902265504412",
        ingredients: "Water, Soybeans, Salt, Sugar, Wheat (Gluten), Flavour Enhancer (E621), Yeast Extract.",
        allergens: "Soybeans, Wheat (Gluten)",
        mayContain: "Not stated on pack"
    }
];

const startButton = document.getElementById("start-scan");
const stopButton = document.getElementById("stop-scan");
const searchButton = document.getElementById("search-barcode");
const barcodeInput = document.getElementById("barcode-input");

const resultSection = document.getElementById("result-section");
const productResult = document.getElementById("product-result");

let html5QrCode = null;


// Allergy names and synonyms
function normalizeAllergy(value) {
    const allergy = String(value).toLowerCase();

    if (allergy.includes("milk") || allergy.includes("lactose")) {
        return "milk";
    }

    if (allergy.includes("egg")) {
        return "egg";
    }

    if (allergy.includes("peanut")) {
        return "peanut";
    }

    if (allergy.includes("nut")) {
        return "tree nuts";
    }

    if (allergy.includes("wheat") || allergy.includes("gluten")) {
        return "wheat";
    }

    if (allergy.includes("soy") || allergy.includes("soya")) {
        return "soy";
    }

    if (allergy.includes("fish")) {
        return "fish";
    }

    if (allergy.includes("shellfish") || allergy.includes("shrimp")) {
        return "shellfish";
    }

    if (allergy.includes("sesame")) {
        return "sesame";
    }

    return allergy;
}


// Get saved allergies
function getUserAllergies() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("userAllergies") || "[]"
        );

        if (Array.isArray(saved)) {
            return saved.map(normalizeAllergy);
        }

        return [];
    } catch (error) {
        return [];
    }
}


// Check product allergens
function checkProduct(product) {

    const userAllergies = getUserAllergies();

    if (userAllergies.length === 0) {
        return {
            status: "NEEDS REVIEW",
            message: "Please set your allergy profile first.",
            type: "review"
        };
    }

    const productAllergens =
        normalizeAllergenText(product.allergens);

    const precautionaryAllergens =
        normalizeAllergenText(product.mayContain);

    const directMatches = userAllergies.filter(allergy =>
        productAllergens.includes(allergy)
    );

    const possibleMatches = userAllergies.filter(allergy =>
        precautionaryAllergens.includes(allergy)
    );

    if (directMatches.length > 0) {
        return {
            status: "NOT SUITABLE",
            message: "This product contains one or more of your selected allergens.",
            matches: directMatches,
            type: "danger"
        };
    }

    if (possibleMatches.length > 0) {
        return {
            status: "POTENTIAL ALLERGEN RISK",
            message: "This product may contain one or more of your selected allergens.",
            matches: possibleMatches,
            type: "warning"
        };
    }

    return {
        status: "NO MATCHING ALLERGENS DETECTED",
        message: "No matching allergens were found in the available product data. This does not guarantee that the product is safe.",
        type: "info"
    };
}
function normalizeAllergenText(text) {
    return String(text)
        .toLowerCase()
        .replace(/soya/g, "soy")
        .replace(/soybeans/g, "soy")
        .replace(/lactose/g, "milk")
        .replace(/gluten/g, "wheat")
        .replace(/wheat flour/g, "wheat");
}


// Find product using barcode
function findProduct(barcode) {

    const product = productDatabase.find(item =>
        item.barcode === barcode.trim()
    );

    if (!product) {
        productResult.innerHTML = 
            <div class="product-card">
                <div class="result-status status-review">
                    PRODUCT NOT FOUND
                </div>
                <p>
                    This barcode is not available in the Nutrelins
                    product database.
                </p>
            </div>
        ;

        resultSection.hidden = false;
        return;
    }

    displayProduct(product);
}


// Display product information
function displayProduct(product) {

    const result = checkProduct(product);

    const statusClass = {
        danger: "status-danger",
        warning: "status-warning",
        review: "status-review",
        info: "status-info"
    };

    productResult.innerHTML = 
        <div class="product-card">

            <h3>${product.productName}</h3>

            <p><strong>Brand:</strong> ${product.brand}</p>

            <p><strong>Barcode:</strong> ${product.barcode}</p>

            <p><strong>Ingredients:</strong> ${product.ingredients}</p>

            <p><strong>Allergens:</strong> ${product.allergens}</p>

            <p><strong>May Contain:</strong> ${product.mayContain}</p>

            <div class="result-status ${statusClass[result.type]}">
                ${result.status}
            </div>

            <p>${result.message}</p>

            ${
                result.matches
                ? <p><strong>Matching Allergens:</strong>
                    ${result.matches.join(", ")}
                   </p>
                : ""
            }

        </div>
    ;

    resultSection.hidden = false;

    resultSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// Start camera scanner
startButton.addEventListener("click", async () => {

    if (!window.Html5Qrcode) {
        alert("Scanner library could not be loaded. Check your internet connection.");
        return;
    }

    try {

        html5QrCode = new Html5Qrcode("reader");

        await html5QrCode.start(
            { facingMode: "environment" },
            {
                fps: 10,
                qrbox: {
                    width: 250,
                    height: 150
                }
            },

            async (decodedText) => {

                await stopScanner();

                barcodeInput.value = decodedText;

                findProduct(decodedText);
            }
        );

        startButton.hidden = true;
        stopButton.hidden = false;

    } catch (error) {

        alert("Camera could not start. Please allow camera access or enter the barcode manually.");

        console.error(error);
    }
});


// Stop camera scanner
async function stopScanner() {

    if (html5QrCode && html5QrCode.isScanning) {

        await html5QrCode.stop();

        html5QrCode.clear();
    }

    startButton.hidden = false;
    stopButton.hidden = true;
}


stopButton.addEventListener("click", stopScanner);


// Manual barcode search
searchButton.addEventListener("click", () => {

    const barcode = barcodeInput.value.trim();

    if (!barcode) {
        alert("Please enter a barcode first.");
        return;
    }

    findProduct(barcode);
});


// Allow Enter key to search
barcodeInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        searchButton.click();
    }

});