import { db } from "./firebase.js";
import {
    collection,
    addDoc,
    getDoc,
    getDocs,
    deleteDoc,
    updateDoc,
    doc,
    runTransaction
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";
// ============================================
// ARONEE HOUSEBOAT BOOKING MANAGEMENT SYSTEM
// Version 2.0
// ============================================
// Auto Numbers
let bookingNo = 1;
let customerNo = 1;
let receiptNo = 1;
let currentBookings = [];
// Pagination: show 10 bookings per page
let currentPage = 1;
let BOOKINGS_PER_PAGE = 10;
// ======================================
// LOCAL STORAGE FUNCTIONS
// ======================================
// Get all bookings
async function getBookings() {
    const querySnapshot = await getDocs(collection(db, "bookings"));
    let bookings = [];
    querySnapshot.forEach((docSnap) => {
        bookings.push({
            firebaseId: docSnap.id,
            ...docSnap.data()
        });
    });
    bookings.sort((a, b) => {
        if (!a.bookingDate) return 1;
        if (!b.bookingDate) return -1;
        return b.bookingDate.localeCompare(a.bookingDate);
    });
    return bookings;
}
// Save all bookings
function saveBookings(bookings) {
    // Firebase version
    // No longer used
}
// Load bookings into table
// ==========================================
// ADDITIONAL SERVICES FUNCTIONS
// ==========================================
window.toggleTaxiSection = function () {
    const required = document.getElementById("taxiRequired").value;
    const section = document.getElementById("taxiSection");
    if (required === "Yes") {
        section.style.display = "block";
    } else {
        section.style.display = "none";
    }
};
window.toggleAccommodationSection = function () {
    const required = document.getElementById("accommodationRequired").value;
    const section = document.getElementById("accommodationSection");
    if (required === "Yes") {
        section.style.display = "block";
    } else {
        section.style.display = "none";
    }
};
window.calculateTaxiBalance = function () {
    const amount =
        parseFloat(document.getElementById("taxiAmount").value) || 0;
    const advance =
        parseFloat(document.getElementById("taxiAdvance").value) || 0;
    const balance = amount - advance;
    document.getElementById("taxiBalance").value =
        balance >= 0 ? balance.toFixed(2) : "0.00";
};
window.calculateAccommodationNights = function () {
    const checkIn =
        document.getElementById("accommodationCheckIn").value;
    const checkOut =
        document.getElementById("accommodationCheckOut").value;
    if (!checkIn || !checkOut) {
        document.getElementById("accommodationNights").value = "";
        return;
    }
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const difference =
        (end - start) / (1000 * 60 * 60 * 24);
    document.getElementById("accommodationNights").value =
        difference > 0 ? difference : 0;
};

window.calculateAccommodationBalance = function () {

    const amount =
        Number(document.getElementById("accommodationAmount").value) || 0;

    const tax =
        Number(document.getElementById("accommodationTax").value) || 0;

    const advance =
        Number(document.getElementById("accommodationAdvance").value) || 0;

    const totalTariff = amount + tax;

    document.getElementById("accommodationTotalTariff").value =
        totalTariff.toFixed(2);

    const balance = Math.max(totalTariff - advance, 0);

    document.getElementById("accommodationBalance").value =
        balance.toFixed(2);
};
async function loadBookings() {
    const tbody = document.querySelector("#bookingTable tbody");

    if (!tbody) {
        console.error(
            "Booking table not found. Check the ID and tbody in index.html."
        );
        alert("Booking table not found. Please check index.html.");
        return;
    }

    try {
        tbody.innerHTML = `
            <tr>
                <td colspan="16" class="text-center">
                    Loading bookings...
                </td>
            </tr>
        `;

        currentBookings = await getBookings();

        console.log(
            "Firebase bookings retrieved:",
            currentBookings.length
        );
        console.log("Bookings data:", currentBookings);

        const bookings = [...currentBookings].sort((a, b) => {
            if (!a.cruiseDate) return 1;
            if (!b.cruiseDate) return -1;
            return b.cruiseDate.localeCompare(a.cruiseDate);
        });

        tbody.innerHTML = "";

        if (bookings.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="16" class="text-center">
                        No bookings found in the connected Firebase collection.
                    </td>
                </tr>
            `;
            renderBookingPage(true);
            return;
        }

        bookings.forEach(function (b) {
            const row = tbody.insertRow();
            row.dataset.firebaseId = b.firebaseId || "";

            row.onclick = function () {
                selectRow(this);
            };

            row.insertCell(0).textContent = b.customerId || "";
            row.insertCell(1).textContent = b.cruiseDate || "";
            row.insertCell(2).textContent = b.guestName || "";
            row.insertCell(3).textContent = b.mobile || "";
            row.insertCell(4).textContent = b.bookingDate || "";
            row.insertCell(5).textContent = b.package || "";
            row.insertCell(6).textContent = b.checkInPoint || "";
            row.insertCell(7).textContent = b.houseboatName || "";
            row.insertCell(8).textContent = b.houseboatType || "";
            row.insertCell(9).textContent = b.checkIn || "";
            row.insertCell(10).textContent = b.checkOut || "";
            row.insertCell(11).textContent = b.totalPax || "";
            row.insertCell(12).textContent =
                "₹ " + (b.packageAmount || 0);
            row.insertCell(13).textContent =
                "₹ " + (b.advanceReceived || 0);
            row.insertCell(14).textContent =
                "₹ " + (b.balanceAmount || 0);
            row.insertCell(15).textContent = b.advanceMode || "";
        });

        renderBookingPage(true);

    } catch (error) {
        console.error("Failed to load bookings:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="16" class="text-center text-danger">
                    Unable to load bookings. Check Firebase connection
                    and browser console.
                </td>
            </tr>
        `;

        alert(
            "Unable to load bookings from Firebase.\n\n" +
            error.message
        );
    }
}
// ======================================
// Update Next Auto Numbers
// ======================================
async function updateNextNumbers() {
    // Read the Booking Counter
    const counterRef = doc(db, "counters", "bookingCounter");
    const counterSnap = await getDoc(counterRef);
    let nextNumber = 188;
    if (counterSnap.exists()) {
        nextNumber = counterSnap.data().lastBookingNumber + 1;
    }
    // Show next Customer ID
    document.getElementById("customerId").value =
        "ARN-KBH-" + nextNumber + "-2026";
    // Receipt Number (keep your existing logic)
    let bookings = await getBookings();
    receiptNo = bookings.length + 1;
    generateReceiptNo();
    // Booking ID is generated only on Save
    document.getElementById("bookingId").value =
        "Auto Generated on Save";
}// ======================================
// Convert 12-hour time to minutes
// Example: 5:30 PM -> 1050
// ======================================
// ======================================
// Convert Time into Minutes
// Example:
// 5:30 PM -> 1050
// 10:00 AM -> 600
// ======================================
function timeToMinutes(time){
    if(!time) return -1;
    time = time.trim().toUpperCase();
    // Replace . with :
    time = time.replace(".", ":");
    // Match:
    // 5 PM
    // 5:30 PM
    // 10 AM
    // 10:00 AM
let match = time.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/);
    if(!match){
    return -1;
}
    let hour = parseInt(match[1]);
    let minute = parseInt(match[2] || "0");
    let period = match[3];
    if(period=="PM" && hour!=12){
        hour += 12;
    }
    if(period=="AM" && hour==12){
        hour = 0;
    }
    return hour*60+minute;
}
// ======================================
// Check Houseboat Availability
// ======================================
    // ======================================
// Houseboat Availability Check
// ======================================

// ======================================
// HOUSEBOAT AVAILABILITY CHECK
// ======================================
function checkAvailability() {
    let table = document.getElementById("bookingTable");
    let boat = document.getElementById("houseboatName").value.trim();
    let date = document.getElementById("cruiseDate").value.trim();
    let checkInValue = document.getElementById("checkIn").value.trim();
    let checkOutValue = document.getElementById("checkOut").value.trim();
    console.log("New Houseboat:", boat);
    console.log("New Cruise Date:", date);
    console.log("New Check In:", checkInValue);
    console.log("New Check Out:", checkOutValue);
    // Convert new booking time to minutes
    let newIn = timeToMinutes(checkInValue);
    let newOut = timeToMinutes(checkOutValue);
    // Invalid time
    if (newIn === -1 || newOut === -1) {
        return false;
    }
   // ======================================
// CHECK-IN / CHECK-OUT TIME
// Allow overnight bookings
// Example: 5 PM → 8:30 AM
// ======================================
if (newOut === newIn) {
    alert(
        "❌ INVALID TIME\n\n" +
        "Check-out time cannot be the same as Check-in time."
    );
    return false;
}
    // ======================================
    // CHECK EXISTING BOOKINGS
    // ======================================
    for (let i = 1; i < table.rows.length; i++) {
        let row = table.rows[i];
        // ==================================
        // CORRECT TABLE COLUMNS
        // ==================================
        let rowBoat = row.cells[7].innerHTML.trim();
        let rowDate = row.cells[1].innerHTML.trim();
        let oldCheckIn = row.cells[9].innerHTML.trim();
        let oldCheckOut = row.cells[10].innerHTML.trim();
        console.log("Existing Booking");
        console.log("Houseboat:", rowBoat);
        console.log("Cruise Date:", rowDate);
        console.log("Check In:", oldCheckIn);
        console.log("Check Out:", oldCheckOut);
        // ==================================
        // SAME HOUSEBOAT + SAME DATE
        // ==================================
        if (rowBoat === boat && rowDate === date) {
            let oldIn = timeToMinutes(oldCheckIn);
            let oldOut = timeToMinutes(oldCheckOut);
            // Ignore invalid existing times
            if (oldIn === -1 || oldOut === -1) {
                continue;
            }
            // ==================================
            // TIME OVERLAP CHECK
            // ==================================
            if (newIn < oldOut && newOut > oldIn) {
                alert(
                    "❌ HOUSEBOAT ALREADY BOOKED\n\n" +
                    "Guest : " +
                    row.cells[2].innerHTML +
                    "\nBooking ID : " +
                    row.cells[0].innerHTML +
                    "\nHouseboat : " +
                    boat +
                    "\nDate : " +
                    date +
                    "\nExisting Time : " +
                    oldCheckIn +
                    " - " +
                    oldCheckOut +
                    "\n\nPlease choose another houseboat or time."
                );
                return false;
            }
        }
    }
    // ======================================
    // HOUSEBOAT AVAILABLE
    // ======================================
    return true;
}// Selected table row
let selectedRow = null;
// ------------------------
// Initialize
// ------------------------
document.addEventListener("DOMContentLoaded", async function () {
    await loadBookings();
    await updateDashboard();
    await updateNextNumbers();
    setToday();
    // =========================
    // SAFE EVENT LISTENERS
    // =========================
    let adults = document.getElementById("adults");
    let children = document.getElementById("children");
    let kids = document.getElementById("kids");
    if (adults) adults.addEventListener("input", calculateTotalPax);
    if (children) children.addEventListener("input", calculateTotalPax);
    if (kids) kids.addEventListener("input", calculateTotalPax);
    let packageAmount = document.getElementById("packageAmount");
    let advanceReceived = document.getElementById("advanceReceived");
    if (packageAmount) packageAmount.addEventListener("input", calculateBalance);
    if (advanceReceived) advanceReceived.addEventListener("input", calculateBalance);
document.getElementById("adults").value = "";
document.getElementById("children").value = "";
document.getElementById("kids").value = "";
document.getElementById("packageAmount").value = "";
document.getElementById("advanceReceived").value = "";
});
// ------------------------
// Booking ID
// ------------------------
async function generateBookingID() {
    const counterRef = doc(db, "counters", "bookingCounter");
    const bookingNumber = await runTransaction(db, async (transaction) => {
        const counterDoc = await transaction.get(counterRef);
        let lastNumber = 187;      // Start before 188
        if (counterDoc.exists()) {
            lastNumber = counterDoc.data().lastBookingNumber;
        }
        const newNumber = lastNumber + 1;
        transaction.set(counterRef, {
            lastBookingNumber: newNumber
        });
        return newNumber;
    });
    return "BKID/" + bookingNumber + "/26-27";
}
// ------------------------
// Customer ID
// ------------------------
function generateCustomerID(){
    document.getElementById("customerId").value=
    "CUS"+customerNo.toString().padStart(4,"0");
}
// ------------------------
// Receipt Number
// ------------------------
function generateReceiptNo(){
    document.getElementById("receiptNo").value=
    "RC"+receiptNo.toString().padStart(5,"0");
}
// ------------------------
// Today's Date
// ------------------------
function setToday(){
    let today=new Date().toISOString().split("T")[0];
    document.getElementById("bookingDate").value=today;
}
// ------------------------
// Total Pax
// ------------------------
function calculateTotalPax(){
    let adults=parseInt(document.getElementById("adults").value)||0;
    let children=parseInt(document.getElementById("children").value)||0;
    let kids=parseInt(document.getElementById("kids").value)||0;
    document.getElementById("totalPax").value=
    adults+children+kids;
}
// ------------------------
// PAYMENT CALCULATION
// ------------------------

function calculateBalance() {

    const packageAmount =
        Number(document.getElementById("packageAmount").value) || 0;

    const taxAmount =
        Number(document.getElementById("taxAmount").value) || 0;

    const houseboatAdvance =
        Number(document.getElementById("advanceReceived").value) || 0;

    const taxiRequired =
        document.getElementById("taxiRequired").value === "Yes";

    const taxiAmount = taxiRequired
        ? Number(document.getElementById("taxiAmount").value) || 0
        : 0;

    const taxiAdvance = taxiRequired
        ? Number(document.getElementById("taxiAdvance").value) || 0
        : 0;

    // Houseboat balance
    const houseboatBalance = Math.max(
        packageAmount + taxAmount - houseboatAdvance,
        0
    );

    document.getElementById("balanceAmount").value =
        houseboatBalance.toFixed(2);

    // Main booking total: Houseboat + Tax + Taxi ONLY
    const totalAmount =
        packageAmount + taxAmount + taxiAmount;

    document.getElementById("totalAmount").value =
        totalAmount.toFixed(2);

    // Main booking balance: Houseboat + Taxi ONLY
    const totalBalance = Math.max(
        totalAmount - houseboatAdvance - taxiAdvance,
        0
    );

    document.getElementById("totalBalance").value =
        totalBalance.toFixed(2);
}
// ======================================
// AUTOMATIC TAX CALCULATION (5%)
// ======================================

function calculateTaxAndBalance() {

    const packageAmount =
        Number(document.getElementById("packageAmount").value) || 0;

    const taxAmount = packageAmount * 0.05;

    document.getElementById("taxAmount").value =
        taxAmount.toFixed(2);

    calculateBalance();
}
// ======================================
// Mobile Number Validation
// ======================================
function validateMobile() {
    let mobile = document.getElementById("mobile");
    // Allow only + at the beginning and digits
    mobile.value = mobile.value.replace(/(?!^\+)[^\d]/g, "");
    // Ensure only one + at the beginning
    if (mobile.value.indexOf("+") > 0) {
        mobile.value = mobile.value.replace(/\+/g, "");
    }
    // Maximum 15 digits (excluding +) as per international standard
    let digits = mobile.value.replace(/\D/g, "");
    if (digits.length > 15) {
        alert("Mobile number can contain a maximum of 15 digits.");
        if (mobile.value.startsWith("+")) {
            mobile.value = "+" + digits.substring(0, 15);
        } else {
            mobile.value = digits.substring(0, 15);
        }
        mobile.focus();
    }
}
// ------------------------
// Booking Status
// ------------------------

function bookingStatusChanged() {
    const status = document.getElementById("bookingStatus").value;

    const cancellationFields = document.getElementById("cancellationFields");
    const postponementFields = document.getElementById("postponementFields");

    cancellationFields.style.display =
        status === "Cancelled" ? "flex" : "none";

    postponementFields.style.display =
        status === "Postponed" ? "flex" : "none";
}
// ======================================
// CUSTOMISED HOUSEBOAT TYPE
// ======================================
function toggleCustomHouseboatType() {
    const houseboatType =
        document.getElementById("houseboatType").value;
    const section =
        document.getElementById("customHouseboatTypeSection");
    const input =
        document.getElementById("customHouseboatType");
    if (houseboatType === "Customised") {
        section.style.display = "block";
        input.focus();
    } else {
        section.style.display = "none";
        input.value = "";
    }
}
function toggleCustomHouseboatName() {
    const select = document.getElementById("houseboatName");
    const section = document.getElementById("customHouseboatNameSection");
    const input = document.getElementById("customHouseboatName");
    if (select.value === "Others") {
        section.style.display = "block";
    } else {
        section.style.display = "none";
        input.value = "";
    }
}
// ======================================
// CUSTOMISED PACKAGE
// ======================================
function toggleCustomPackageType() {
    const packageType =
        document.getElementById("package").value;
    const section =
        document.getElementById("customPackageSection");
    const input =
        document.getElementById("customPackage");
    if (packageType === "Customised") {
        section.style.display = "block";
        input.focus();
    } else {
        section.style.display = "none";
        input.value = "";
    }
}
// ============================================
// SAVE BOOKING
// ============================================
window.validateMobile = validateMobile;
async function saveBooking() {
    // Validation
    if(document.getElementById("guestName").value.trim()==""){
        alert("Please enter Guest Name.");
        document.getElementById("guestName").focus();
        return;
}
    if(document.getElementById("mobile").value.trim()==""){
        alert("Please enter Mobile Number.");
        document.getElementById("mobile").focus();
        return;
    }
    if(document.getElementById("cruiseDate").value==""){
        alert("Please select Cruise Date.");
        document.getElementById("cruiseDate").focus();
        return;
    }
    if(document.getElementById("package").value==""){
        alert("Please select Package.");
        document.getElementById("package").focus();
        return;
    }
// ======================================
// CUSTOMISED PACKAGE VALIDATION
// ======================================
if (
    document.getElementById("package").value === "Customised" &&
    document.getElementById("customPackage").value.trim() === ""
) {
    alert("Please enter the Customised Package.");
    document.getElementById("customPackage").focus();
    return;
}    if(document.getElementById("houseboatName").value==""){
        alert("Please select Houseboat.");
        document.getElementById("houseboatName").focus();
        return;
    }
    // ======================================
// CUSTOMISED HOUSEBOAT TYPE VALIDATION
// ======================================
if (
    document.getElementById("houseboatType").value === "Customised" &&
    document.getElementById("customHouseboatType").value.trim() === ""
) {
    alert("Please enter the Customised Houseboat Type.");
    document.getElementById("customHouseboatType").focus();
    return;
}
if (
    document.getElementById("houseboatName").value === "Others" &&
    document.getElementById("customHouseboatName").value.trim() === ""
) {
    alert("Please enter the Houseboat Name(s).");
    document.getElementById("customHouseboatName").focus();
    return;
}
// Check Advance Amount
let packageAmount = parseFloat(document.getElementById("packageAmount").value) || 0;
let advance = parseFloat(document.getElementById("advanceReceived").value) || 0;
if (advance > packageAmount) {
    alert("Advance Received cannot exceed the Package Amount.");
    document.getElementById("advanceReceived").focus();
    return;
}
let checkIn = timeToMinutes(document.getElementById("checkIn").value);
let checkOut = timeToMinutes(document.getElementById("checkOut").value);
if(checkIn === -1 || checkOut === -1){
    alert(
`Please enter time in any of these formats:
10 AM
10AM
10.00 AM
10:00 AM
4:30AM
7 PM
7PM`
    );
    return;
}
if(!checkAvailability()){
    return;
}
  // Generate unique Booking ID from Firebase
const bookingId = await generateBookingID();
document.getElementById("bookingId").value = bookingId;
    // Generate Customer ID from Booking ID number
const bookingNumber = bookingId.split("/")[1];
document.getElementById("customerId").value =
    "ARN-KBH-" + bookingNumber + "-2026";
    console.log("Generated Booking ID:", bookingId);
console.log("Textbox Booking ID:", document.getElementById("bookingId").value);
// Check for missing form fields before saving
const requiredFieldIds = [
    "bookingId",
    "customerId",
    "travelPartner",
    "voucherBrand",
    "receiptNo",
    "bookingDate",
    "guestName",
    "guestPrefix",
    "mobile",
    "address",
    "cruiseDate",
    "package",
    "checkInPoint",
    "houseboatName",
    "houseboatType",
    "checkIn",
    "checkOut",
    "adults",
    "children",
    "kids",
    "totalPax",
    "packageAmount",
    "advanceReceived",
    "balanceAmount",
    "totalAmount",
    "totalBalance",
    "advanceMode",
    "transactionRef",
    "bookingStatus",
    "cancelDate",
    "refundAmount",
    "cancelReason",
    "newCruiseDate",
    "postponeReason",
    "taxiRequired",
    "taxiServiceType",
    "taxiVehicleType",
    "taxiPassengers",
    "taxiItinerary",
    "taxiAmount",
    "taxiAdvance",
    "taxiBalance",
    "taxiPaymentMode",
    "taxiStatus",
    "taxiRemarks",
    "foodMenu",
    "specialNote",
    "specialInstruction"
];

const missingFields = requiredFieldIds.filter(
    id => !document.getElementById(id)
);

if (missingFields.length > 0) {
    alert(
        "These form fields are missing from index.html:\n\n" +
        missingFields.join(", ") +
        "\n\nPlease inform your developer before saving."
    );
    console.error("Missing form fields:", missingFields);
    return;
}
    // Save current booking for Guest Voucher
let bookingObject = {
    bookingId: document.getElementById("bookingId").value,
    customerId: document.getElementById("customerId").value,
    travelPartner:
        document.getElementById("travelPartner").value.trim(),
voucherBrand:
        document.getElementById("voucherBrand").value,
    receiptNo: document.getElementById("receiptNo").value,
    bookingDate: document.getElementById("bookingDate").value,
    guestName: document.getElementById("guestName").value,
    guestPrefix: document.getElementById("guestPrefix").value,
    mobile: document.getElementById("mobile").value,
    address: document.getElementById("address").value,
    cruiseDate: document.getElementById("cruiseDate").value,
    package:
    document.getElementById("package").value === "Customised"
        ? document.getElementById("customPackage").value.trim()
        : document.getElementById("package").value,
checkInPoint: document.getElementById("checkInPoint").value,
    houseboatName:
    document.getElementById("houseboatName").value === "Others"
        ? document.getElementById("customHouseboatName").value.trim()
        : document.getElementById("houseboatName").value,
    houseboatType:
    document.getElementById("houseboatType").value === "Customised"
        ? document.getElementById("customHouseboatType").value.trim()
        : document.getElementById("houseboatType").value,
    checkIn: document.getElementById("checkIn").value,
    checkOut: document.getElementById("checkOut").value,
    adults: document.getElementById("adults").value,
    children: document.getElementById("children").value,
    kids: document.getElementById("kids").value,
    totalPax: document.getElementById("totalPax").value,
    packageAmount: document.getElementById("packageAmount").value,
    taxAmount: document.getElementById("taxAmount").value,
    advanceReceived: document.getElementById("advanceReceived").value,
    balanceAmount: document.getElementById("balanceAmount").value,
    totalAmount: document.getElementById("totalAmount").value,
totalBalance: document.getElementById("totalBalance").value,
    advanceMode: document.getElementById("advanceMode").value,
    transactionRef: document.getElementById("transactionRef").value,
    bookingStatus: document.getElementById("bookingStatus").value,
    cancelDate: document.getElementById("cancelDate").value,
    refundAmount: document.getElementById("refundAmount").value,
    cancelReason: document.getElementById("cancelReason").value,
    newCruiseDate: document.getElementById("newCruiseDate").value,
    postponeReason: document.getElementById("postponeReason").value,
// ======================================
// TAXI SERVICE DETAILS
// ======================================
taxiRequired: document.getElementById("taxiRequired").value,
taxiServiceType: document.getElementById("taxiServiceType").value,
taxiVehicleType: document.getElementById("taxiVehicleType").value,
taxiPassengers: document.getElementById("taxiPassengers").value,
taxiItinerary: document.getElementById("taxiItinerary").value,
taxiAmount: document.getElementById("taxiAmount").value,
taxiAdvance: document.getElementById("taxiAdvance").value,
taxiBalance: document.getElementById("taxiBalance").value,
taxiPaymentMode: document.getElementById("taxiPaymentMode").value,
taxiStatus: document.getElementById("taxiStatus").value,
taxiRemarks: document.getElementById("taxiRemarks").value,
    // ======================================
// ACCOMMODATION DETAILS
// ======================================
accommodationRequired: document.getElementById("accommodationRequired").value,
accommodationType: document.getElementById("accommodationType").value,
accommodationProperty: document.getElementById("accommodationProperty").value,
accommodationCheckIn: document.getElementById("accommodationCheckIn").value,
accommodationCheckOut: document.getElementById("accommodationCheckOut").value,
accommodationNights: document.getElementById("accommodationNights").value,
accommodationRooms: document.getElementById("accommodationRooms").value,
accommodationAdults: document.getElementById("accommodationAdults").value,
accommodationChildren: document.getElementById("accommodationChildren").value,
accommodationRoomType: document.getElementById("accommodationRoomType").value,
accommodationMealPlan: document.getElementById("accommodationMealPlan").value,
accommodationAmount: document.getElementById("accommodationAmount").value,
    accommodationTax: document.getElementById("accommodationTax").value,
accommodationTotalTariff: document.getElementById("accommodationTotalTariff").value,
accommodationAdvance: document.getElementById("accommodationAdvance").value,
accommodationBalance: document.getElementById("accommodationBalance").value,
accommodationPaymentMode: document.getElementById("accommodationPaymentMode").value,
accommodationItinerary: document.getElementById("accommodationItinerary").value,
accommodationStatus: document.getElementById("accommodationStatus").value,
foodMenu: document.getElementById("foodMenu").value,
specialNote: document.getElementById("specialNote").value,
specialInstruction: document.getElementById("specialInstruction").value
};
// // Save booking into Firebase
try {
    console.log("Saving...", bookingObject);
    // ================================
    // SAVE TO FIREBASE
    // ================================
    await addDoc(
        collection(db, "bookings"),
        bookingObject
    );
    console.log("Booking Saved Successfully");
    // ================================
    // SAVE FOR GUEST VOUCHER
    // ================================
    localStorage.setItem(
        "selectedBooking",
        JSON.stringify(bookingObject)
    );
    // ================================
    // SUCCESS MESSAGE
    // ================================
    alert("Booking Saved Successfully.");
    // ================================
    // REFRESH SYSTEM
    // ===============================
    try {
        await loadBookings();
        await updateDashboard();
        await updateNextNumbers();
    } catch (refreshError) {
        console.error(
            "Booking saved, but refresh failed:",
            refreshError
        );
    }
} catch (error) {
    console.error(
        "Booking Save Error:",
        error
    );
    alert(
        "❌ Booking could not be saved.\n\n" +
        error.message
    );
    return;
}
 document.getElementById("bookingForm").reset();
document.getElementById("bookingStatus").value = "Confirmed";
document.getElementById("cancelSection").style.display = "none";
document.getElementById("postponeSection").style.display = "none";
await updateNextNumbers();
setToday();
document.getElementById("totalPax").value = "";
document.getElementById("balanceAmount").value = "";
document.getElementById("guestName").focus();
}

function loadPaymentMode(selectId, savedValue) {
    const select = document.getElementById(selectId);

    if (!select) return;

    const value = String(savedValue || "").trim();

    select.value = "";

    if (!value) return;

    // Match either the option value or its displayed text.
    const matchingOption = Array.from(select.options).find(option =>
        option.value === value ||
        option.textContent.trim() === value
    );

    if (matchingOption) {
        select.value = matchingOption.value;
    } else {
        // Preserve older saved values that do not match
        // the new dropdown options.
        const oldOption = new Option(value, value);
        select.add(oldOption);
        select.value = value;
    }
}

// =====================================
// SELECT ROW
// =====================================
function selectRow(row){
    selectedRow = row;
    let firebaseId = row.dataset.firebaseId;
    let booking = currentBookings.find(b => b.firebaseId === firebaseId);
    if(!booking) return;
document.getElementById("bookingId").value = booking.bookingId || "";
document.getElementById("travelPartner").value =
    booking.travelPartner || "";
    document.getElementById("voucherBrand").value =
    booking.voucherBrand || "Aronee";
document.getElementById("bookingDate").value = booking.bookingDate || "";
document.getElementById("guestName").value = booking.guestName || "";
document.getElementById("guestPrefix").value =
    booking.guestPrefix || "";
document.getElementById("mobile").value = booking.mobile || "";
    document.getElementById("address").value = booking.address || "";
    document.getElementById("cruiseDate").value =
    booking.cruiseDate || "";
// ======================================
// LOAD PACKAGE
// ======================================
const standardPackages = [
    "Day Cruise",
    "Sunset Cruise",
    "Overnight Cruise",
    "Lunch Cruise",
    "Day Night Cruise",
    "Dinner Cruise",
    "1 Hour Cruise",
    "2 Hour Cruise",
    "Breakfast Cruise",
    "3 Hour Cruise"
];
if (standardPackages.includes(booking.package)) {
    document.getElementById("package").value =
        booking.package;
    document.getElementById("customPackage").value = "";
} else if (booking.package) {
    document.getElementById("package").value =
        "Customised";
    document.getElementById("customPackage").value =
        booking.package;
} else {
    document.getElementById("package").value = "";
    document.getElementById("customPackage").value = "";
}
toggleCustomPackageType();
document.getElementById("checkInPoint").value =
    booking.checkInPoint || "";
const standardHouseboatNames = [
    "Arabian Palace",
    "Madhuwahini",
    "Dreampalace",
    "Lakepalace",
    "Dolphin",
    "Meadows",
    "Rainbow",
    "Jalarani",
    "Jalakanyaka",
    "KL 14",
    "Valiyaparamba",
    "Bekal Riveria",
    "Atlanta",
    "Lotus"
];
if (standardHouseboatNames.includes(booking.houseboatName)) {
    document.getElementById("houseboatName").value =
        booking.houseboatName;
    document.getElementById("customHouseboatName").value = "";
} else if (booking.houseboatName) {
    document.getElementById("houseboatName").value = "Others";
    document.getElementById("customHouseboatName").value =
        booking.houseboatName;
} else {
    document.getElementById("houseboatName").value = "";
    document.getElementById("customHouseboatName").value = "";
}
toggleCustomHouseboatName();
const standardHouseboatTypes = [
    "1 Bedroom Standard Houseboat",
    "2 Bedroom Standard Houseboat",
    "3 Bedroom Standard Houseboat"
];
if (standardHouseboatTypes.includes(booking.houseboatType)) {
    document.getElementById("houseboatType").value =
        booking.houseboatType;
    document.getElementById("customHouseboatType").value = "";
} else if (booking.houseboatType) {
    document.getElementById("houseboatType").value =
        "Customised";
    document.getElementById("customHouseboatType").value =
        booking.houseboatType;
} else {
    document.getElementById("houseboatType").value = "";
    document.getElementById("customHouseboatType").value = "";
}
toggleCustomHouseboatType();
    document.getElementById("checkIn").value = booking.checkIn || "";
    document.getElementById("checkOut").value = booking.checkOut || "";
    document.getElementById("foodMenu").value = booking.foodMenu || "";

document.getElementById("specialNote").value =
    booking.specialNote || "";

document.getElementById("specialInstruction").value =
    booking.specialInstruction || "";
    document.getElementById("adults").value = booking.adults || "";
    document.getElementById("children").value = booking.children || "";
    document.getElementById("kids").value = booking.kids || "";
    calculateTotalPax();
    document.getElementById("packageAmount").value = booking.packageAmount || "";
    document.getElementById("taxAmount").value = booking.taxAmount || "0";
    document.getElementById("advanceReceived").value = booking.advanceReceived || "";
    document.getElementById("balanceAmount").value = booking.balanceAmount || "";
loadPaymentMode("advanceMode", booking.advanceMode);
    document.getElementById("transactionRef").value = booking.transactionRef || "";
    document.getElementById("bookingStatus").value = booking.bookingStatus || "";
    document.getElementById("cancelDate").value =
    booking.cancelDate || "";
document.getElementById("cancelReason").value =
    booking.cancelReason || "";
document.getElementById("newCruiseDate").value =
    booking.newCruiseDate || "";
document.getElementById("postponeReason").value =
    booking.postponeReason || "";
bookingStatusChanged();
    // ======================================
// LOAD TAXI SERVICE DETAILS
// ======================================
document.getElementById("taxiRequired").value =
    booking.taxiRequired || "No";
document.getElementById("taxiServiceType").value =
    booking.taxiServiceType || "";
document.getElementById("taxiVehicleType").value =
    booking.taxiVehicleType || "";
document.getElementById("taxiPassengers").value =
    booking.taxiPassengers || "";
document.getElementById("taxiItinerary").value =
    booking.taxiItinerary || "";
document.getElementById("taxiAmount").value =
    booking.taxiAmount || "";
document.getElementById("taxiAdvance").value =
    booking.taxiAdvance || "";
document.getElementById("taxiBalance").value =
    booking.taxiBalance || "";
document.getElementById("taxiPaymentMode").value =
    booking.taxiPaymentMode || "";
document.getElementById("taxiStatus").value =
    booking.taxiStatus || "Pending";
document.getElementById("taxiRemarks").value =
    booking.taxiRemarks || "";
// Show / hide Taxi section
toggleTaxiSection();
// Recalculate Taxi balance
calculateTaxiBalance();
    // ======================================
// LOAD ACCOMMODATION DETAILS
// ======================================
document.getElementById("accommodationRequired").value =
    booking.accommodationRequired || "No";



document.getElementById("accommodationProperty").value =
    booking.accommodationProperty || "";

document.getElementById("accommodationCheckIn").value =
    booking.accommodationCheckIn || "";

document.getElementById("accommodationCheckOut").value =
    booking.accommodationCheckOut || "";

document.getElementById("accommodationNights").value =
    booking.accommodationNights || "";
    document.getElementById("accommodationRooms").value =
    booking.accommodationRooms || "";

document.getElementById("accommodationAdults").value =
    booking.accommodationAdults || "";

document.getElementById("accommodationChildren").value =
    booking.accommodationChildren || "";

document.getElementById("accommodationRoomType").value =
    booking.accommodationRoomType || "";

document.getElementById("accommodationMealPlan").value =
    booking.accommodationMealPlan || "";

document.getElementById("accommodationAmount").value =
    booking.accommodationAmount || "";
    document.getElementById("accommodationTax").value =
    booking.accommodationTax || "0";

document.getElementById("accommodationTotalTariff").value =
    booking.accommodationTotalTariff || "";

document.getElementById("accommodationAdvance").value =
    booking.accommodationAdvance || "";

document.getElementById("accommodationBalance").value =
    booking.accommodationBalance || "";

document.getElementById("accommodationPaymentMode").value =
    booking.accommodationPaymentMode || "";

document.getElementById("accommodationItinerary").value =
    booking.accommodationItinerary || "";

document.getElementById("accommodationStatus").value =
    booking.accommodationStatus || "";

// Show / hide Accommodation section
window.toggleAccommodationSection();

// Recalculate Accommodation balance
window.calculateAccommodationBalance();
// Recalculate Total Amount and Total Balance
calculateBalance();
    
}
// =====================================
// UPDATE BOOKING
// =====================================
async function updateBooking(){
    if(selectedRow == null){
        alert("Please select a booking first.");
        return;
    }
    // 🔥 GET FIREBASE ID FROM ROW
    let firebaseId = selectedRow.dataset.firebaseId;
    const bookingRef = doc(db, "bookings", firebaseId);
    try {
        await updateDoc(bookingRef, {
   guestName: document.getElementById("guestName").value,
guestPrefix: document.getElementById("guestPrefix").value,
travelPartner:
    document.getElementById("travelPartner").value.trim(),
voucherBrand:
    document.getElementById("voucherBrand").value,
mobile: document.getElementById("mobile").value,
    address: document.getElementById("address").value,
            cruiseDate: document.getElementById("cruiseDate").value,
package:
    document.getElementById("package").value === "Customised"
        ? document.getElementById("customPackage").value.trim()
        : document.getElementById("package").value,
checkInPoint:
    document.getElementById("checkInPoint").value,
          houseboatName:
    document.getElementById("houseboatName").value === "Others"
        ? document.getElementById("customHouseboatName").value.trim()
        : document.getElementById("houseboatName").value,
houseboatType:
    document.getElementById("houseboatType").value === "Customised"
        ? document.getElementById("customHouseboatType").value.trim()
        : document.getElementById("houseboatType").value,
            checkIn: document.getElementById("checkIn").value,
            checkOut: document.getElementById("checkOut").value,
          foodMenu: document.getElementById("foodMenu").value,
specialNote: document.getElementById("specialNote").value,
specialInstruction: document.getElementById("specialInstruction").value,
            adults: document.getElementById("adults").value,
            children: document.getElementById("children").value,
            kids: document.getElementById("kids").value,
            totalPax: document.getElementById("totalPax").value,
            packageAmount: document.getElementById("packageAmount").value,
            taxAmount: parseFloat(document.getElementById("taxAmount").value) || 0,
            advanceReceived: document.getElementById("advanceReceived").value,
            balanceAmount: document.getElementById("balanceAmount").value,
            totalAmount: document.getElementById("totalAmount").value,
            totalBalance: document.getElementById("totalBalance").value,
            advanceMode: document.getElementById("advanceMode").value,
bookingStatus: document.getElementById("bookingStatus").value,
cancelDate: document.getElementById("cancelDate").value,
refundAmount: document.getElementById("refundAmount").value,
cancelReason: document.getElementById("cancelReason").value,
newCruiseDate: document.getElementById("newCruiseDate").value,
postponeReason: document.getElementById("postponeReason").value,
// ======================================
// TAXI SERVICE DETAILS
// ======================================
taxiRequired: document.getElementById("taxiRequired").value,
taxiServiceType: document.getElementById("taxiServiceType").value,
taxiVehicleType: document.getElementById("taxiVehicleType").value,
taxiPassengers: document.getElementById("taxiPassengers").value,
taxiItinerary: document.getElementById("taxiItinerary").value,
taxiAmount: document.getElementById("taxiAmount").value,
taxiAdvance: document.getElementById("taxiAdvance").value,
taxiBalance: document.getElementById("taxiBalance").value,
// ======================================
// TAXI SERVICE DETAILS
// ======================================
taxiRequired: document.getElementById("taxiRequired").value,
taxiServiceType: document.getElementById("taxiServiceType").value,
taxiVehicleType: document.getElementById("taxiVehicleType").value,
taxiPassengers: document.getElementById("taxiPassengers").value,
taxiItinerary: document.getElementById("taxiItinerary").value,
taxiAmount: document.getElementById("taxiAmount").value,
taxiAdvance: document.getElementById("taxiAdvance").value,
taxiBalance: document.getElementById("taxiBalance").value,
taxiPaymentMode: document.getElementById("taxiPaymentMode").value,
taxiStatus: document.getElementById("taxiStatus").value,
taxiRemarks: document.getElementById("taxiRemarks").value,

// ======================================
// ACCOMMODATION DETAILS
// ======================================
accommodationRequired: document.getElementById("accommodationRequired").value,
accommodationType: document.getElementById("accommodationType").value,
accommodationProperty: document.getElementById("accommodationProperty").value,
accommodationCheckIn: document.getElementById("accommodationCheckIn").value,
accommodationCheckOut: document.getElementById("accommodationCheckOut").value,
accommodationNights: document.getElementById("accommodationNights").value,
accommodationRooms: document.getElementById("accommodationRooms").value,
accommodationAdults: document.getElementById("accommodationAdults").value,
accommodationChildren: document.getElementById("accommodationChildren").value,
accommodationRoomType: document.getElementById("accommodationRoomType").value,
accommodationMealPlan: document.getElementById("accommodationMealPlan").value,
accommodationAmount: document.getElementById("accommodationAmount").value,
            accommodationTax: document.getElementById("accommodationTax").value,
accommodationTotalTariff: document.getElementById("accommodationTotalTariff").value,
accommodationAdvance: document.getElementById("accommodationAdvance").value,
accommodationBalance: document.getElementById("accommodationBalance").value,
accommodationPaymentMode: document.getElementById("accommodationPaymentMode").value,
accommodationItinerary: document.getElementById("accommodationItinerary").value,
accommodationStatus: document.getElementById("accommodationStatus").value
});
        await loadBookings();
        await updateDashboard();
        alert("Booking Updated Successfully");
    } catch(error){
        console.error(error);
        alert(error.message);
    }
}
// =====================================
// DELETE BOOKING
// =====================================
async function deleteBooking(){
    if(selectedRow==null){
        alert("Please select a booking.");
        return;
    }
    if(confirm("Delete this booking?")){
let bookings = await getBookings();
let bookingId = selectedRow.cells[0].innerHTML;
let booking = bookings.find(function(b){
    return b.bookingId === bookingId;
});
console.log("Deleting:", booking);
if(booking && booking.firebaseId){
    await deleteDoc(
        doc(db, "bookings", booking.firebaseId)
    );
}
// Firebase delete will be added here
await loadBookings();
await updateDashboard();
await updateNextNumbers();
        selectedRow = null;
        document.getElementById("bookingForm").reset();
        generateBookingID();
        generateCustomerID();
        generateReceiptNo();
        setToday();
        alert("Booking Deleted.");
    }
}// =====================================
// EXPORT TO CSV
// =====================================
function exportToExcel(){
    let table = document.getElementById("bookingTable");
    let csv = [];
    for(let i=0;i<table.rows.length;i++){
        let row=[];
        for(let j=0;j<table.rows[i].cells.length;j++){
            row.push(table.rows[i].cells[j].innerText);
        }
        csv.push(row.join(","));
    }
    let csvFile = new Blob([csv.join("\n")],{type:"text/csv"});
    let downloadLink = document.createElement("a");
    downloadLink.download = "Houseboat_Bookings.csv";
    downloadLink.href = window.URL.createObjectURL(csvFile);
    downloadLink.click();
}
// ==========================================
// OPEN GUEST VOUCHER
// ==========================================
function openGuestVoucher(){
    if(selectedRow == null){
        alert("Please select a booking.");
        return;
    }
    let firebaseId = selectedRow.dataset.firebaseId;
    let booking = currentBookings.find(
        b => b.firebaseId === firebaseId
    );
    if(!booking){
        alert("Booking not found.");
        return;
   }
    localStorage.setItem(
        "selectedBooking",
        JSON.stringify(booking)
    );
    window.open(
        "guestVoucher.html",
        "_blank"
    );
}
function openAdvanceReceipt() {

    if (selectedRow == null) {
        alert("Please select a booking.");
        return;
    }

    let firebaseId = selectedRow.dataset.firebaseId;

    let booking = currentBookings.find(
        b => b.firebaseId === firebaseId
    );

    if (!booking) {
        alert("Booking not found.");
        return;
    }

    localStorage.setItem(
        "selectedBooking",
        JSON.stringify(booking)
    );

    window.open(
        "advanceReceipt.html",
        "_blank"
    );
}
// ==========================================
// OPEN ACCOMMODATION GUEST VOUCHER
// ==========================================
function openAccommodationVoucher(){

    if(selectedRow == null){
        alert("Please select a booking.");
        return;
    }

    let firebaseId = selectedRow.dataset.firebaseId;

    let booking = currentBookings.find(
        b => b.firebaseId === firebaseId
    );

    if(!booking){
        alert("Booking not found.");
        return;
    }

    if(booking.accommodationRequired !== "Yes"){
        alert("No accommodation is included in this booking.");
        return;
    }

    localStorage.setItem(
        "selectedBooking",
        JSON.stringify(booking)
    );

    window.open(
        "accommodationVoucher.html",
        "_blank"
    );
}
// ==========================================
// SEND BOOKING CONFIRMATION VIA WHATSAPP
// ==========================================
function sendBookingWhatsApp() {
    // --------------------------------------
    // Make sure a booking is selected
    // --------------------------------------
    if (selectedRow == null) {
        alert("Please select a booking first.");
        return;
    }
    // --------------------------------------
    // Get selected booking from Firebase data
    // --------------------------------------
    let firebaseId = selectedRow.dataset.firebaseId;
    let booking = currentBookings.find(
        b => b.firebaseId === firebaseId
    );
    if (!booking) {
        alert("Booking not found.");
        return;
    }
    // --------------------------------------
    // Get guest details
    // --------------------------------------
    let guestPrefix = booking.guestPrefix || "";
    let guestName = booking.guestName || "";
    let mobile = booking.mobile || "";
    let customerId = booking.customerId || "";
    let bookingId = booking.bookingId || "";
    let cruiseDateValue = booking.cruiseDate || "";
    let houseboatType = booking.houseboatType || "";
    let packageName = booking.package || "";
    // --------------------------------------
    // Check mobile number
    // --------------------------------------
    if (!mobile) {
        alert(
            "WhatsApp / Mobile number is missing for this booking."
        );
        return;
    }
    // --------------------------------------
    // Format guest name
    // --------------------------------------
    let fullGuestName = guestName;
    if (guestPrefix) {
        fullGuestName =
            guestPrefix + " " + guestName;
    }
    // --------------------------------------
    // Format cruise date
    // --------------------------------------
    let formattedCruiseDate = cruiseDateValue;
    if (cruiseDateValue) {
        let dateObject =
            new Date(cruiseDateValue + "T00:00:00");
        if (!isNaN(dateObject.getTime())) {
            formattedCruiseDate =
                dateObject.toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                });
        }
    }
    // --------------------------------------
    // Voucher Brand
    // --------------------------------------
    let voucherBrand =
        booking.voucherBrand || "Aronee";
    let brandName =
        "Aronee Tours & Travels";
    if (voucherBrand === "KBH") {
        brandName =
            "Kerala Bekal Houseboat";
    } else if (voucherBrand === "Nileshwar") {
        brandName =
            "Nileshwar Houseboat";
    } else if (voucherBrand === "Aronee") {
        brandName =
            "Aronee Tours & Travels";
    }
    // --------------------------------------
    // Create WhatsApp Message
    // --------------------------------------
  
