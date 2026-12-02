// ==========================================
// ARONEE TOURS & TRAVELS
// Guest Voucher
// guestVoucher.js
// ==========================================
// ==========================================
// VOUCHER BRAND CONFIGURATION
// ==========================================

const voucherBrands = {

    Aronee: {
        companyName: "ARONEE TOURS & TRAVELS PVT. LTD",
        introName: "Aronee Tours & Travels Pvt. Ltd.",
        logo: "logo.png",
        address: `
            Ansariya Complex<br>
            Main Bazar,Nileshwar<br>
            Kasaragod,Kerala - 671314<br>
            ☎ +91 9072219555<br>
            ✉ info@aronee.com
        `,
        policyName: "ARONEE TOURS & TRAVELS",
        policyPhone: "9072219555",
        policyEmail: "aroneepltd@gmail.com",
        policyWebsite: "aronee.com",
        policyThankYou: "Thank you for choosing Aronee Tours & Travels."
    },

    KBH: {
        companyName: "KERALA BEKAL HOUSEBOAT",
        introName: "Kerala Bekal Houseboat",
        logo: "kbh-logo.png",
        address: `
            MALABAR INNOVATION ENTREPRENEURSHIP<br>
            ZONE, MANGATTUPARAMBA, NEAR KANNUR<br>
            UNIVERSITY CAMPUS, KALLIASSERI<br>
            Kannur, Kerala - 670567
        `,
        policyName: "KERALA BEKAL HOUSEBOAT NILESHWAR",
        policyPhone: "9846957999",
        policyEmail: "keralabekalhouseboat@gmail.com",
        policyWebsite: "keralabekalhouseboat.com",
        policyThankYou: "Thank you for choosing Kerala Bekal Houseboat Nileshwar."
    },

    Nileshwar: {
        companyName: "NILESHWAR HOUSEBOAT",
        introName: "Nileshwar Houseboat",
        logo: "nileshwar-logo.png",
        address: `
            Houseboat Terminal<br>
            Kottapuram, Nileshwar<br>
            Kerala - 671314
        `,
        policyName: "NILESHWAR HOUSEBOAT",
        policyPhone: "9072219555",
        policyEmail: "info@aronee.com",
        policyWebsite: "nileshwarhouseboat.com",
        policyThankYou: "Thank you for choosing Nileshwar Houseboat."
    }

};document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // GET SAVED BOOKING
    // ==========================================

    const bookingData = localStorage.getItem("selectedBooking");

    if (!bookingData) {
        alert("No booking data found.");
        return;
    }

    const booking = JSON.parse(bookingData);

    console.log("Guest Voucher Booking:", booking);
// ==========================================
// APPLY VOUCHER BRAND
// ==========================================

const selectedBrand =
    voucherBrands[booking.voucherBrand] ||
    voucherBrands.Aronee;

document.getElementById("voucherLogo").src =
    selectedBrand.logo;

document.getElementById("voucherCompanyName").textContent =
    selectedBrand.companyName;

document.getElementById("voucherAddress").innerHTML =
    selectedBrand.address;

document.getElementById("voucherCompanyIntro").textContent =
    selectedBrand.introName;

document.getElementById("voucherFooterCompany").textContent =
    selectedBrand.companyName;
    // ==========================================
// CANCELLATION POLICY BRAND DETAILS
// ==========================================

setValue("policyBrandName", selectedBrand.policyName);
setValue("policyPhone", selectedBrand.policyPhone);
setValue("policyEmail", selectedBrand.policyEmail);
setValue("policyWebsite", selectedBrand.policyWebsite);
setValue("policyThankYou", selectedBrand.policyThankYou);
// ==========================================
    
// HEADER GUEST NAME & CUSTOMER ID
// ==========================================

const guestPrefix = booking.guestPrefix || "";
const guestName = booking.guestName || "";

const fullGuestName =
    guestPrefix
        ? guestPrefix + " " + guestName
        : guestName;

