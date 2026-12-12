
document.addEventListener("DOMContentLoaded", function () {

    // Read the booking selected in the main booking system
    let booking;

    try {
        booking = JSON.parse(localStorage.getItem("selectedBooking"));
    } catch (error) {
        booking = null;
    }

    if (!booking) {
        document.getElementById("voucher").innerHTML =
            "<h2>No booking selected</h2><p>Please return to the booking system and select a booking.</p>";
        return;
    }

    // Safely display values
    function setText(id, value) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent =
                value !== undefined && value !== null && value !== ""
                    ? value
                    : "—";
        }
    }

    // Format amount in Indian Rupees
    function formatAmount(value) {
        return "₹" + (Number(value) || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    // Format date and time without changing manually entered text
    function formatDateTime(value) {
        if (!value) return "—";

        const date = new Date(value);

        if (isNaN(date.getTime())) {
            return value;
        }

        return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        });
    }

    // Guest details
    const guestName = booking.guestName || booking.customerName || "";
    const mobile = booking.mobile || booking.contactNo || booking.phone || "";
    const location = booking.location || booking.guestLocation || "";

    const adults =
        booking.accommodationAdults || booking.adults || 0;

    const children =
        booking.accommodationChildren || booking.children || 0;

    const guestParts = [];

    if (Number(adults) > 0) {
        guestParts.push(adults + " Adults");
    }

    if (Number(children) > 0) {
        guestParts.push(children + " Children");
    }

    setText("guestName", guestName);
    setText("mobile", mobile);
    setText("location", location);
    setText("guests", guestParts.join(", "));

    // Confirmation details
    setText(
        "confirmationNo",
        "Confirmation Voucher No. " +
        (booking.bookingId || booking.bookingNumber || booking.customerId || "—")
    );

    setText(
        "bookingStatus",
        "Booking Status: " + (booking.accommodationStatus || "Confirmed")
    );

    // Accommodation details
    setText("property", booking.accommodationProperty);
    setText("roomCategory", booking.accommodationRoomType);
    setText("rooms", booking.accommodationRooms);
    setText("checkIn", formatDateTime(booking.accommodationCheckIn));
    setText("checkOut", formatDateTime(booking.accommodationCheckOut));
    setText("duration", booking.accommodationNights);
    setText("mealPlan", booking.accommodationMealPlan);
    setText("adults", adults);
    setText("children", children);

    // Tariff calculations
    const tariff = Number(booking.accommodationAmount) || 0;
    const tax = Number(booking.accommodationTax) || 0;
    const advance = Number(booking.accommodationAdvance) || 0;

    const totalTariff = tariff + tax;
    const balance = Math.max(totalTariff - advance, 0);

    setText("tariff", formatAmount(tariff));
    setText("tax", formatAmount(tax));
    setText("totalTariff", formatAmount(totalTariff));
    setText("advance", formatAmount(advance));
    setText("balance", formatAmount(balance));
    setText("paymentMode", booking.accommodationPaymentMode);

    // Itinerary / special instructions
    const itinerary = booking.accommodationItinerary || "";

    setText("itinerary", itinerary);

    if (!itinerary.trim()) {
        document.getElementById("itinerarySection").style.display = "none";
    }

});