let message =
`Dear ${fullGuestName},
Your houseboat booking is confirmed.
Customer ID: ${customerId}
Booking ID: ${bookingId}
Cruise Date: ${formattedCruiseDate}
Houseboat Type: ${houseboatType}
Package: ${packageName}
Thank you for choosing ${brandName}.`;

    // --------------------------------------
    // Clean WhatsApp number
    // --------------------------------------
    let whatsappNumber =
        mobile.replace(/\D/g, "");
    // --------------------------------------
    // Add India country code
    // --------------------------------------
    if (whatsappNumber.length === 10) {
        whatsappNumber =
            "91" + whatsappNumber;
    }
    // --------------------------------------
    // Open WhatsApp
    // --------------------------------------
    let whatsappURL =
        "https://wa.me/" +
        whatsappNumber +
        "?text=" +
        encodeURIComponent(message);
    window.open(
        whatsappURL,
        "_blank"
    );
}


function getFilteredBookingRows() {
    const keyword = document.getElementById("searchText")
        .value.trim().toLowerCase();

    const status = document.getElementById("searchStatus").value;

    const boat = document.getElementById("searchBoat")
        .value.trim().toLowerCase();

    const fromDate = document.getElementById("searchFromDate").value;
    const toDate = document.getElementById("searchToDate").value;

    const rows = Array.from(
        document.querySelectorAll("#bookingTable tbody tr")
    );

    return rows.filter(row => {
        const firebaseId = row.dataset.firebaseId;

        const booking = currentBookings.find(
            b => b.firebaseId === firebaseId
        );

        if (!booking) return false;

        // Include houseboat name in keyword search
        const searchableText = [
            booking.bookingId,
            booking.customerId,
            booking.guestName,
            booking.mobile,
            booking.houseboatName
        ].join(" ").toLowerCase();

        const cruiseDate = booking.cruiseDate || "";

        // Split combined houseboat names
        const houseboatNames = (booking.houseboatName || "")
            .toLowerCase()
            .split(/[+,]/)
            .map(name => name.trim())
            .filter(Boolean);

        const bookingStatus = booking.bookingStatus || "";

        return (
            (!keyword || searchableText.includes(keyword)) &&
            (!status || bookingStatus === status) &&
            (!boat || houseboatNames.includes(boat)) &&
            (!fromDate || cruiseDate >= fromDate) &&
            (!toDate || cruiseDate <= toDate)
        );
    });
}