setValue(
    "guestName",
    fullGuestName
);

setValue(
    "customerId",
    booking.customerId || ""
);
    // ==========================================
    // FORMAT MONEY
    // ==========================================

    function money(value) {

        const amount = parseFloat(value) || 0;

        return "₹ " + amount.toLocaleString("en-IN");
    }


    // ==========================================
    // FORMAT DATE
    // ==========================================

    function formatDate(dateString) {

        if (!dateString) return "";

        const months = [
            "January", "February", "March", "April",
            "May", "June", "July", "August",
            "September", "October", "November", "December"
        ];

        const date = new Date(dateString);

        return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
    }


    // ==========================================
    // GUEST INFORMATION
    // ==========================================

setValue(
    "guestNameDisplay",
    fullGuestName
);

    setValue(
        "mobileDisplay",
        booking.mobile || ""
    );

    setValue(
        "cruiseDateDisplay",
        formatDate(booking.cruiseDate)
    );


    // ==========================================
    // TOTAL PAX
    // ==========================================

    let paxText = [];

    const adults = parseInt(booking.adults) || 0;
    const children = parseInt(booking.children) || 0;
    const kids = parseInt(booking.kids) || 0;

    if (adults > 0) {
        paxText.push(
            `${adults} Adult${adults > 1 ? "s" : ""}`
        );
    }

    if (children > 0) {
        paxText.push(
            `${children} Child${children > 1 ? "ren" : ""}`
        );
    }

    if (kids > 0) {
        paxText.push(
            `${kids} Kid${kids > 1 ? "s" : ""}`
        );
    }

    setValue(
        "totalPaxDisplay",
        paxText.join(" and ")
    );


    // ==========================================
    // HOUSEBOAT TYPE
    // ==========================================

    setValue(
        "houseboatTypeDisplay",
        booking.houseboatType || ""
    );


    // ==========================================
    // PACKAGE DETAILS
    // ==========================================

    setValue(
        "package",
        booking.package || ""
    );

    setValue(
        "checkInPoint",
        booking.checkInPoint || ""
    );

    setValue(
        "checkInTime",
        booking.checkIn || ""
    );

    setValue(
        "checkOutTime",
        booking.checkOut || ""
    );


    // ==========================================
    // FOOD MENU
    // ==========================================

    const foodMenuElement =
        document.getElementById("foodMenu");

    if (foodMenuElement) {

        foodMenuElement.innerHTML =
            (booking.foodMenu || "").replace(/\n/g, "<br>");

    }

    // ==========================================
    // SPECIAL NOTE
    // ==========================================

    const specialNoteElement =
        document.getElementById("specialNote");

    if (specialNoteElement) {
        const specialNote = booking.specialNote || "";

        specialNoteElement.textContent = specialNote;

        const specialNoteSection =
            document.getElementById("specialNoteSection");

        if (specialNoteSection) {
            specialNoteSection.style.display =
                specialNote.trim() ? "block" : "none";
        }
    }


    // ==========================================
    // TAXI DETAILS
    // ==========================================

    const taxiSection =
        document.getElementById("taxiVoucherSection");

    if (
        taxiSection &&
        booking.taxiRequired === "Yes"
    ) {

        taxiSection.style.display = "block";

        setValue(
            "voucherTaxiVehicleType",
            booking.taxiVehicleType || ""
        );

        setValue(
            "voucherTaxiPackageDetails",
            booking.taxiItinerary || ""
        );

        setValue(
            "voucherTaxiAmount",
            money(booking.taxiAmount)
        );

    } else if (taxiSection) {

        taxiSection.style.display = "none";

    }


    // ==========================================
    // ACCOMMODATION DETAILS
    // ==========================================

    const accommodationSection =
        document.getElementById("accommodationVoucherSection");

    if (
        accommodationSection &&
        booking.accommodationRequired === "Yes"
    ) {

        accommodationSection.style.display = "block";

        setValue(
            "voucherAccommodationType",
            booking.accommodationType || ""
        );

        setValue(
            "voucherAccommodationProperty",
            booking.accommodationProperty || ""
        );

        setValue(
            "voucherAccommodationCheckIn",
            booking.accommodationCheckIn || ""
        );

        setValue(
            "voucherAccommodationCheckOut",
            booking.accommodationCheckOut || ""
        );

        setValue(
            "voucherAccommodationNights",
            booking.accommodationNights || ""
        );

        setValue(
            "voucherAccommodationItinerary",
            booking.accommodationItinerary || ""
        );

    } else if (accommodationSection) {

        accommodationSection.style.display = "none";

    }

   
    // ==========================================
    // PAYMENT DETAILS
    // ==========================================

    const packageAmount =
        parseFloat(booking.packageAmount) || 0;
const taxAmount = parseFloat(booking.taxAmount) || 0;
    
    const taxiAmount =
        booking.taxiRequired === "Yes"
            ? parseFloat(booking.taxiAmount) || 0
            : 0;

    const accommodationAmount =
        booking.accommodationRequired === "Yes"
            ? parseFloat(booking.accommodationAmount) || 0
            : 0;

    const houseboatAdvance =
        parseFloat(booking.advanceReceived) || 0;

    const taxiAdvance =
        booking.taxiRequired === "Yes"
            ? parseFloat(booking.taxiAdvance) || 0
            : 0;

    const accommodationAdvance =
        booking.accommodationRequired === "Yes"
            ? parseFloat(booking.accommodationAdvance) || 0
            : 0;

    // Total of all selected services
   const totalAmount = packageAmount + taxAmount + taxiAmount + accommodationAmount;

    // Total advance received
    const totalAdvance =
        houseboatAdvance +
        taxiAdvance +
        accommodationAdvance;

    // Final balance
    const finalBalance =
        totalAmount - totalAdvance;

    // Package Amount
    setValue("packageAmount", money(packageAmount));
// Tax
setValue("taxAmount", money(taxAmount));

const taxLine = document.getElementById("taxLine");

if (taxLine) {
    taxLine.style.display = taxAmount > 0 ? "grid" : "none";
}
    // Taxi Charges
    const taxiChargesLine =
        document.getElementById("taxiChargesLine");

    if (taxiChargesLine && booking.taxiRequired === "Yes" && taxiAmount > 0) {

        taxiChargesLine.style.display = "block";
        setValue("taxiCharges", money(taxiAmount));

    } else if (taxiChargesLine) {

        taxiChargesLine.style.display = "none";

    }

    // Accommodation Charges
    const accommodationChargesLine =
        document.getElementById("accommodationChargesLine");

    if (
        accommodationChargesLine &&
        booking.accommodationRequired === "Yes" &&
        accommodationAmount > 0
    ) {

        accommodationChargesLine.style.display = "block";
        setValue("accommodationCharges", money(accommodationAmount));

    } else if (accommodationChargesLine) {

        accommodationChargesLine.style.display = "none";

    }

    // Total Amount
    setValue("totalAmount", money(totalAmount));

    // Show Total Amount when either additional service is used
    const totalAmountLine =
        document.getElementById("totalAmountLine");

    if (totalAmountLine) {

        totalAmountLine.style.display =
            (taxiAmount > 0 || accommodationAmount > 0)
                ? "block"
                : "none";

    }

    // Advance Received
    setValue("advance", money(totalAdvance));

    // Payment Modes
    let paymentModes = [];

    if (houseboatAdvance > 0 && booking.advanceMode) {
        paymentModes.push(booking.advanceMode);
    }

    if (taxiAdvance > 0 && booking.taxiPaymentMode) {
        paymentModes.push(booking.taxiPaymentMode);
    }

    if (accommodationAdvance > 0 && booking.accommodationPaymentMode) {
        paymentModes.push(booking.accommodationPaymentMode);
    }

    setValue("advanceMode", paymentModes.join(" / "));

    // Balance Amount
    setValue("balance", money(finalBalance));

    // ==========================================
    // PACKAGE INSTRUCTIONS & TERMS
    // ==========================================

    loadPackageDetails(booking.package);

});
// ==========================================
// Set HTML
// ==========================================