// =====================================
// DISPLAY BOOKINGS AND PAGE NUMBERS
// =====================================

function renderBookingPage(resetPage = false) {
    if (resetPage) {
        currentPage = 1;
    }

    const allRows = Array.from(
        document.querySelectorAll("#bookingTable tbody tr")
    );

    const filteredRows = getFilteredBookingRows();
    const totalBookings = filteredRows.length;

    const totalPages = Math.max(
        1,
        Math.ceil(totalBookings / BOOKINGS_PER_PAGE)
    );

    currentPage = Math.min(
        Math.max(1, currentPage),
        totalPages
    );

    const startIndex = (currentPage - 1) * BOOKINGS_PER_PAGE;

    const endIndex = Math.min(
        startIndex + BOOKINGS_PER_PAGE,
        totalBookings
    );

    const visibleRows = new Set(
        filteredRows.slice(startIndex, endIndex)
    );

    // Hide rows outside the current page or search results.
    // Do not remove rows, because other functions may need them.
    allRows.forEach(row => {
        row.style.display = visibleRows.has(row) ? "" : "none";
    });

    const pagination = document.getElementById("bookingPagination");

    if (!pagination) return;

    pagination.innerHTML = "";

    const info = document.createElement("span");
    info.className = "small text-muted";


if (totalBookings === 0) {
    info.textContent = "No bookings found";
} else {
    info.textContent =
        "Showing " +
        (startIndex + 1) +
        "-" +
        endIndex +
        " of " +
        totalBookings +
        " bookings";
}


    pagination.appendChild(info);

    const controls = document.createElement("div");

    controls.className =
        "d-flex flex-wrap align-items-center gap-1";

    function addButton(label, page, disabled, active = false) {
        const button = document.createElement("button");

        button.type = "button";
        button.className = active
            ? "btn btn-primary btn-sm"
            : "btn btn-outline-secondary btn-sm";

        button.textContent = label;
        button.disabled = disabled;

        button.addEventListener("click", function () {
            goToBookingPage(page);
        });

        controls.appendChild(button);
    }

    // Previous button
    addButton(
        "Previous",
        currentPage - 1,
        currentPage === 1
    );

    // Display first, nearby and last page numbers
    const pages = new Set([1, totalPages]);

    for (
        let page = Math.max(1, currentPage - 2);
        page <= Math.min(totalPages, currentPage + 2);
        page++
    ) {
        pages.add(page);
    }

    let previousPage = 0;

    [...pages].sort((a, b) => a - b).forEach(page => {
        if (previousPage && page - previousPage > 1) {
            const dots = document.createElement("span");

            dots.className = "px-1";
            dots.textContent = "...";

            controls.appendChild(dots);
        }

        addButton(
            String(page),
            page,
            false,
            page === currentPage
        );

        previousPage = page;
    });

    // Next button
    addButton(
        "Next",
        currentPage + 1,
        currentPage === totalPages
    );

    pagination.appendChild(controls);
}