function setValue(id, value) {

    let element = document.getElementById(id);

    if (element) {

        element.textContent = value;

    }

}
// ==========================================
// Load Package Instructions
// ==========================================

function loadPackageDetails(packageName){

    let instructions = [];
    let terms = [];

    switch(packageName){

        // ===============================
        // DAY & NIGHT CRUISE
        // ===============================

        case "Day Night Cruise":

            instructions = [

                "Cruising is available from 11:00 AM to 6:30 PM.",

                "Morning cruise is available from 7:15 AM to 8:15 AM.",

                "Air conditioning is available from 9:00 PM to 6:00 AM.",

                "Food menu and cooking oil preferences will be confirmed after advance payment.",

                "Any extra food items or arrangements should be informed before departure.",

                "Television is not available on the houseboat.",

                "Music system with mic is available. Kindly keep the volume low after 9:30 PM.",

                "Smoking is strictly prohibited inside the houseboat."

            ];

            terms = [

                "Late check-in may reduce cruising time.",

                "Cruising after 6:30 PM is restricted as per local regulations.",

                "After cruising hours, the houseboat will remain anchored.",

                "Cruise operation is subject to weather conditions.",

                "100% refund will be provided if the cruise is cancelled due to bad weather."

            ];

        break;

        // ===============================
        // OVERNIGHT CRUISE
        // ===============================

        case "Overnight Cruise":

    instructions = [

        "Balance payment must be completed at check-in.",

        "Evening Cruise: 5:00 PM – 6:30 PM.",

        "Morning Cruise: 7:00 AM – 8:00 AM.",

        "Air conditioning is available from 9:00 PM to 6:00 AM.",

        "Special dishes can be arranged if informed at least 2 days in advance (extra charges apply).",

        "Television is not available on the houseboat.",

        "Music system with microphone is available.",

        "Smoking is strictly prohibited."

    ];

           terms = [

    "Cruise will start as per schedule.",

    "Management is not responsible for delays caused by late arrival.",

    "After cruising hours, the houseboat will remain anchored at the designated jetty.",

    "Houseboats have limited facilities. Please do not compare them with hotels.",

    "Cruise operation depends on weather conditions.",

    "Weather-related cancellations are refundable."

];

        break;

        // ===============================
        // DINNER CRUISE
        // ===============================

        case "Dinner Cruise":

            instructions = [

                "Cruise starts at 5:00 PM.",

                "AC is not included. Extra charges apply if required.",

                "Food menu and cooking oil preferences will be confirmed after advance payment.",

                "Music system with microphone is available.",

                "Smoking is strictly prohibited."

            ];

            terms = [

                "Late check-in may reduce cruising time.",

                "Cruising is permitted only until 6:30 PM.",

                "After cruising, the houseboat will remain anchored.",

                "Cruise operation depends on weather conditions.",

                "Weather-related cancellations are 100% refundable."

            ];

        break;

        // ===============================
        // LUNCH CRUISE
        // ===============================

        case "Lunch Cruise":

            instructions = [

                "Special dishes can be arranged with 2 days' prior notice.",

                "AC is not available during cruising."

            ];

            terms = [

                "Balance payment must be completed at check-in.",

                "Houseboats have limited facilities.",

                "Cruise operation depends on weather.",

                "Weather cancellations are refundable.",

                "Smoking is prohibited."

            ];

        break;

        // ===============================
        // DAY CRUISE
        // ===============================

        case "Day Cruise":

            instructions = [

                "A 1–2 hour lunch break will be provided.",

                "Special dishes can be arranged with 2 days' prior notice.",

                "AC is not available during cruising."

            ];

            terms = [

                "Houseboats have limited facilities.",

                "Cruise operation depends on weather conditions.",

                "Weather-related cancellations are refundable.",

                "Television is not available.",

                "Music system with microphone is available.",

                "Smoking is prohibited."

            ];

        break;

        // ===============================
        // SUNSET / 1 HR / 2 HR
        // ===============================

        case "Sunset Cruise":
        case "1 Hour Cruise":
        case "2 Hour Cruise":

            instructions = [

                "Balance payment must be completed before boarding.",

                "Special dishes require 2 days' prior notice.",

                "Please inspect the houseboat before departure.",

                "Music system with microphone is available."

            ];

            terms = [

                "Late arrival may reduce cruising time.",

                "Cruise operation depends on weather conditions.",

                "Weather-related cancellations are 100% refundable.",

                "No refund will be provided after completion of the cruise.",

                "Smoking is prohibited."

            ];

        break;

    }

    let instructionHTML = "";

    instructions.forEach(function(item){

        instructionHTML += `<li>${item}</li>`;

    });

    document.getElementById("instructionList").innerHTML = instructionHTML;

    let termsHTML = "";

    terms.forEach(function(item){

        termsHTML += `<li>${item}</li>`;

    });

    document.getElementById("termsList").innerHTML = termsHTML;

}