// =====================================
// SEARCH BUTTON
// =====================================

function searchBookings() {
    renderBookingPage(true);
}

// =====================================
// GO TO A SELECTED PAGE
// =====================================

function goToBookingPage(page) {
    currentPage = page;
    renderBookingPage(false);
}

// =====================================
// CLEAR ALL SEARCH FILTERS
// =====================================

function clearSearch() {
    document.getElementById("searchText").value = "";
    document.getElementById("searchStatus").value = "";
    document.getElementById("searchBoat").value = "";
    document.getElementById("searchFromDate").value = "";
    document.getElementById("searchToDate").value = "";

    renderBookingPage(true);
}

// =====================================
// KEEP EXISTING FUNCTION COMPATIBLE
// =====================================


function changePageSize() {
    const pageSizeSelect = document.getElementById("pageSize");
    const selectedValue = pageSizeSelect.value;

    if (selectedValue === "all") {
        BOOKINGS_PER_PAGE = Infinity;
    } else {
        BOOKINGS_PER_PAGE = parseInt(selectedValue, 10) || 10;
    }

    renderBookingPage(true);
}


window.goToBookingPage = goToBookingPage;
// =====================================
// DASHBOARD
// =====================================

async function updateDashboard() {
    const bookings = await getBookings();

    function formatLocalDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    }

    const today = formatLocalDate(new Date());
    console.log("Dashboard date:", today);