// ==========================================
// PRINT VOUCHER + CANCELLATION POLICY
// ==========================================



async function printVoucher() {

    const booking = JSON.parse(
        localStorage.getItem("selectedBooking")
    );

    if (!booking) {
        alert("Booking data not found.");
        return;
    }

    if (typeof html2pdf === "undefined") {
        alert("PDF library not loaded. Please try again.");
        return;
    }

    const bookingId = booking.bookingId || "Voucher";

    const guestName = (booking.guestName || "Guest")
        .replace(/[\\/:*?"<>|]/g, "_");

    const fileName = `${bookingId}-${guestName}.pdf`;

    const voucherPage = document.querySelector(".voucher");
    const policyPage = document.querySelector(".cancellationPolicyPage");

    if (!voucherPage || !policyPage) {
        alert("Voucher or cancellation policy page not found.");
        return;
    }

    const element = document.createElement("div");
    element.className = "pdfDocument";

    // Add voucher without any footer
    const voucherClone = voucherPage.cloneNode(true);
    const oldFooter = voucherClone.querySelector(".footer");

    if (oldFooter) {
        oldFooter.remove();
    }

    element.appendChild(voucherClone);

    // Add cancellation policy
    const policyClone = policyPage.cloneNode(true);

    // Add the green footer at the end of cancellation policy
    const footer = document.createElement("div");
    footer.className = "footer";

    footer.innerHTML = `
        <b id="voucherFooterCompany">
            ARONEE TOURS & TRAVELS PVT. LTD.
        </b>
        <br>
        Thank you for choosing us.
        We wish you a memorable cruise.
    `;

    policyClone.appendChild(footer);

    element.appendChild(policyClone);

    const opt = {
        margin: 0,
        filename: fileName,

        image: {
            type: "jpeg",
            quality: 1
        },

        html2canvas: {
            scale: 2,
            useCORS: true,
            scrollY: 0,
            backgroundColor: "#ffffff"
        },

        jsPDF: {
            unit: "mm",
            format: "a4",
            orientation: "portrait"
        },

        pagebreak: {
            mode: ["css", "legacy"]
        }
    };

    try {
        await html2pdf()
            .set(opt)
            .from(element)
            .save();

    } catch (error) {
        console.error("PDF generation error:", error);
        alert("Unable to generate PDF. Please try again.");
    }
}
function closeVoucher() {
    window.close();
}

// Make functions available to HTML buttons
window.printVoucher = printVoucher;
window.closeVoucher = closeVoucher;