console.table(
    bookings
        .filter(b =>
            b.cruiseDate === today ||
            b.newCruiseDate === today
        )
        .map(b => ({
            guest: b.guestName,
            bookingId: b.bookingId,
            status: b.bookingStatus,
            cruiseDate: b.cruiseDate,
            newCruiseDate: b.newCruiseDate
        }))
);

    const tomorrowDate = new Date();
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const tomorrow = formatLocalDate(tomorrowDate);

    let todayCount = 0;
    let tomorrowCount = 0;
    let confirmed = 0;
    let cancelled = 0;
    let postponed = 0;

    bookings.forEach(function (b) {
        const status = (b.bookingStatus || "").trim();

        if (status === "Cancelled") {
            cancelled++;
            return;
        }

        if (status === "Postponed") {
            postponed++;
            return; // Do not include postponed bookings in Today/Tomorrow
        }

        if (status === "Confirmed") {
            confirmed++;

            if (b.cruiseDate === today) {
                todayCount++;
            }

            if (b.cruiseDate === tomorrow) {
                tomorrowCount++;
            }
        }
    });

    document.getElementById("todayBookings").textContent = todayCount;
    document.getElementById("tomorrowBookings").textContent = tomorrowCount;
    document.getElementById("totalBookings").textContent = bookings.length;
    document.getElementById("confirmedBookings").textContent = confirmed;
    document.getElementById("cancelledBookings").textContent = cancelled;
    document.getElementById("postponedBookings").textContent = postponed;
}

// ============================================
// MAKE FUNCTIONS AVAILABLE TO HTML BUTTONS
// ============================================
window.saveBooking = saveBooking;
window.updateBooking = updateBooking;
window.openAdvanceReceipt = openAdvanceReceipt;
window.deleteBooking = deleteBooking;
window.exportToExcel = exportToExcel;
window.openGuestVoucher = openGuestVoucher;
window.openAccommodationVoucher = openAccommodationVoucher;
window.searchBookings = searchBookings;
window.changePageSize = changePageSize;
window.sendBookingWhatsApp = sendBookingWhatsApp;
window.clearSearch = clearSearch;
window.bookingStatusChanged = bookingStatusChanged;
window.toggleTaxiSection = toggleTaxiSection;
window.toggleAccommodationSection = toggleAccommodationSection;
window.calculateTaxiBalance = calculateTaxiBalance;
window.calculateAccommodationNights = calculateAccommodationNights;
window.calculateAccommodationBalance = calculateAccommodationBalance;
window.toggleCustomHouseboatType =
    toggleCustomHouseboatType;
window.toggleCustomPackageType =
    toggleCustomPackageType;
window.toggleCustomHouseboatName =
    toggleCustomHouseboatName;

window.renderBookingPage = renderBookingPage;

document.addEventListener("DOMContentLoaded", function () {

    bookingStatusChanged();

    // Automatically calculate 5% tax when Package Amount changes
    const packageInput = document.getElementById("packageAmount");
    const taxInput = document.getElementById("taxAmount");

    if (packageInput && taxInput) {

        packageInput.addEventListener("input", function () {
            const amount = Number(packageInput.value) || 0;
            taxInput.value = (amount * 0.05).toFixed(2);
            calculateBalance();
        });

        // Allow manual tax changes
        taxInput.addEventListener("input", calculateBalance);
    }

    // Recalculate totals when other amounts change
    [
        "advanceReceived",
        "taxiAmount",
        "taxiAdvance",
        "accommodationAmount",
        "accommodationAdvance"
    ].forEach(function (id) {

        const field = document.getElementById(id);

        if (field) {
            field.addEventListener("input", calculateBalance);
        }
    });

    // Recalculate when additional services change
    document.getElementById("taxiRequired")
        ?.addEventListener("change", calculateBalance);

    document.getElementById("accommodationRequired")
        ?.addEventListener("change", calculateBalance);

});
